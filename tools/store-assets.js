// Generates Play Store screenshots (1080x1920) and the 1024x500 feature graphic from the running app.
// Usage: PORT=3999 node server.js &  then  node tools/store-assets.js
const { chromium } = require('playwright');
const path = require('path');
const out = path.join(__dirname, '..', 'store');
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true,
    geolocation: { latitude: 6.8013, longitude: -58.1551 }, permissions: ['geolocation'], timezoneId: 'America/Guyana', locale: 'en-US' });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    localStorage.setItem('cur', JSON.stringify({ lat: 6.8013, lng: -58.1551 }));
    localStorage.setItem('place', JSON.stringify('Georgetown, Guyana'));
    localStorage.setItem('home', JSON.stringify({ lat: 6.8013, lng: -58.1551 }));
  });
  await page.goto('http://localhost:3999/index.html');
  await page.waitForTimeout(2000);
  const shots = [['1-home', null], ['2-quran', 'quran'], ['3-prayer', 'prayer'], ['4-qibla', 'qibla'], ['5-zakat', 'zakat'], ['6-adhkar', 'adhkar']];
  for (const [name, tab] of shots) {
    if (tab) { await page.evaluate(t => { try { show(t); } catch (e) {} }, tab); await page.waitForTimeout(900); }
    await page.screenshot({ path: path.join(out, 'screenshots', name + '.png') });
  }
  // Extra sets: iPhone 6.9-inch, iPad 13-inch and Windows desktop screenshots.
  const sets = [
    ['ios-iphone-1320x2868', { width: 440, height: 956 }, 3, true],
    ['ios-ipad-2064x2752', { width: 1032, height: 1376 }, 2, true],
    ['windows-1920x1080', { width: 1920, height: 1080 }, 1, false]
  ];
  for (const [dir, vp, dpr, mobile] of sets) {
    require('fs').mkdirSync(path.join(out, 'screenshots', dir), { recursive: true });
    const c2 = await b.newContext({ viewport: vp, deviceScaleFactor: dpr, isMobile: mobile, hasTouch: mobile, timezoneId: 'America/Guyana', locale: 'en-US' });
    await c2.addInitScript(() => {
      localStorage.setItem('cur', JSON.stringify({ lat: 6.8013, lng: -58.1551 }));
      localStorage.setItem('place', JSON.stringify('Georgetown, Guyana'));
      localStorage.setItem('home', JSON.stringify({ lat: 6.8013, lng: -58.1551 }));
    });
    const p2 = await c2.newPage();
    await p2.goto('http://localhost:3999/index.html');
    await p2.waitForTimeout(2000);
    for (const [name, tab] of shots) {
      if (tab) { await p2.evaluate(t => { try { show(t); } catch (e) {} }, tab); await p2.waitForTimeout(900); }
      await p2.screenshot({ path: path.join(out, 'screenshots', dir, name + '.png') });
    }
  }
  const g = await (await b.newContext({ viewport: { width: 1024, height: 500 } })).newPage();
  await g.setContent(`<body style="margin:0;width:1024px;height:500px;background:linear-gradient(135deg,#071A15,#0E3B2F);color:#F3E9C6;font-family:Georgia,serif;display:flex;align-items:center;gap:48px;padding:0 70px;box-sizing:border-box">
    <img src="http://localhost:3999/icon-512.png" style="width:240px;height:240px;border-radius:48px">
    <div><div style="font-size:58px;font-weight:bold">The Muslim’s Companion</div>
    <div style="font-size:28px;margin-top:16px;opacity:.9">Quran · Prayer times · Qibla · Adhkar · Zakat</div>
    <div style="font-size:22px;margin-top:14px;opacity:.7">Sourced. Private. No ads.</div></div></body>`);
  await g.waitForTimeout(500);
  await g.screenshot({ path: path.join(out, 'feature-graphic-1024x500.png') });
  await b.close();
})();
