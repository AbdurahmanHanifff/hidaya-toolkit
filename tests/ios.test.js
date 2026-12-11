const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = p => path.join(__dirname, '..', p);
const read = p => fs.readFileSync(root(p), 'utf8');

function boot(platform, perm = 'granted') {
  const calls = { scheduled: null, cancelled: null, shared: null };
  const LN = {
    checkPermissions: async () => ({ display: perm }),
    requestPermissions: async () => { perm = 'granted'; return { display: 'granted' }; },
    getPending: async () => ({ notifications: [{ id: 9 }] }),
    cancel: async x => { calls.cancelled = x; },
    schedule: async x => { calls.scheduled = x; }
  };
  const win = { Capacitor: platform ? { getPlatform: () => platform, Plugins: { LocalNotifications: LN, Share: { share: x => { calls.shared = x; } } } } : undefined };
  win.window = win;
  vm.runInNewContext(read('public/js/ios-bridge.js'), win);
  return { win, calls };
}
const tick = () => new Promise(r => setTimeout(r, 20));

test('iOS bridge stays inactive on the web and on Android', () => {
  assert.equal(boot(null).win.HidayaApp, undefined);
  assert.equal(boot('android').win.HidayaApp, undefined);
});

test('iOS bridge schedules only future reminders and stays under the 64 pending limit', async () => {
  const { win, calls } = boot('ios');
  await tick();
  assert.equal(win.HidayaApp.canNotify(), true);
  assert.equal(win.HidayaApp.isIOS, true);
  const now = Date.now();
  const list = [{ at: now - 1000, name: 'Past', time: '1:00' }];
  for (let i = 1; i <= 100; i++) list.push({ at: now + i * 60000, name: 'Fajr', time: '5:00 AM', note: i === 1 ? 'A note' : '' });
  win.HidayaApp.schedule(JSON.stringify(list));
  await tick();
  assert.equal(calls.cancelled.notifications[0].id, 9);
  const n = calls.scheduled.notifications;
  assert.equal(n.length, 60);
  assert.equal(n[0].title, 'Fajr 5:00 AM');
  assert.equal(n[0].body, 'A note');
  assert.match(n[1].body, /Check your local mosque timetable/);
  assert.ok(n.every(x => typeof x.schedule.at.getTime === 'function' && x.schedule.at.getTime() > now));
  assert.equal(new Set(n.map(x => x.id)).size, 60);
});

test('iOS bridge shares text and waits for permission before scheduling', async () => {
  const { win, calls } = boot('ios', 'prompt');
  await tick();
  assert.equal(win.HidayaApp.canNotify(), false);
  win.HidayaApp.share('hello');
  assert.equal(calls.shared.text, 'hello');
  win.HidayaApp.schedule(JSON.stringify([{ at: Date.now() + 5000, name: 'Dhuhr', time: '12:00' }]));
  win.HidayaApp.askPermission();
  await tick(); await tick();
  assert.equal(win.HidayaApp.canNotify(), true);
  assert.equal(calls.scheduled.notifications.length, 1);
});

test('iOS project files are present and carry the required privacy settings', () => {
  const plist = read('ios-shell/ios/App/App/Info.plist');
  assert.match(plist, /NSLocationWhenInUseUsageDescription/);
  assert.ok(!/armv7/.test(plist));
  const priv = read('ios-shell/ios/App/App/PrivacyInfo.xcprivacy');
  assert.match(priv, /NSPrivacyTracking<\/key>\s*<false\/>/);
  assert.ok(read('ios-shell/ios/App/App.xcodeproj/project.pbxproj').includes('PrivacyInfo.xcprivacy in Resources'));
  const icon = fs.readFileSync(root('ios-shell/ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'));
  assert.equal(icon.readUInt32BE(16), 1024); assert.equal(icon.readUInt32BE(20), 1024);
  assert.equal(icon[25], 2, 'App Store icon must have no alpha channel (RGB)');
  assert.equal(JSON.parse(read('ios-shell/capacitor.config.json')).webDir, '../public');
});

test('app does not use the Android audio proxy on iOS', () => {
  assert.ok(read('public/index.html').includes("(window.HidayaApp&&!HidayaApp.isIOS)?ayahUrl"));
});
