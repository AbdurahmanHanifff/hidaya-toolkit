const {chromium}=require('playwright');let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++};
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:'+(process.env.PORT||3999)+'/');await p.waitForTimeout(1200);
await p.evaluate(()=>show('sources'));await p.waitForFunction(()=>document.querySelectorAll('#srcList details').length>=10,null,{timeout:10000});
ok('registry shows every entry',await p.evaluate(()=>document.querySelectorAll('#srcList details').length>=12));
ok('tajweed flagged as rights to confirm',await p.evaluate(()=>/rights being confirmed/.test(document.querySelector('#srcList').textContent)&&/Quran Foundation/.test(document.querySelector('#srcList').textContent)));
ok('no page errors',errs.length===0);await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0)})()
