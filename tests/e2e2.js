/* Offline, migration, accessibility and performance tests. Run: PORT=3999 node server.js &  node tests/e2e2.js */
const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:3999/';let fails=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
(async()=>{const b=await chromium.launch();
/* ---------- offline ---------- */
{const ctx=await b.newContext();const p=await ctx.newPage();await p.goto(BASE);await p.waitForTimeout(800);
 await p.evaluate(()=>navigator.serviceWorker.ready);
 for(const pg of ['adhkar','manzil','ask','tajlearn']){await p.evaluate(x=>go(x),pg);await p.waitForTimeout(1500);}
 await p.evaluate(()=>readVerse(1,1));await p.waitForTimeout(1000);
 await ctx.setOffline(true);await p.reload();await p.waitForTimeout(1200);
 ok(await p.locator('#tab-home.active').count()===1,'offline: app shell loads');
 await p.evaluate(()=>go('adhkar'));await p.waitForSelector('#adList details',{timeout:8000}).then(()=>ok(true,'offline: adhkar works from cache'),()=>ok(false,'offline: adhkar works from cache'));
 await p.evaluate(()=>go('manzil'));await p.waitForSelector('#mzList .mzcard',{timeout:8000}).then(()=>ok(true,'offline: manzil works'),()=>ok(false,'offline: manzil works'));
 await p.evaluate(()=>readVerse(1,1));await p.waitForSelector('#qVerses .ayah',{timeout:8000}).then(()=>ok(true,'offline: Quran works'),()=>ok(false,'offline: Quran works'));
 await p.evaluate(()=>go('ask'));await p.fill('#askQ','mercy');await p.press('#askQ','Enter');await p.waitForSelector('#askOut .card, #askOut details',{timeout:8000}).then(()=>ok(true,'offline: Ask works'),()=>ok(false,'offline: Ask works'));
 await ctx.close();}
/* ---------- migration: data saved by older versions must survive ---------- */
{const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE);await p.waitForTimeout(500);
 await p.evaluate(()=>{localStorage.clear();const d=new Date().toISOString().slice(0,10);
  localStorage.setItem('madhab','"shafii"');localStorage.setItem('qmarks',JSON.stringify([{n:2,a:255}]));localStorage.setItem('qlast',JSON.stringify({n:18,a:10}));
  localStorage.setItem('praylog',JSON.stringify({[d]:{fajr:1,dhuhr:1}}));localStorage.setItem('qnotes',JSON.stringify({'2:255':'note'}));
  localStorage.setItem('goals','not json{');localStorage.setItem('mosque','"garbage"');localStorage.setItem('riwaya','"nonexistent"');});
 await p.reload();await p.waitForTimeout(900);
 ok(errs.length===0,'migration: old and corrupt data cause no page errors '+errs.join(';'));
 ok(await p.evaluate(()=>$('madhab').value)==='shafii','migration: madhab kept');
 ok(await p.evaluate(()=>riwayaId())==='hafs','migration: unknown riwayah falls back to Hafs');
 await p.evaluate(()=>readVerse(18,10));await p.waitForSelector('#qVerses .ayah');ok(await p.locator('#qVerses .ayah').count()===110,'migration: Quran opens at saved place');
 ok(await p.evaluate(()=>getMarks().length)===1,'migration: bookmark kept');
 await p.evaluate(()=>go('prayer'));await p.waitForTimeout(400);ok(await p.evaluate(()=>!!$('mqRows').children.length),'migration: corrupt mosque data ignored, form still works');
 await p.evaluate(()=>go('today'));await p.waitForTimeout(500);ok(/checked/.test(await p.locator('#hSummary').innerText()),'migration: history reads old prayer log');
 /* an old plain backup (without the newer keys) restores */
 const old=JSON.stringify({app:'islam-all-in-one',data:{madhab:'maliki'}});await p.evaluate(()=>go('backup'));await p.fill('#restoreBox',old);await p.click('#tab-backup .btn:text-is("Restore")');await p.waitForTimeout(300);await p.click('#tab-backup .btn:text-is("Restore")');await p.waitForTimeout(1500);
 ok(await p.evaluate(()=>JSON.parse(localStorage.getItem('madhab')))==='maliki'||await p.evaluate(()=>localStorage.getItem('madhab'))==='maliki'||/maliki/.test(await p.evaluate(()=>localStorage.getItem('madhab'))),'migration: old backup restores');
 await p.close();}
/* ---------- accessibility sweep on every page, three sizes ---------- */
for(const [w,h] of [[360,780],[820,1180],[1180,820]]){const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE);await p.waitForTimeout(500);
 const pages=await p.evaluate(()=>Object.keys(PAGES));let bad=[],ov=[];
 for(const pg of pages){await p.evaluate(x=>go(x),pg);await p.waitForTimeout(350);
  const r=await p.evaluate(()=>{const tab=document.querySelector('.tab.active');const name=e=>(e.getAttribute('aria-label')||e.getAttribute('aria-labelledby')||e.textContent||e.value||e.title||'').trim()||(e.id&&document.querySelector('label[for="'+e.id+'"]'))||(e.closest('label'));
   const un=[...tab.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea')].filter(e=>e.offsetParent&&!name(e)).map(e=>e.outerHTML.slice(0,70));
   const small=[...tab.querySelectorAll('button,select,input[type=checkbox]')].filter(e=>{const r=e.getBoundingClientRect();return e.offsetParent&&r.width>0&&(r.height<28)}).length;
   return {un,small,ov:document.documentElement.scrollWidth>innerWidth,h1:!!document.querySelector('header h1,h1,#pageTitle')};});
  if(r.un.length)bad.push(pg+': '+r.un.join(' | '));if(r.ov)ov.push(pg);}
 ok(bad.length===0,w+'px a11y: every control has a name '+bad.slice(0,3).join(' || '));ok(ov.length===0,w+'px no horizontal overflow '+ov.join(','));ok(errs.length===0,w+'px no page errors '+errs.join(';'));
 await p.keyboard.press('Tab');ok(await p.evaluate(()=>document.activeElement&&document.activeElement!==document.body),w+'px keyboard focus reaches a control');await p.close();}
/* ---------- performance budgets ---------- */
{const p=await b.newPage();const t0=Date.now();await p.goto(BASE,{waitUntil:'domcontentloaded'});await p.waitForSelector('#tab-home.active');const load=Date.now()-t0;ok(load<3000,'perf: home usable in '+load+'ms (<3000)');
 const t=await p.evaluate(async()=>{const t=performance.now();await Promise.all([loadScript('js/assistant.js','Assistant'),loadHadith(),loadQuran()]);const a=performance.now()-t;const t2=performance.now();Assistant.answer('mercy',{HADITH,QURAN});return [a,performance.now()-t2]});
 ok(t[0]<4000,'perf: Ask data loads in '+Math.round(t[0])+'ms (<4000)');ok(t[1]<3000,'perf: first Ask query (index build) in '+Math.round(t[1])+'ms (<3000)');
 const heap=await p.evaluate(()=>performance.memory?performance.memory.usedJSHeapSize/1e6:0);ok(!heap||heap<400,'perf: JS heap '+Math.round(heap)+'MB (<400)');await p.close();}
await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
