/* Browser tests. Run: PORT=3999 node server.js &  then  node tests/e2e.js  (needs playwright) */
const {chromium}=require('playwright');const BASE=process.env.BASE||'http://localhost:3999/';let fails=0;
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
(async()=>{const b=await chromium.launch();
for(const [w,h] of [[360,780],[820,1180],[1180,820]]){
 const p=await b.newPage({viewport:{width:w,height:h}});const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(BASE);await p.waitForTimeout(500);
 await p.evaluate(()=>go('adhkar'));await p.waitForSelector('#adList details.hadith, #adList details.dua',{timeout:8000});
 const n=await p.locator('#adList > details').count();ok(n>=4,w+' adhkar morning list has '+n);
 await p.locator('#adChips button',{hasText:'After prayer'}).click();await p.waitForTimeout(300);
 const first=p.locator('#adList details.hadith').first();await first.locator('summary').click();await p.waitForTimeout(200);
 ok(/Authentic|Hasan|Good/.test(await first.innerText()),w+' grade shown');ok(/HadeethEnc/.test(await first.innerText()),w+' source shown');
 await p.evaluate(()=>go('ask'));await p.fill('#askQ','patience');await p.press('#askQ','Enter');await p.waitForSelector('#askOut .card',{timeout:8000});
 ok(await p.locator('#askOut details.hadith').count()>0,w+' ask finds hadith');
 await p.fill('#askQ','is music haram');await p.press('#askQ','Enter');await p.waitForTimeout(800);
 ok(/IslamQA/.test(await p.locator('#askOut').innerText()),w+' ruling redirected to IslamQA');
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth);ok(!ov,w+' no horizontal overflow');
 ok(errs.length===0,w+' no page errors '+errs.join(';'));await p.close();}
const p=await b.newPage();await p.goto(BASE);await p.waitForTimeout(400);
await p.evaluate(()=>{localStorage.setItem('goals',JSON.stringify([{t:'x'}]));localStorage.setItem('madhab','"hanafi"')});
await p.evaluate(()=>go('backup'));await p.fill('#bkPass','short');await p.click('text=Create encrypted backup');await p.waitForTimeout(300);
ok(/at least 8/.test(await p.locator('#backupStatus').innerText()),'short passphrase refused');
await p.fill('#bkPass','a long passphrase');await p.click('text=Create encrypted backup');await p.waitForFunction(()=>document.getElementById('backupBox').value.includes('"ct"'));
const enc=await p.inputValue('#backupBox');ok(!/hanafi|goals/.test(enc),'ciphertext hides contents');
await p.evaluate(()=>{localStorage.clear()});await p.fill('#restoreBox',enc);await p.click('#tab-backup >> text=Restore');await p.waitForTimeout(300);
ok(/passphrase/i.test(await p.locator('#backupStatus').innerText()),'asks for passphrase');
await p.fill('#restorePass','wrong wrong wrong');await p.click('#tab-backup .btn:text-is("Restore")');await p.waitForTimeout(800);
ok(/Wrong passphrase/.test(await p.locator('#backupStatus').innerText()),'wrong passphrase rejected');
await p.fill('#restorePass','a long passphrase');await p.click('#tab-backup .btn:text-is("Restore")');await p.waitForTimeout(800);await p.click('#tab-backup .btn:text-is("Restore")');
await p.waitForTimeout(1500);await p.waitForLoadState();
ok(await p.evaluate(()=>localStorage.getItem('madhab'))==='"hanafi"','encrypted restore brings data back');
await b.close();console.log(fails?fails+' FAILED':'ALL PASSED');process.exit(fails?1:0)})();
