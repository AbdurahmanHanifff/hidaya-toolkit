const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

test('Android system bars use the app chrome and preserve light icon contrast', () => {
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java');
  assert.match(java, /final int appChrome = Color\\.rgb\\(14, 107, 80\\)/);
  assert.match(java, /getWindow\\(\\)\\.setStatusBarColor\\(appChrome\\)/);
  assert.match(java, /getWindow\\(\\)\\.setNavigationBarColor\\(appChrome\\)/);
  assert.match(java, /getWindow\\(\\)\\.getDecorView\\(\\)\\.setSystemUiVisibility\\(0\\)/);
  assert.match(java, /setStatusBarContrastEnforced\\(false\\)/);
  assert.match(java, /root\\.setBackgroundColor\\(Color\\.rgb\\(14, 107, 80\\)\\)/);
  assert.doesNotMatch(java, /SYSTEM_UI_FLAG_LIGHT_STATUS_BAR/);
});

test('development quality workflow builds an APK artifact without publishing a release', () => {
  const workflow = read('.github/workflows/quality.yml');
  assert.match(workflow, /branches:\\s*\\[hidaya-3\\.14-dev\\]/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /:app:assembleDebug/);
  assert.match(workflow, /actions\\/upload-artifact@v4/);
  assert.doesNotMatch(workflow, /gh release create|softprops\\/action-gh-release/);
});
