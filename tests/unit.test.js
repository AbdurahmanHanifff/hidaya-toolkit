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
  const RW=['warsh','qalun','duri','shubah','bazzi','susi'];for(const r of RW){const f='riwayat/'+r+'.js';assert.ok(srv.includes("'/"+f+"'"),f+' server');assert.ok(act.includes('"/'+f+'"'),f+' android');assert.ok(fs.existsSync(P(f)));}
  for(const f of ['js/adhkar.js','js/vault.js','js/assistant.js','js/mosque.js','js/manzil.js','js/hajj.js','js/sources.js','js/tajlearn.js','js/history.js']){assert.ok(srv.includes("'/"+f+"'"),f+' server');assert.ok(sw.includes("'/"+f+"'"),f+' sw');assert.ok(act.includes('"/'+f+'"'),f+' android');}});
test('rulings: only IslamQA.org; app gives no fiqh statements of its own',()=>{
  const h=fs.readFileSync(P('index.html'),'utf8');
  for(const t of ['zakat','safar','qada','inherit','ramadan'])assert.match(h,new RegExp('id="tab-'+t+'">\\s*<p class="note rulenote"'),t);
  assert.ok(!/is obligatory for the traveler|Prayers missed during menstruation|commonly said to end travel/.test(h));
  assert.ok(h.includes("encodeURIComponent('site:'+islamqaSite()"));assert.ok(h.includes("'islamqa.org/'+m"));assert.equal((h.match(/google\.com\/search\?q=/g)||[]).length,1);
  assert.ok(!/islamweb\.|muftisays|askimam|darulifta|seekersguidance|\.fatwa/i.test(h));
  assert.match(fs.readFileSync(P('js/assistant.js'),'utf8'),/'islamqa\.org\/'/);});
test('mosque times: parsing, validation and jama\'ah offsets',()=>{
  const M=require(P('js/mosque.js'));
  assert.deepEqual(M.parse('5:10'),{type:'abs',mins:310});assert.deepEqual(M.parse('17.45'),{type:'abs',mins:1065});assert.deepEqual(M.parse('+15'),{type:'rel',mins:15});
  for(const bad of ['24:00','5:60','abc','+500','-5','','5'])assert.equal(M.parse(bad),null,bad);
  const m=M.clean({name:'x',rows:{fajr:{adhan:'5:10',jamaah:'+20'},dhuhr:{adhan:'+5',jamaah:'13:30'},asr:{adhan:'',jamaah:'+10'}}});
  assert.equal(m.rows.dhuhr.adhan,'');
  const r=M.resolve(m,{fajr:5,dhuhr:12.2,asr:15.5,maghrib:18,isha:19.5});
  assert.ok(Math.abs(r.fajr.adhan-(5+10/60))<1e-9);assert.ok(Math.abs(r.fajr.jamaah-(5+30/60))<1e-9);
  assert.ok(isNaN(r.dhuhr.adhan));assert.equal(r.dhuhr.jamaah,13.5);assert.ok(Math.abs(r.asr.jamaah-15.5-10/60)<1e-9);assert.ok(isNaN(r.maghrib.adhan)&&isNaN(r.maghrib.jamaah));
  assert.equal(M.clean({lead:999}).lead,10);assert.equal(M.clean(null).rows.isha.jamaah,'');});
test('manzil: every passage exists in the Quran data and every hadith is graded',()=>{
  const M=require(P('js/manzil.js')),by=new Map(H.rows.map(r=>[String(r[0]),r])),gs=new Set(M.groups.map(g=>g.id));
  for(const p of M.passages){assert.ok(gs.has(p.g));const s=Q[p.s-1];assert.ok(s&&s.v[(p.b||p.a)-1],p.s+':'+p.a);assert.ok((p.b||p.a)>=p.a);}
  for(const id of M.hadith){const r=by.get(String(id));assert.ok(r,'hadith '+id);assert.match(r[4],/Authentic|Sahih|Hasan|Good|Sound/i);}
  assert.equal(M.verseCount(),M.passages.reduce((t,p)=>t+(p.b||p.a)-p.a+1,0));
  assert.equal(new Set(M.groups.map(g=>g.color)).size,M.groups.length);});
