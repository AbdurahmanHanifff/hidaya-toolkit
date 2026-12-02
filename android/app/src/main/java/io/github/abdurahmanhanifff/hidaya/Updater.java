package io.github.abdurahmanhanifff.hidaya;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;

import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Downloads a newer APK from this project's GitHub Releases and hands it to Android's installer. */
public class Updater {
    interface Events { void emit(String json); }

    private static final String ALLOWED = "https://github.com/AbdurahmanHanifff/hidaya-toolkit/releases/download/";
    private static final String ACTION = "io.github.abdurahmanhanifff.hidaya.UPDATE_STATUS";

    private final Activity act;
    private final Events events;
    private boolean busy = false;

    Updater(Activity act, Events events) {
        this.act = act;
        this.events = events;
    }

    /** Returns started, permission, busy or bad. */
    String start(final String url) {
        if (url == null || !url.startsWith(ALLOWED) || !url.endsWith(".apk")) return "bad";
        if (busy) return "busy";
        if (Build.VERSION.SDK_INT >= 26 && !act.getPackageManager().canRequestPackageInstalls()) {
            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + act.getPackageName()));
            act.startActivity(i);
            return "permission";
        }
        busy = true;
        new Thread(() -> download(url)).start();
        return "started";
    }

    private void state(String s, int pct, String msg) {
        events.emit("{\"state\":\"" + s + "\",\"pct\":" + pct + ",\"msg\":\"" + (msg == null ? "" : msg.replace("\"", "'").replace("\n", " ")) + "\"}");
    }

    private void download(String address) {
        try {
            state("downloading", 0, "");
            HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            long total = c.getContentLengthLong();
            PackageInstaller pi = act.getPackageManager().getPackageInstaller();
            PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            int id = pi.createSession(params);
            PackageInstaller.Session session = pi.openSession(id);
            try (InputStream in = c.getInputStream(); OutputStream out = session.openWrite("update", 0, total > 0 ? total : -1)) {
                byte[] buf = new byte[65536];
                long done = 0;
                int last = -1, n;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    done += n;
                    if (total > 0) {
                        int pct = (int) (done * 100 / total);
                        if (pct != last) { last = pct; state("downloading", pct, ""); }
                    }
                }
                session.fsync(out);
            } finally {
                c.disconnect();
            }
            BroadcastReceiver receiver = new BroadcastReceiver() {
                @Override
                @SuppressWarnings("deprecation")
                public void onReceive(Context context, Intent intent) {
                    int status = intent.getIntExtra(PackageInstaller.EXTRA_STATUS, -1);
                    if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                        Intent confirm = (Intent) intent.getParcelableExtra(Intent.EXTRA_INTENT);
                        if (confirm != null) {
                            confirm.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                            act.startActivity(confirm);
                            state("confirm", 100, "");
                        }
                    } else if (status == PackageInstaller.STATUS_SUCCESS) {
                        state("done", 100, "");
                    } else {
                        busy = false;
                        try { act.unregisterReceiver(this); } catch (Exception ignored) { }
                        state("failed", 0, intent.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
                    }
                }
            };
            IntentFilter filter = new IntentFilter(ACTION);
            if (Build.VERSION.SDK_INT >= 33) act.registerReceiver(receiver, filter, Context.RECEIVER_NOT_EXPORTED);
            else act.registerReceiver(receiver, filter);
            Intent intent = new Intent(ACTION).setPackage(act.getPackageName());
            int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
            PendingIntent pending = PendingIntent.getBroadcast(act, id, intent, flags);
            state("installing", 100, "");
            session.commit(pending.getIntentSender());
            session.close();
        } catch (Exception e) {
            busy = false;
            state("failed", 0, e.getClass().getSimpleName());
        }
    }
}
