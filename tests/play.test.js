const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const read = p => fs.readFileSync(path.join(__dirname, '..', p), 'utf8');

test('Play (release) build cannot install packages or self-update', () => {
  const rel = read('android/app/src/release/AndroidManifest.xml');
  assert.match(rel, /REQUEST_INSTALL_PACKAGES[^>]*tools:node="remove"/);
  assert.match(read('android/app/src/release/res/values/bools.xml'), /self_update_enabled">false</);
  assert.match(read('android/app/src/main/res/values/bools.xml'), /self_update_enabled">true</);
  const java = read('android/app/src/main/java/io/github/abdurahmanhanifff/hidaya/MainActivity.java');
  assert.ok(java.includes('canSelfUpdate'));
  assert.ok(java.includes('if (!getResources().getBoolean(R.bool.self_update_enabled)) return "bad";'));
  assert.ok(read('public/index.html').includes('This app updates through Google Play.'));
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

test('Play bundle is blocked while any bundled source remains under rights review', () => {
  const gate = read('tools/check-play-content.js');
  const workflow = read('.github/workflows/play-bundle.yml');
  const sources = require('../public/js/sources.js');
  assert.ok(gate.includes("byStatus('review')"));
  assert.ok(workflow.includes('node tools/check-play-content.js'));
  assert.ok(sources.byStatus('review').some(entry => entry.id === 'tajweed'));
});

test('Play variant removes both exact-alarm permissions while test variant retains them', () => {
  const main = read('android/app/src/main/AndroidManifest.xml');
  const release = read('android/app/src/release/AndroidManifest.xml');
  assert.ok(main.includes('android.permission.USE_EXACT_ALARM'));
  assert.ok(main.includes('android.permission.SCHEDULE_EXACT_ALARM'));
  assert.match(release, /USE_EXACT_ALARM" tools:node="remove"/);
  assert.match(release, /SCHEDULE_EXACT_ALARM" tools:node="remove"/);
  const workflow = read('.github/workflows/play-bundle.yml');
  assert.ok(workflow.includes('node tools/check-play-content.js'));
  assert.ok(workflow.includes('lintRelease'));
  assert.ok(workflow.includes('USE_EXACT_ALARM SCHEDULE_EXACT_ALARM'));
});

test('HadeethEnc is gated for review until the partial-corpus terms are confirmed', () => {
  const sources = require('../public/js/sources.js');
  const entry = sources.entries.find(item => item.id === 'hadeethenc');
  assert.equal(entry.status, 'review');
  assert.match(entry.use, /partial selection/);
  assert.match(entry.licence, /seven conditions/);
});

test('Android build tooling uses current stable AGP and a compatible Gradle release', () => {
  assert.ok(read('android/build.gradle').includes("version '9.5.0'"));
  for (const workflow of ['.github/workflows/quality.yml', '.github/workflows/android-apk.yml', '.github/workflows/play-bundle.yml']) {
    assert.ok(read(workflow).includes("gradle-version: '9.6.0'"), workflow + ' must use Gradle 9.6.0');
  }
});

test('bundled HadeethEnc dataset version matches the rights registry', () => {
  const sources = require('../public/js/sources.js');
  const entry = sources.entries.find(item => item.id === 'hadeethenc');
  const data = read('public/hadith.js');
  const version = /"version":"([^"]+)"/.exec(data);
  assert.ok(version, 'hadith dataset must declare its publisher version');
  assert.ok(entry.name.includes('v' + version[1]), 'registry version must match the actual dataset');
  assert.ok(entry.evidence.includes('/check/en/v' + version[1]), 'registry must include the publisher version check');
});