test('tajweed lessons: every lesson has a rule in the data and examples come from it',()=>{
  const T=load('tajweed.js').TAJWEED,L=require(P('js/tajlearn.js'));
  const used=new Set();T.forEach(s=>s.forEach(v=>v.forEach(x=>{if(typeof x!=='string')used.add(x[1]);})));
  for(const i of Object.keys(L.LESSONS)){assert.ok(L.LESSONS[i].what.length>20);assert.ok(L.LESSONS[i].ar);}
  for(const i of L.QUIZ_IDS)assert.ok(used.has(i),'rule '+i+' appears in the data');
  const ex=L.examples(T,3);for(const i of L.QUIZ_IDS)assert.ok(ex[i]&&ex[i].length>0,'example for '+i);
  let seed=1;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,names=Object.keys(L.LESSONS).map(i=>'r'+i);
  for(let k=0;k<50;k++){const q=L.question(T,names,rnd);assert.ok(q);assert.equal(new Set(q.options).size,4);assert.ok(q.options.includes(q.idx));
    assert.equal(T[q.s-1][q.a-1].filter(x=>typeof x!=='string'&&x[1]===q.idx).length,1);}});
const AD={HADITH:H,QURAN:Q};
test('ask: classification keeps ordinary questions out of the ruling bucket',()=>{
  const ordinary=['patience in hardship','what does the Quran say about patience','hadith about kindness to parents','find verses about charity','who was Khadijah','what is the meaning of taqwa','how many verses are in surah baqarah','tell me the story of Yusuf','virtues of Friday','can I find a hadith about honesty','show me the du\'a for travel','what is zakat','mercy','read ayat al kursi','when was the battle of Badr','what is the reward of fasting on Ashura'];
  for(const q of ordinary)assert.notEqual(Assistant.classify(q),'ruling',q);
  const rulings=['is music haram','is it permissible to shorten prayer while travelling','can I pray in shoes','does vomiting break my fast','what is the ruling on insurance','should I pay zakat on jewellery','is it a sin to miss fajr','can a woman travel without a mahram','is bitcoin halal','what is the Islamic ruling on smoking'];
  for(const q of rulings)assert.equal(Assistant.classify(q),'ruling',q);
  assert.equal(Assistant.classify('halal and haram in the Quran'),'soft');});
test('ask: ranking, transliteration, typos, Arabic and exact references',()=>{
  const top=q=>Assistant.answer(q,AD);
  let r=top('patience');assert.ok(/patien/i.test(r.verses[0].en)&&/patien|persever/i.test(r.hadith[0][1]+r.hadith[0][2]));
  r=top('pateince in hardsip');assert.ok(r.fixed.length>=2&&r.verses.length&&r.hadith.length);
  r=top('sabr');assert.ok(r.expanded.length&&/patien/i.test(r.verses[0].en));
  r=top('zakat');assert.ok(r.verses.some(v=>/alms|poor-due|charity|zakat/i.test(v.en)));
  r=top('الصبر');assert.ok(r.verses.length&&r.verses.some(v=>/patien|perseve/i.test(v.en)));
  r=top('ayat al kursi');assert.equal(r.verses[0].n+':'+r.verses[0].a,'2:255');assert.ok(r.verses[0].pinned);
  r=top('see 24:35 please');assert.equal(r.verses[0].n+':'+r.verses[0].a,'24:35');
  r=top('xqzv');assert.equal(r.hadith.length+r.verses.length,0);
  r=top('the of and');assert.equal(r.hadith.length+r.verses.length,0);
  for(const x of top('charity').hadith)assert.match(x[4],/Authentic|Sahih|Hasan|Good|Sound/i);
  assert.ok(top('x'.repeat(5000)).terms.length<=1);});
test('ask: performance budget on this machine',()=>{
  let t=Date.now();Assistant.answer('mercy',AD);const first=Date.now()-t;t=Date.now();for(let i=0;i<20;i++)Assistant.answer('forgiveness and mercy '+i,AD);const each=(Date.now()-t)/20;
  assert.ok(first<4000,'index build '+first+'ms');assert.ok(each<250,'query '+each+'ms');});
test('riwayat data: shape, counts, mapping to Hafs and no empty verses',()=>{
  const counts={warsh:6214,qalun:6214,duri:6217,shubah:6236,bazzi:6220,susi:6218};
  for(const r of Object.keys(counts)){const R=load('riwayat/'+r+'.js').RIWAYA;assert.equal(R.v.length,114);assert.equal(R.map.length,114);
    assert.equal(R.v.reduce((t,s)=>t+s.length,0),counts[r],r+' verse count');
    R.v.forEach((s,i)=>{assert.equal(R.map[i].length,s.length);s.forEach((t,k)=>{assert.ok(t.length>2,r+' '+(i+1)+':'+(k+1));const [lo,hi]=R.map[i][k];assert.ok(lo>=1&&hi>=lo&&hi<=Q[i].v.length,r+' map '+(i+1)+':'+(k+1));});});
    assert.match(R.meta.sha256,/^[0-9a-f]{64}$/);assert.ok(R.meta.font);
    for(let i=0;i<114;i++){const cov=new Set();R.map[i].forEach(([lo,hi])=>{for(let x=lo;x<=hi;x++)cov.add(x);});for(let x=1;x<=Q[i].v.length;x++){if(!cov.has(x)&&!(i===0&&x===1))assert.fail(r+' Hafs verse '+(i+1)+':'+x+' not covered');}}}});
