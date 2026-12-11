/* iOS bridge. Only active inside the Capacitor iOS wrapper. It gives the app the same small HidayaApp interface
   that the Android wrapper provides (reminders, notification permission, share), using Capacitor's
   local-notifications and share plugins. In a browser or on Android this file does nothing. */
(function () {
  var C = window.Capacitor;
  if (!C || !C.getPlatform || C.getPlatform() !== 'ios' || window.HidayaApp) return;
  var P = C.Plugins || {}, LN = P.LocalNotifications, SH = P.Share;
  var granted = false, lastJson = '[]';
  function refresh() { try { LN.checkPermissions().then(function (r) { granted = r.display === 'granted'; }); } catch (e) {} }
  refresh();
  var DEFAULT_BODY = 'Calculated time. Check your local mosque timetable.';
  window.HidayaApp = {
    isIOS: true,                       // the app uses this to skip Android-only features such as the audio proxy path
    canNotify: function () { return granted; },
    askPermission: function () {
      try { LN.requestPermissions().then(function (r) {
        granted = r.display === 'granted';
        if (granted) window.HidayaApp.schedule(lastJson);   // re-send what was waiting for permission
        try { if (window.syncReminders) window.syncReminders(); } catch (e) {}
      }); } catch (e) {}
    },
    // iOS keeps at most 64 pending local notifications, so only the soonest 60 are scheduled; the app renews them whenever it opens.
    schedule: function (json) {
      lastJson = json || '[]';
      try {
        var list = JSON.parse(json || '[]').filter(function (n) { return n.at > Date.now(); }).slice(0, 60);
        LN.getPending().then(function (p) {
          return p.notifications.length ? LN.cancel({ notifications: p.notifications }) : null;
        }).then(function () {
          if (!list.length) return;
          return LN.schedule({ notifications: list.map(function (n, i) {
            return { id: i + 1, title: n.name + (n.time ? ' ' + n.time : ''), body: n.note || DEFAULT_BODY, schedule: { at: new Date(n.at), allowWhileIdle: true } };
          }) });
        }).then(refresh).catch(function () {});
      } catch (e) {}
    },
    share: function (text) { try { SH.share({ text: text }); } catch (e) {} },
    takeShared: function () { return ''; }
  };
})();
