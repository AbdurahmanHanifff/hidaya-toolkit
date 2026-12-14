const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('Play (release) build cannot install packages, self-update, or request restricted exact alarms', () => {
  const rel = read('android/app/src/release/AndroidManifest.xml');
  assert.match(rel, /REQUEST_INSTALL_PACKAGES[^>]*tools:node="remove"/);
  assert.match(rel, /USE_EXACT_ALARM[^>]*tools:node="remove"/);
  assert.match(rel, /SCHEDULE_EXACT_ALARM[^>]*tools:remove="android:maxSdkVersion"/);
  assert.match(read('android/app/src/release/res/values/bools.xml'), /self_update_enabled">false/);
  assert.match(read('android/app/src/main/res/values/bools.xml'), /self_update_enabled">true/);
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java');
  assert.ok(java.includes('canSelfUpdate'));
  assert.ok(java.includes('if (!getResources().getBoolean(R.bool.self_update_enabled)) return "bad";'));
  assert.ok(read('public/index.html').includes('This app updates through Google Play.'));
  const reminders = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/Reminders.java');
  assert.ok(reminders.includes('am.canScheduleExactAlarms()'));
  assert.ok(reminders.includes('am.setAndAllowWhileIdle'), 'must fall back to inexact alarms without special access');
});

test('release signing comes only from the environment, never from the repository', () => {
  const g = read('android/app/build.gradle');
  for (const v of ['HIDAYA_UPLOAD_STORE_FILE', 'HIDAYA_UPLOAD_STORE_PASSWORD', 'HIDAYA_UPLOAD_KEY_ALIAS', 'HIDAYA_UPLOAD_KEY_PASSWORD'])
    assert.ok(g.includes(v), v);
  const rel = g.slice(g.indexOf('release {'));
  assert.ok(!/signingConfigs\.test/.test(rel.slice(0, rel.indexOf('}'))), 'release must never use the public test key');
  assert.ok(/applicationIdSuffix '\.test'/.test(g));
  const tracked = fs.readdirSync(path.join(__dirname, '..', 'android/app')).filter(f => /\.(jks|keystore)$/.test(f));
  assert.deepEqual(tracked, ['islam-all-in-one-test.keystore']);
});

test('Play store documents exist and the listing respects Play limits', () => {
  for (const f of ['docs/PLAY-STORE.md', 'docs/PRIVACY.md', 'store/listing.md']) assert.ok(read(f).length > 200, f);
  const l = read('store/listing.md');
  const field = n => (new RegExp('^' + n + ':\\s*(.+)$', 'm').exec(l) || [])[1] || '';
  assert.ok(field('Title').length > 0 && field('Title').length <= 30, 'title <= 30');
  assert.ok(field('Short description').length > 0 && field('Short description').length <= 80, 'short <= 80');
  assert.ok(l.split('Full description:')[1].trim().length <= 4000, 'full <= 4000');
});