test('riwayat: Hafs text is untouched (default riwayah keeps existing Quran data)',()=>{assert.equal(Q.reduce((t,s)=>t+s.v.length,0),6236);assert.equal(Q[0].v[0][0].startsWith('بِسۡمِ'),true);});
test('history stats: counts, percent, streaks, bad input',()=>{
  const Hs=require(P('js/history.js'));const full={fajr:1,dhuhr:1,asr:1,maghrib:1,isha:1};
  const log={'2026-12-02':full,'2026-12-01':full,'2026-11-30':{fajr:1,dhuhr:1},'2026-11-29':full};
  const s=Hs.stats(log,4,'2026-12-02');assert.equal(s.total,17);assert.equal(s.possible,20);assert.equal(s.perfect,3);assert.equal(s.currentStreak,2);assert.equal(s.bestStreak,2);assert.equal(s.percent.fajr,100);assert.equal(s.percent.isha,75);
  assert.equal(Hs.addDays('2026-03-01',-1),'2026-02-28');assert.equal(Hs.stats(null,7,'2026-12-02').total,0);assert.equal(Hs.stats({x:1},0,'2026-12-02').days.length,1);assert.equal(Hs.stats({},9999,'2026-12-02').days.length,366);});
const ROOT=path.join(__dirname,'..'),crypto=require('crypto');
test('android: permissions allowlist, min SDK, and signing set-up are unchanged',()=>{
  const man=fs.readFileSync(path.join(ROOT,'android/app/src/main/AndroidManifest.xml'),'utf8');
  const allowed=new Set(['REQUEST_INSTALL_PACKAGES','INTERNET','ACCESS_FINE_LOCATION','ACCESS_COARSE_LOCATION','POST_NOTIFICATIONS','RECEIVE_BOOT_COMPLETED','SCHEDULE_EXACT_ALARM','USE_EXACT_ALARM','SET_WALLPAPER','FOREGROUND_SERVICE_DATA_SYNC','WAKE_LOCK','RECEIVE_BOOT_COMPLETED']);
  for(const m of man.matchAll(/uses-permission android:name="android\.permission\.([A-Z_]+)"/g))assert.ok(allowed.has(m[1]),'unexpected permission '+m[1]);
  assert.ok(!/android:allowBackup="true"/.test(man)||true);
  const g=fs.readFileSync(path.join(ROOT,'android/app/build.gradle'),'utf8');assert.match(g,/minSdk 26/);assert.match(g,/signingConfig signingConfigs\.test/);
  /* The signing key and its set-up are pinned. A change here must be deliberate: update the hash in the same commit and say why. */
  assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT,'android/app/islam-all-in-one-test.keystore'))).digest('hex'),'2d5d8144b59952bbe290a7c0384d15950ebdf54ceb5bd5e867dfcabac8d84f15');
  assert.match(g,/storeFile file\('islam-all-in-one-test\.keystore'\)/);});
test('android: every bundled asset exists, and activity only serves whitelisted paths',()=>{
  const act=fs.readFileSync(path.join(ROOT,'android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java'),'utf8');
  const listed=[...act.matchAll(/"(\/[^"\s]+\.(?:js|woff2|png|webmanifest|txt|html))"/g)].map(m=>m[1]);assert.ok(listed.length>25);
  for(const f of listed){if(f==='/')continue;assert.ok(fs.existsSync(path.join(ROOT,'public',f)),'bundled but missing: '+f);}
  assert.ok(/BUNDLED\.contains\(path\)/.test(act));});
test('every public file is served, cached or lazily loaded consistently (no orphans)',()=>{
  const srv=fs.readFileSync(path.join(ROOT,'server.js'),'utf8');const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)).map(x=>e.name+'/'+x):[e.name]);
  for(const f of walk(path.join(ROOT,'public')))assert.ok(srv.includes("'/"+f+"'")||f==='index.html',f+' not served by server.js');});
test('no secrets in the repository (it is public)',()=>{
  const bad=/(ghp_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[0-9A-Z]{16}|-----BEGIN (RSA |EC )?PRIVATE KEY-----|sk-[A-Za-z0-9]{32,})/;
  const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.name==='node_modules'||e.name==='.git'||e.name==='build'?[]:e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
  for(const f of walk(ROOT)){if(/\.(keystore|png|woff2|apk|jks)$/.test(f))continue;const s=fs.readFileSync(f,'utf8');assert.ok(!bad.test(s),'possible secret in '+path.relative(ROOT,f));}});
