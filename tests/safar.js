const {chromium}=require('playwright');let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++};
(async()=>{const b=await chromium.launch(),c=await b.newContext({geolocation:{latitude:10.65,longitude:-61.5},permissions:['geolocation']}),p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
const base='http://localhost:'+(process.env.PORT||3999)+'/';await p.goto(base);await p.waitForTimeout(1200);
await p.evaluate(()=>show('safar'));await p.waitForTimeout(800);
ok('opening Safar fetches the current location when GPS is allowed',await p.evaluate(()=>/10\.650/.test(document.getElementById('safarCurLine').textContent)));
await p.click('button:has-text("Use my current location as home")');await p.waitForTimeout(300);
ok('home is saved with a confirmation',await p.evaluate(()=>/Home saved/.test(document.getElementById('safarGpsMsg').textContent)&&/Home: 10\.650/.test(document.getElementById('safarHomeLine').textContent)));
await p.reload();await p.waitForTimeout(1200);await p.evaluate(()=>show('safar'));await p.waitForTimeout(500);
ok('home is still there after closing and reopening',await p.evaluate(()=>/Home: 10\.650/.test(document.getElementById('safarHomeLine').textContent)&&document.getElementById('hlat').value.startsWith('10.65')));
await c.setGeolocation({latitude:6.8,longitude:-58.15});await p.click('#safarGps');await p.waitForTimeout(800);
ok('after moving, Update refreshes the distance from the saved home',await p.evaluate(()=>/^[0-9]{3}\.[0-9] km/.test(document.getElementById('safarDist').textContent)&&/Past the threshold/.test(document.getElementById('safarVerdict').textContent)));
ok('no page errors',errs.length===0);await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0)})()
