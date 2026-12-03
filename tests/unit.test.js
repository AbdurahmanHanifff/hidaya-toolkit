const test=require('node:test'),assert=require('node:assert');const fs=require('fs'),path=require('path'),vm=require('vm');
const P=f=>path.join(__dirname,'..','public',f);
function load(file){const ctx={window:{}};ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(P(file),'utf8'),ctx);return ctx;}
const H=load('hadith.js').HADITH, Q=load('quran.js').QURAN;
const ADHKAR=require(P('js/adhkar.js')), Assistant=require(P('js/assistant.js'));
globalThis.btoa=globalThis.btoa||(s=>Buffer.from(s,'binary').toString('base64'));
const Vault=require(P('js/vault.js'));

test('hadith data is Sahih/Hasan only',()=>{assert.ok(H.rows.length>2000);for(const r of H.rows)assert.match(r[4],/Authentic|Sahih|Hasan|Good|Sound/i,'grade of '+r[0]);});
test('every adhkar id exists in the graded dataset with a reference',()=>{
  const by=new Map(H.rows.map(r=>[String(r[0]),r]));
  for(const id of ADHKAR.ids()){const r=by.get(String(id));assert.ok(r,'missing hadith '+id);assert.match(r[4],/Authentic|Sahih|Hasan|Good|Sound/i);assert.ok(r[6].length>5,'no reference '+id);}
  assert.equal(new Set(ADHKAR.ids()).size,ADHKAR.ids().length);});
test('adhkar Quran references exist',()=>{for(const c of ADHKAR.cats)for(const [n,a,b] of c.q||[]){const s=Q[n-1];assert.ok(s&&s.v[(b||a)-1],c.id+' '+n+':'+a);}});
test('assistant returns sourced results and flags rulings',()=>{
  const r=Assistant.answer('patience in hardship',{HADITH:H,QURAN:Q});assert.ok(r.hadith.length>0&&r.verses.length>0);
  r.hadith.forEach(x=>assert.match(x[4],/Authentic|Sahih|Hasan|Good|Sound/i));
  assert.equal(Assistant.answer('is music haram',{HADITH:H,QURAN:Q}).ruling,true);
  assert.equal(Assistant.answer('the of and',{HADITH:H,QURAN:Q}).hadith.length,0);
  assert.match(Assistant.islamqaUrl('x y'),/site%3Aislamqa\.org%2Fhanafi/);assert.match(Assistant.islamqaUrl('x','shafii'),/islamqa\.org%2Fshafii/);assert.match(Assistant.islamqaUrl('x','general'),/site%3Aislamqa\.org%20x/);});
test('vault round trip, wrong passphrase and tampering',async()=>{
  const text=JSON.stringify({app:'islam-all-in-one',data:{a:1}});const enc=await Vault.encrypt(text,'correct horse battery');
  assert.ok(Vault.isEncrypted(enc));assert.ok(!enc.includes('islam-all-in-one","data'));
  assert.equal(await Vault.decrypt(enc,'correct horse battery'),text);
  await assert.rejects(Vault.decrypt(enc,'wrong passphrase!!'));
  const o=JSON.parse(enc);o.ct=o.ct.slice(0,-4)+(o.ct.slice(-4)==='AAAA'?'BBBB':'AAAA');await assert.rejects(Vault.decrypt(JSON.stringify(o),'correct horse battery'));
  await assert.rejects(Vault.encrypt(text,'short'));});
test('removed features stay removed',()=>{const h=fs.readFileSync(P('index.html'),'utf8');
  assert.ok(!/id="tab-(tasbih|zikr|fitr|halal)"/i.test(h));assert.ok(!/sadaqatul fitr|halal (food|restaurant)/i.test(h));});
test('every public file served is whitelisted and bundled for Android',()=>{
  const srv=fs.readFileSync(path.join(__dirname,'..','server.js'),'utf8'),sw=fs.readFileSync(P('sw.js'),'utf8'),
   act=fs.readFileSync(path.join(__dirname,'..','android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java'),'utf8');
  for(const f of ['js/adhkar.js','js/vault.js','js/assistant.js']){assert.ok(srv.includes("'/"+f+"'"),f+' server');assert.ok(sw.includes("'/"+f+"'"),f+' sw');assert.ok(act.includes('"/'+f+'"'),f+' android');}});
test('rulings: only IslamQA.org; app gives no fiqh statements of its own',()=>{
  const h=fs.readFileSync(P('index.html'),'utf8');
  for(const t of ['zakat','safar','qada','inherit','ramadan'])assert.match(h,new RegExp('id="tab-'+t+'">\\s*<p class="note rulenote"'),t);
  assert.ok(!/is obligatory for the traveler|Prayers missed during menstruation|commonly said to end travel/.test(h));
  assert.ok(h.includes("encodeURIComponent('site:'+islamqaSite()"));assert.ok(h.includes("'islamqa.org/'+m"));assert.equal((h.match(/google\.com\/search\?q=/g)||[]).length,1);
  assert.ok(!/islamweb\.|muftisays|askimam|darulifta|seekersguidance|\.fatwa/i.test(h));
  assert.match(fs.readFileSync(P('js/assistant.js'),'utf8'),/'islamqa\.org\/'/);});