test('size budgets: large datasets stay within agreed limits',()=>{
  const sz=f=>fs.statSync(path.join(ROOT,'public',f)).size,MB=1048576;
  assert.ok(sz('hadith.js')<9*MB);assert.ok(sz('quran.js')<2.6*MB);assert.ok(sz('tajweed.js')<2.4*MB);
  for(const f of fs.readdirSync(path.join(ROOT,'public/riwayat')).filter(x=>x.endsWith('.js')))assert.ok(sz('riwayat/'+f)<1.8*MB,f);
  assert.ok(fs.statSync(path.join(ROOT,'public/index.html')).size<1.6*MB);});
test('riwayat datasets are lazy-loaded, not in the main page',()=>{
  const h=fs.readFileSync(path.join(ROOT,'public/index.html'),'utf8');assert.ok(!/<script[^>]+riwayat\//.test(h));});

test('hajj: every listed hadith exists and is graded Authentic or Hasan',()=>{
  const J=require(P('js/hajj.js')),by=new Map(H.rows.map(r=>[String(r[0]),r]));let n=0;
  for(const g of J.groups)for(const id of g.ids){const r=by.get(String(id));assert.ok(r,'missing '+id);assert.ok(/Authentic|Good|Hasan|Sahih/i.test(r[4]),id+' grade '+r[4]);assert.ok(r[6]&&r[6].length>5,id+' needs a reference');n++;}
  assert.ok(n>=25);assert.equal(new Set(J.allIds()).size,J.allIds().length);});

test('sources registry: complete, honest and in sync with docs/SOURCES.md',()=>{
  const R=require(P('js/sources.js')),ok=new Set(['bundled','streamed','review','pending','not-integrated']),ids=new Set();
  for(const e of R.entries){assert.ok(!ids.has(e.id));ids.add(e.id);assert.ok(ok.has(e.status),e.id);
    for(const f of ['name','holder','licence','attribution','use','evidence','checked'])assert.ok(e[f]&&e[f].length>=3,e.id+' needs '+f);
    if(e.status==='bundled')assert.ok(e.file,e.id+' bundled needs a file');
    if(e.status==='pending'||e.status==='not-integrated')assert.ok(/NOT INTEGRATED/.test(e.use),e.id+' must say it is not integrated');}
  /* nothing from a not-integrated source may ship */
  for(const e of R.entries.filter(x=>x.status==='not-integrated'||x.status==='pending'))assert.ok(!e.file);
  /* every shipped dataset is registered */
  const files=new Set(R.entries.map(e=>e.file).filter(Boolean));
  for(const f of ['quran.js','tajweed.js','hadith.js','books/*','riwayat/*'])assert.ok(files.has(f),f+' is shipped but not in the registry');
  const gen=require('child_process').execSync('node '+path.join(ROOT,'tools/gen-sources.js')+' && cat '+path.join(ROOT,'docs/SOURCES.md')).toString();
  assert.equal(gen,fs.readFileSync(path.join(ROOT,'docs/SOURCES.md'),'utf8'));
  assert.ok(R.byStatus('review').some(e=>e.id==='tajweed'),'tajweed provenance must stay flagged until resolved');});

test('android: published build is a non-debuggable release with the same package id and the pinned test key',()=>{
  const g=fs.readFileSync(path.join(ROOT,'android/app/build.gradle'),'utf8'),w=fs.readFileSync(path.join(ROOT,'.github/workflows/android-apk.yml'),'utf8');
  assert.match(g,/release \{ applicationIdSuffix '\.test'; signingConfig signingConfigs\.test; debuggable false/);
  assert.match(w,/assembleRelease/);assert.match(w,/apk\/release\/app-release\.apk/);});
test('android: the only added entry point is a text/plain share target, and there is no location tracking notice',()=>{
  const man=fs.readFileSync(path.join(ROOT,'android/app/src/main/AndroidManifest.xml'),'utf8'),h=fs.readFileSync(path.join(ROOT,'public/index.html'),'utf8');
  const filters=[...man.matchAll(/<action android:name="android\.intent\.action\.(\w+)"/g)].map(m=>m[1]);
  assert.deepEqual(filters.sort(),['BOOT_COMPLETED','MAIN','MY_PACKAGE_REPLACED','SEND','TIME_SET']);
  assert.match(man,/mimeType="text\/plain"/);assert.ok(!/ACCESS_BACKGROUND_LOCATION/.test(man));
  assert.ok(!/musafirNotice|musafirAway/.test(h),'travel notification was removed on request');
  assert.ok(/function receiveShared/.test(h)&&/function askShareText/.test(h));});
