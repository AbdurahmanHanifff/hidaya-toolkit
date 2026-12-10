const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry =>
  entry.isDirectory()
    ? walk(path.join(dir, entry.name)).map(file => path.join(entry.name, file))
    : [entry.name]);

test('Android 11+ explicitly draws edge-to-edge with transparent system bars', () => {
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java');
  for (const expected of [
    'getWindow().setDecorFitsSystemWindows(false);',
    'window.setStatusBarColor(Color.TRANSPARENT);',
    'window.setNavigationBarColor(Color.TRANSPARENT);',
    'WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS',
    'WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS',
    'window.setStatusBarContrastEnforced(false);',
    'window.setNavigationBarContrastEnforced(false);',
    'WindowInsets.Type.systemBars()',
    'WindowInsets.Type.displayCutout()',
    'WindowInsets.Type.ime()',
    'return WindowInsets.CONSUMED;',
    'if (frame != null) frame.setBackgroundColor(surface);',
    'if (web != null) web.setBackgroundColor(surface);'
  ]) assert.ok(java.includes(expected), 'missing edge-to-edge setting: ' + expected);
  assert.ok(java.includes('window.setStatusBarColor(surface);'), 'legacy status bar fallback missing');
  assert.ok(java.includes('window.setNavigationBarColor(surface);'), 'legacy navigation bar fallback missing');
});

test('Android theme bridge uses a validated colour and a single native surface update', () => {
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java');
  assert.match(java, /color\.matches\("#\[0-9a-fA-F\]\{6\}"\)/);
  assert.match(java, /runOnUiThread\(\(\) -> applySystemBars\(surface, darkIcons\)\)/);
  assert.ok(java.includes('HOST.equals(Uri.parse(origin).getHost())'), 'geolocation origin check must be null-safe');
});

test('Android serves every public asset with its correct MIME family', () => {
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java');
  const marker = java.indexOf('BUNDLED =');
  const listStart = java.indexOf('java.util.Arrays.asList(', marker);
  const listEnd = java.indexOf('));', listStart);
  assert.ok(marker >= 0 && listStart >= 0 && listEnd > listStart, 'BUNDLED allowlist must be parseable');
  const listBody = java.slice(java.indexOf('(', listStart) + 1, listEnd);
  const bundled = new Set([...listBody.matchAll(/"\/([^"]+)"/g)].map(m => m[1]));
  const publicFiles = new Set(walk(path.join(root, 'public')));
  for (const file of publicFiles) assert.ok(bundled.has(file), 'Android asset allowlist missing public/' + file);
  for (const [suffix, mime] of [
    ['.png', 'image/png'],
    ['.webmanifest', 'application/manifest+json'],
    ['.txt', 'text/plain'],
    ['.woff2', 'font/woff2'],
    ['.js', 'text/javascript']
  ]) {
    assert.ok(java.includes('path.endsWith("' + suffix + '")'), 'missing MIME mapping for ' + suffix);
    assert.ok(java.includes('type = "' + mime + '"'), 'incorrect MIME mapping for ' + suffix);
  }
});

test('native app syncs system-bar colour with the live page theme and skips browser service workers', () => {
  const html = read('public/index.html');
  assert.ok(html.includes("typeof bridge.systemBars !== 'function'"));
  assert.ok(html.includes("attributeFilter: ['data-theme']"));
  assert.ok(html.includes("'(prefers-color-scheme: dark)'"));
  assert.ok(html.includes("window.addEventListener('pageshow', apply)"));
  assert.ok(html.includes("if(!window.HidayaApp && \"serviceWorker\" in navigator)"));
});

test('APK updater validates release URLs, redirect hosts, size and JSON-escapes installer messages', () => {
  const updater = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/Updater.java');
  assert.ok(updater.includes('candidate.getUserInfo() != null'));
  assert.ok(updater.includes('candidate.getQuery() != null'));
  assert.ok(updater.includes('"release-assets.githubusercontent.com".equals(finalHost)'));
  assert.ok(updater.includes('response != HttpURLConnection.HTTP_OK'));
  assert.ok(updater.includes('maxApkBytes = 200L * 1024L * 1024L'));
  assert.ok(updater.includes('org.json.JSONObject.quote(msg == null ? "" : msg)'));
});

test('development quality workflow builds and verifies a debug APK without publishing a release', () => {
  const workflow = read('.github/workflows/quality.yml');
  assert.ok(workflow.includes('npm test'));
  assert.ok(workflow.includes(':app:assembleDebug'));
  assert.ok(workflow.includes('tools/verify-apk.js'));
  assert.ok(workflow.includes('actions/upload-artifact@v4'));
  assert.ok(!workflow.includes('gh release create'));
  assert.ok(!workflow.includes('softprops/action-gh-release'));
});
