const {chromium}=require('playwright');let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++};
(async()=>{const b=await chromium.launch(),errs=[];
const rel={tag_name:'v9.9-test.999',body:'Test',assets:[{name:'islam-all-in-one.apk',browser_download_url:'https://github.com/AbdurahmanHanifff/hidaya-toolkit/releases/download/v9.9-test.999/islam-all-in-one.apk'}]};
async function run(allowed){const c=await b.newContext();const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
await p.route('https://api.github.com/**',r=>r.fulfill({json:rel}));
await p.addInitScript(a=>{window.__starts=[];window.HidayaApp={appBuild:()=>5,updateStart:u=>{window.__starts.push(u);return 'started'},canNotify:()=>false,schedule(){},share(){}};if(a)localStorage.setItem('updAllowed','true');},allowed);
await p.goto('http://localhost:'+(process.env.PORT||3999)+'/');await p.waitForTimeout(6500);return p.evaluate(()=>window.__starts.length)}
ok('no auto download before the first manual update',await run(false)===0);
ok('auto download once installs have been allowed',await run(true)===1);
ok('no page errors',errs.length===0);await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0)})()
