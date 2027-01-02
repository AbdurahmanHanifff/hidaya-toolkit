'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const BASE = process.env.BASE || 'http://127.0.0.1:3999/';
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR || '';

(async () => {
  const browser = await chromium.launch();
  let failures = 0;
  const check = (condition, message) => {
    if (condition) console.log('PASS ' + message);
    else {
      failures++;
      console.error('FAIL ' + message);
    }
  };

  try {
    const viewports = [
      { name: 'windows', width: 1440, height: 960, desktop: true },
      { name: 'tablet-landscape', width: 1024, height: 768, desktop: true },
      { name: 'tablet-portrait', width: 820, height: 1180, desktop: false },
      { name: 'android-phone', width: 390, height: 844, desktop: false }
    ];

    if (SCREENSHOT_DIR) fs.mkdirSync(path.resolve(SCREENSHOT_DIR), { recursive: true });

    for (const size of viewports) {
      const page = await browser.newPage({ viewport: { width: size.width, height: size.height } });
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(BASE, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('#tab-home.active');
      await page.evaluate(() => document.fonts.ready);

      const layout = await page.evaluate(() => {
        const nav = document.querySelector('#bnav');
        const home = document.querySelector('#tab-home');
        const style = getComputedStyle(nav);
        const rect = nav.getBoundingClientRect();
        return {
          navPosition: style.position,
          navWidth: rect.width,
          navBottomGap: innerHeight - rect.bottom,
          navBrand: getComputedStyle(nav, '::before').content,
          homeDisplay: getComputedStyle(home).display,
          horizontalOverflow: document.documentElement.scrollWidth > innerWidth,
          quickActionWidth: document.querySelector('#tab-home .quick button').getBoundingClientRect().width,
          quickColumns: getComputedStyle(document.querySelector('#tab-home .quick')).gridTemplateColumns.split(' ').length,
          homeSearchWidth: document.querySelector('#gSearch').getBoundingClientRect().width
        };
      });

      check(layout.horizontalOverflow === false, size.name + ': no horizontal overflow');
      if (size.desktop) {
        check(layout.navPosition === 'fixed', size.name + ': fixed desktop sidebar');
        check(layout.navWidth >= 220, size.name + ': full-width branded sidebar');
        check(layout.navBrand.includes('THE MUSLIM'), size.name + ': application branding in sidebar');
        check(layout.homeDisplay === 'grid', size.name + ': two-column home dashboard');
        if (size.name === 'tablet-landscape') {
          check(layout.quickColumns === 2, size.name + ': quick actions use a balanced two-column grid');
          check(layout.quickActionWidth >= 120, size.name + ': quick actions retain comfortable tap width');
          check(layout.homeSearchWidth >= 300, size.name + ': dashboard search remains comfortably wide');
        }
      } else {
        check(layout.navPosition === 'fixed', size.name + ': persistent bottom navigation');
        check(layout.navBottomGap < 30, size.name + ': bottom navigation respects viewport and safe area');
      }

      if (SCREENSHOT_DIR) {
        await page.screenshot({
          path: path.join(SCREENSHOT_DIR, size.name + '.png'),
          fullPage: true,
          animations: 'disabled'
        });
      }

      const light = await page.evaluate(() => {
        setTheme('light');
        return getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      });
      const dark = await page.evaluate(() => {
        setTheme('dark');
        return getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
      });
      check(light !== dark, size.name + ': light and dark surfaces are distinct');

      await page.keyboard.press('Tab');
      check(await page.evaluate(() => document.activeElement !== document.body),
        size.name + ': keyboard focus reaches an interactive control');
      check(errors.length === 0, size.name + ': no JavaScript errors ' + errors.join('; '));
      await page.close();
    }
  } finally {
    await browser.close();
  }

  if (failures) {
    console.error(failures + ' desktop/mobile UI checks failed');
    process.exit(1);
  }
  console.log('ALL DESKTOP / MOBILE UI CHECKS PASSED');
})().catch(error => {
  console.error(error);
  process.exit(1);
});
