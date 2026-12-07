const {chromium}=require('playwright');let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++};
(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.addInitScript(()=>{window.__sent=[];window.HidayaApp={schedule:j=>window.__sent.push(JSON.parse(j)),canNotify:()=>true,askPermission(){},appBuild:()=>1,market:()=>'',share(){}};localStorage.setItem('remind','true');});
await p.goto('http://localhost:'+(process.env.PORT||3999)+'/');await p.waitForTimeout(1200);
const run=(c,h)=>p.evaluate(([c,h])=>{cur=c;home=h;syncReminders();const l=window.__sent[window.__sent.length-1]||[];return l.filter(x=>/travelling|Back within/.test(x.name)).map(x=>x.name+'|'+x.note)},[c,h]);
const home={lat:6.8,lng:-58.15};
let r=await run({lat:6.8,lng:-58.15},home);ok('near home: no notice',r.length===0);
r=await run({lat:10.7,lng:-61.5},home);ok('far from home: one travel notice',r.length===1&&/travelling/.test(r[0]));
r=await run({lat:10.8,lng:-61.5},home);ok('still far: sent again until it fires but no new notice type',r.length<=1);
await p.evaluate(()=>localStorage.removeItem('musafirPending'));
r=await run({lat:10.8,lng:-61.5},home);ok('still away, nothing new once fired',r.length===0);
r=await run({lat:6.9,lng:-58.1},home);ok('back home: one return notice',r.length===1&&/Back within/.test(r[0]));
await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0)})()
