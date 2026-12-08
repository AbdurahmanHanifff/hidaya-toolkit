const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

test('Android system bars use the app chrome and preserve light icon contrast', () => {
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java');
  for (const expected of [
    'final int appChrome = Color.rgb(14, 107, 80);',
    'getWindow().setStatusBarColor(appChrome);',
    'getWindow().setNavigationBarColor(appChrome);',
    'getWindow().getDecorView().setSystemUiVisibility(0);',
    'setStatusBarContrastEnforced(false);',
    'root.setBackgroundColor(Color.rgb(14, 107, 80));'
  ]) assert.ok(java.includes(expected), 'missing Android chrome setting: ' + expected);
  assert.ok(!java.includes('SYSTEM_UI_FLAG_LIGHT_STATUS_BAR'));
});

test('development quality workflow builds an APK artifact without publishing a release', () => {
  const workflow = read('.github/workflows/quality.yml');
  assert.ok(workflow.includes('branches: [hidaya-3.14-dev]'));
  assert.ok(workflow.includes('npm test'));
  assert.ok(workflow.includes(':app:assembleDebug'));
  assert.ok(workflow.includes('actions/upload-artifact@v4'));
  assert.ok(!workflow.includes('gh release create'));
  assert.ok(!workflow.includes('softprops/action-gh-release'));
});
