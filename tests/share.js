const {chromium}=require('playwright');let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++};
(async()=>{const b=await chromium.launch(),errs=[];
const base='http://localhost:'+(process.env.PORT||3999)+'/';
let p=await b.newPage({viewport:{width:390,height:800}});p.on('pageerror',e=>errs.push(e.message));
/* share in: the Android bridge hands over text from another app */
await p.addInitScript(()=>{window.__shared=[];window.HidayaApp={takeShared:()=>'Tell me about patience <img src=x onerror=window.__xss=1>',share:t=>window.__shared.push(t),canNotify:()=>false,schedule(){},appBuild:()=>1};});
await p.goto(base);await p.waitForFunction(()=>document.querySelectorAll('#askOut details.hadith').length>0,null,{timeout:20000});
ok('shared text fills the Ask box and searches',await p.evaluate(()=>/patience/i.test(document.getElementById('askQ').value)&&document.getElementById('tab-ask').classList.contains('active')));
ok('shared text is not run as HTML',await p.evaluate(()=>!window.__xss));
await p.click('#askOut .btn');await p.waitForTimeout(300);
const t=await p.evaluate(()=>window.__shared[0]||'');
ok('share out has the question, sources and a not-a-ruling note',/Question:/.test(t)&&/HadeethEnc #\d+/.test(t)&&/Quran \(Pickthall/.test(t)&&/not a ruling/.test(t));
/* web: ?q= */
const p2=await b.newPage();await p2.goto(base+'?q=charity');await p2.waitForFunction(()=>document.querySelectorAll('#askOut .card').length>0,null,{timeout:20000});
ok('?q= opens Ask with results',await p2.evaluate(()=>document.getElementById('askQ').value==='charity'));
ok('no page errors',errs.length===0);await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0)})()
