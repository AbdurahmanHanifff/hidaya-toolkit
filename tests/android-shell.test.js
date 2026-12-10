const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');

test('Android 15+ draws transparent system bars over the app chrome', () => {
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java');
  for (const expected of [
    'window.setDecorFitsSystemWindows(false);',
    'window.setStatusBarColor(Color.TRANSPARENT);',
    'window.setNavigationBarColor(Color.TRANSPARENT);',
    'window.setStatusBarContrastEnforced(false);',
    'window.setNavigationBarContrastEnforced(false);',
    'window.getDecorView().setBackgroundColor(appChrome);',
    'web.setBackgroundColor(appChrome);',
    'root.setBackgroundColor(appChrome);',
    'WindowInsetsController.APPEARANCE_LIGHT_STATUS_BARS',
    'WindowInsetsController.APPEARANCE_LIGHT_NAVIGATION_BARS',
    'WindowInsets.Type.systemBars()',
    'WindowInsets.Type.displayCutout()',
    'WindowInsets.Type.ime()'
  ]) assert.ok(java.includes(expected), 'missing edge-to-edge setting: ' + expected);
  assert.ok(java.includes('window.setStatusBarColor(appChrome);'), 'legacy Android fallback missing');
  assert.ok(java.includes('return WindowInsets.CONSUMED;'), 'root must own inset application');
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
