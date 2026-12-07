const {chromium}=require('playwright');let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++};
(async()=>{const b=await chromium.launch(),errs=[],p=await b.newPage({viewport:{width:390,height:800}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.PORT||3999)+'/');await p.waitForTimeout(1200);
await p.evaluate(()=>show('tasbih'));
for(let i=0;i<33;i++)await p.click('#tBtn');
ok('tasbih counts 33 then moves to the next part',await p.evaluate(()=>/part 2 of 4/.test(document.getElementById('tStatus').textContent)||/0 of 33/.test(document.getElementById('tStatus').textContent)&&/Alhamdulillah/.test(document.getElementById('tText').textContent)));
await p.evaluate(()=>show('fitr'));await p.fill('#fPeople','4');await p.waitForTimeout(200);
ok('zakat al-fitr multiplies people by the weight',await p.evaluate(()=>/12/.test(document.getElementById('fTotal').textContent)));
ok('tiles exist in the section pages',await p.evaluate(()=>{go('sec_worship');return !!document.querySelector('#tab-sec_worship [data-go=tasbih]')})&&await p.evaluate(()=>{go('sec_tools');return !!document.querySelector('#tab-sec_tools [data-go=fitr]')}));
await p.evaluate(()=>show('sources'));await p.waitForFunction(()=>document.querySelectorAll('#srcList details').length>=10,null,{timeout:8000});
ok('sources page is back',true);
ok('no page errors',errs.length===0);await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0)})()
