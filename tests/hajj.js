const {chromium}=require('playwright');let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.PORT||3999)+'/');await p.waitForTimeout(1200);
await p.evaluate(()=>show('hajj'));await p.waitForFunction(()=>document.querySelectorAll('#hjList details.hadith').length>20,null,{timeout:15000});
ok('hajj lists 25+ hadith',await p.evaluate(()=>document.querySelectorAll('#hjList details.hadith').length>=25));
ok('every card shows a grade',await p.evaluate(()=>[...document.querySelectorAll('#hjList .tags')].every(t=>/Authentic|Good|Hasan/.test(t.textContent))));
await p.click('#hjLegend .chip:nth-child(3)');await p.waitForTimeout(300);
ok('topic filter narrows the list',await p.evaluate(()=>{const n=document.querySelectorAll('#hjList details.hadith').length;return n>0&&n<12}));
ok('no page errors',errs.length===0);
await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0)})()
