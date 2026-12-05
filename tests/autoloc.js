const {chromium}=require('playwright');let bad=0;const ok=(n,c)=>{console.log((c?'PASS ':'FAIL ')+n);if(!c)bad++};
(async()=>{const b=await chromium.launch(),errs=[];
const c=await b.newContext({geolocation:{latitude:6.8,longitude:-58.15},permissions:['geolocation']}),p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));
const base='http://localhost:'+(process.env.PORT||3999)+'/';
await p.goto(base);await p.waitForTimeout(800);
ok('nothing happens before a first manual GPS fix',await p.evaluate(()=>localStorage.getItem('cur')===null));
await p.evaluate(()=>{show('safar');useGPS($('safarGpsMsg'))});await p.waitForTimeout(1200);
ok('first manual fix sets the auto flag',await p.evaluate(()=>localStorage.getItem('gpsOK')==='true'));
await c.setGeolocation({latitude:10.65,longitude:-61.5});
await p.reload();await p.waitForTimeout(2500);
ok('on reopening, location updates by itself',await p.evaluate(()=>Math.abs(JSON.parse(localStorage.getItem('cur')).lat-10.65)<0.01));
await c.setGeolocation({latitude:6.8,longitude:-58.15});
await p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'))});await p.waitForTimeout(2500);
ok('on returning to the app, location updates by itself',await p.evaluate(()=>Math.abs(JSON.parse(localStorage.getItem('cur')).lat-6.8)<0.01));
await p.evaluate(()=>{store('place','Georgetown')});await c.setGeolocation({latitude:10.65,longitude:-61.5});
await p.evaluate(()=>autoLocate());await p.waitForTimeout(1500);
ok('a city you picked is never overridden',await p.evaluate(()=>Math.abs(JSON.parse(localStorage.getItem('cur')).lat-6.8)<0.01));
ok('no page errors',errs.length===0);await b.close();console.log(bad?'FAILED':'ALL PASSED');process.exit(bad?1:0)})()
