const { chromium } = require('playwright');
const assert = require('node:assert/strict');

(async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.addInitScript(() => {
      window.__systemBarCalls = [];
      window.HidayaApp = {
        systemBars: (color, darkIcons) => window.__systemBarCalls.push({ color, darkIcons })
      };
      Object.defineProperty(navigator, 'serviceWorker', {
        configurable: true,
        value: { register: () => { window.__serviceWorkerRegistered = true; return Promise.resolve({}); } }
      });
    });
    await page.goto(process.env.BASE || 'http://127.0.0.1:3999/', { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__systemBarCalls && window.__systemBarCalls.length > 0);
    const first = await page.evaluate(() => window.__systemBarCalls[0]);
    assert.match(first.color, /^#[0-9a-f]{6}$/i);
    assert.equal(typeof first.darkIcons, 'boolean');

    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
    await page.waitForFunction(() => window.__systemBarCalls.some(x => x.darkIcons === false));
    const dark = await page.evaluate(() => window.__systemBarCalls[window.__systemBarCalls.length - 1]);
    assert.equal(dark.darkIcons, false, 'dark theme must request light status/navigation icons');

    await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'light'));
    await page.waitForFunction(() => window.__systemBarCalls.some(x => x.darkIcons === true));
    const light = await page.evaluate(() => window.__systemBarCalls[window.__systemBarCalls.length - 1]);
    assert.equal(light.darkIcons, true, 'light theme must request dark status/navigation icons');
    assert.notEqual(dark.color, light.color, 'light and dark surfaces must differ');

    assert.equal(await page.evaluate(() => !!window.__serviceWorkerRegistered), false,
      'native WebView shell must not attempt browser service-worker registration');
    console.log('PASS: native bridge receives initial, dark and light theme surfaces; browser service worker skipped');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
