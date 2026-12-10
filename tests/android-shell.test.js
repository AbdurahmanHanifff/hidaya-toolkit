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
  assert.ok(java.includes('Build.VERSION.SDK_INT >= 28 ? (int) info.getLongVersionCode() : info.versionCode'),
    'version-code lookup must support the minimum API level');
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
  assert.ok(updater.includes('@SuppressLint("UnspecifiedRegisterReceiverFlag")'));
  assert.ok(updater.includes('@SuppressLint("UnsafeIntentLaunch")'));
});

test('Android backup rules exclude app-private data on both modern and legacy Android', () => {
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  assert.ok(manifest.includes('android:dataExtractionRules="@xml/data_extraction_rules"'));
  assert.ok(manifest.includes('android:fullBackupContent="@xml/backup_rules"'));
  assert.match(read('android/app/src/main/res/xml/data_extraction_rules.xml'), /<exclude domain="root" path="\."\s*\/>/);
  assert.match(read('android/app/src/main/res/xml/backup_rules.xml'), /<exclude domain="root" path="\."\s*\/>/);
});

test('Play release strips package installation and restricted exact-alarm permissions', () => {
  const rel = read('android/app/src/release/AndroidManifest.xml');
  assert.match(rel, /REQUEST_INSTALL_PACKAGES" tools:node="remove"/);
  assert.match(rel, /USE_EXACT_ALARM" tools:node="remove"/);
  const main = read('android/app/src/main/AndroidManifest.xml');
  assert.ok(main.includes('android.permission.USE_EXACT_ALARM'), 'test build retains exact reminders');
  const workflow = read('.github/workflows/quality.yml');
  assert.ok(workflow.includes('USE_EXACT_ALARM'), 'CI must inspect the merged Play manifest');
  assert.ok(workflow.includes('REQUEST_INSTALL_PACKAGES'), 'CI must inspect installer permission removal');
});

test('boot reminder restoration receiver is not exported to other apps', () => {
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  assert.match(manifest, /<receiver android:name="\.RestoreReminders" android:exported="false">/);
});

test('background price requests are bounded and stop when Android stops the job', () => {
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/PriceJob.java');
  assert.ok(java.includes('MAX_RESPONSE_BYTES = 1024 * 1024'));
  assert.ok(java.includes('c.getContentLengthLong()'));
  assert.ok(java.includes('out.size() + n > MAX_RESPONSE_BYTES'));
  assert.ok(java.includes('activeConnection = c'));
  assert.ok(java.includes('generation.incrementAndGet()'));
  assert.ok(java.includes('c.disconnect()'));
  assert.ok(java.includes('task.interrupt()'));
  assert.ok(java.includes('if (run == generation.get()) jobFinished(params, again)'));
});

test('main-branch release automation is gated by tests, lint and strict APK verification', () => {
  const workflow = read('.github/workflows/android-apk.yml');
  const publish = workflow.indexOf('gh release create');
  assert.ok(workflow.indexOf('run: npm test') >= 0 && workflow.indexOf('run: gradle -p android :app:lintDebug') >= 0);
  assert.ok(workflow.indexOf('tools/verify-apk.js') >= 0 && publish > workflow.indexOf('tools/verify-apk.js'));
  assert.ok(!workflow.includes('actions/checkout@v4'));
});

test('development quality workflow builds and verifies a debug APK without publishing a release', () => {
  const workflow = read('.github/workflows/quality.yml');
  assert.ok(workflow.includes('npm test'));
  assert.ok(workflow.includes(':app:assembleDebug'));
  assert.ok(workflow.includes('tools/verify-apk.js'));
  assert.ok(workflow.includes('actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9'));
  assert.ok(!workflow.includes('gh release create'));
  assert.ok(!workflow.includes('softprops/action-gh-release'));
});

test('launcher uses adaptive and monochrome vector icon layers on every supported Android version', () => {
  const manifest = read('android/app/src/main/AndroidManifest.xml');
  assert.ok(manifest.includes('android:icon="@mipmap/ic_launcher"'));
  assert.ok(manifest.includes('android:roundIcon="@mipmap/ic_launcher"'));
  assert.ok(!manifest.includes('android:icon="@drawable/app_icon"'));
  assert.ok(read('android/app/build.gradle').includes('minSdk 26'));
  const adaptive = read('android/app/src/main/res/mipmap-anydpi/ic_launcher.xml');
  assert.ok(adaptive.includes('<adaptive-icon'));
  assert.ok(adaptive.includes('@drawable/ic_launcher_foreground'));
  assert.ok(adaptive.includes('@drawable/ic_launcher_monochrome'));
  assert.ok(!adaptive.includes('app_icon.png'));
});

test('debug APK artifact receives a monotonically increasing version code', () => {
  const workflow = read('.github/workflows/quality.yml');
  assert.ok(workflow.includes(':app:assembleDebug -PbuildNumber=${{ github.run_number }}'));
});
