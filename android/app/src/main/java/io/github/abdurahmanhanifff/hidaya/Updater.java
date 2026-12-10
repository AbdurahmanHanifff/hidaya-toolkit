package io.github.abdurahmanhanifff.hidaya;

import android.app.Activity;
import android.annotation.SuppressLint;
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
import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Downloads a newer APK from this project's GitHub Releases and hands it to Android's installer. */
public class Updater {
    interface Events { void emit(String json); }

    private static final String ACTION = "io.github.abdurahmanhanifff.hidaya.UPDATE_STATUS";

    private final Activity act;
    private final Events events;
    private volatile boolean busy = false;

    Updater(Activity act, Events events) {
        this.act = act;
        this.events = events;
    }

    /** Returns started, permission, busy or bad. */
    String start(final String url) {
        if (url == null) return "bad";
        Uri candidate = Uri.parse(url);
        String path = candidate.getPath();
        if (!"https".equals(candidate.getScheme()) || !"github.com".equals(candidate.getHost())
                || candidate.getUserInfo() != null || candidate.getPort() != -1
                || candidate.getQuery() != null || candidate.getFragment() != null
                || path == null || !path.startsWith("/AbdurahmanHanifff/hidaya-toolkit/releases/download/")
                || !path.endsWith(".apk")) return "bad";
        if (busy) return "busy";
        if (!act.getPackageManager().canRequestPackageInstalls()) {
            Intent i = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + act.getPackageName()));
            act.startActivity(i);
            return "permission";
        }
        busy = true;
        new Thread(() -> download(url)).start();
        return "started";
    }

    private void state(String s, int pct, String msg) {
        // Never interpolate installer-provided text into executable JavaScript without JSON escaping.
        events.emit("{\"state\":" + org.json.JSONObject.quote(s)
                + ",\"pct\":" + pct + ",\"msg\":" + org.json.JSONObject.quote(msg == null ? "" : msg) + "}");
    }

    // The pre-33 branch uses the legacy overload because flag constants were added in API 33.
    @SuppressLint("UnspecifiedRegisterReceiverFlag")
    private void download(String address) {
        PackageInstaller installer = null;
        int sessionId = -1;
        boolean committed = false;
        try {
            state("downloading", 0, "");
            HttpURLConnection c = (HttpURLConnection) new URL(address).openConnection();
            c.setInstanceFollowRedirects(true);
            c.setConnectTimeout(20000);
            c.setReadTimeout(30000);
            int response = c.getResponseCode();
            URL finalUrl = c.getURL();
            String finalHost = finalUrl.getHost();
            boolean trustedHost = "github.com".equals(finalHost)
                    || "release-assets.githubusercontent.com".equals(finalHost)
                    || "objects.githubusercontent.com".equals(finalHost)
                    || "github-releases.githubusercontent.com".equals(finalHost)
                    || "objects-origin.githubusercontent.com".equals(finalHost);
            if (!"https".equals(finalUrl.getProtocol()) || !trustedHost || response != HttpURLConnection.HTTP_OK) {
                c.disconnect();
                throw new IOException("Untrusted or unsuccessful APK download");
            }
            long total = c.getContentLengthLong();
            final long maxApkBytes = 200L * 1024L * 1024L;
            if (total > maxApkBytes) {
                c.disconnect();
                throw new IOException("APK download exceeds size limit");
            }
            installer = act.getPackageManager().getPackageInstaller();
            PackageInstaller.SessionParams params = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            sessionId = installer.createSession(params);
            PackageInstaller.Session session = installer.openSession(sessionId);
            try (InputStream in = c.getInputStream(); OutputStream out = session.openWrite("update", 0, total > 0 ? total : -1)) {
                byte[] buf = new byte[65536];
                long done = 0;
                int last = -1, n;
                while ((n = in.read(buf)) > 0) {
                    out.write(buf, 0, n);
                    done += n;
                    if (done > maxApkBytes) throw new IOException("APK download exceeds size limit");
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
                @SuppressLint("UnsafeIntentLaunch") // EXTRA_INTENT is supplied by the system PackageInstaller through a private receiver.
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
            PendingIntent pending = PendingIntent.getBroadcast(act, sessionId, intent, flags);
            state("installing", 100, "");
            session.commit(pending.getIntentSender());
            committed = true;
            session.close();
        } catch (Exception e) {
            if (installer != null && sessionId >= 0 && !committed) {
                try { installer.abandonSession(sessionId); } catch (Exception ignored) { }
            }
            busy = false;
            state("failed", 0, e.getClass().getSimpleName());
        }
    }
}
