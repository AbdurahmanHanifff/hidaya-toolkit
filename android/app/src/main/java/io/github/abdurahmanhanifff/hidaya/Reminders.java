package io.github.abdurahmanhanifff.hidaya;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Keeps one alarm set for the next prayer; each alarm sets the following one. */
public class Reminders extends BroadcastReceiver {
    private static final String CHANNEL = "prayers";
    private static final long LATE_LIMIT = 30 * 60 * 1000L;

    private static SharedPreferences prefs(Context c) {
        return c.getSharedPreferences("reminders", Context.MODE_PRIVATE);
    }

    static void save(Context c, String json) {
        prefs(c).edit().putString("list", json).apply();
        scheduleNext(c, System.currentTimeMillis());
    }

    private static PendingIntent alarm(Context c, long at, String name, String time, String note, boolean last) {
        Intent i = new Intent(c, Reminders.class)
                .putExtra("at", at).putExtra("name", name).putExtra("time", time).putExtra("note", note).putExtra("last", last);
        return PendingIntent.getBroadcast(c, 1, i,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static void scheduleNext(Context c, long after) {
        AlarmManager am = c.getSystemService(AlarmManager.class);
        am.cancel(alarm(c, 0, "", "", "", false));
        try {
            JSONArray list = new JSONArray(prefs(c).getString("list", "[]"));
            for (int n = 0; n < list.length(); n++) {
                JSONObject o = list.getJSONObject(n);
                long at = o.getLong("at");
                if (at <= after) continue;
                PendingIntent p = alarm(c, at, o.getString("name"), o.getString("time"), o.optString("note", ""), n == list.length() - 1);
                if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) {
                    am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
                } else {
                    am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, p);
                }
                return;
            }
        } catch (JSONException ignored) { }
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        long at = intent.getLongExtra("at", 0);
        // Skip reminders that arrive very late, for example after the phone was off.
        if (System.currentTimeMillis() - at < LATE_LIMIT) {
            NotificationManager nm = c.getSystemService(NotificationManager.class);
            nm.createNotificationChannel(new NotificationChannel(CHANNEL, "Prayer times",
                    NotificationManager.IMPORTANCE_HIGH));
            PendingIntent open = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class),
                    PendingIntent.FLAG_IMMUTABLE);
            String text = intent.getBooleanExtra("last", false)
                    ? "Open The Muslim’s Companion to renew your reminders."
                    : (intent.getStringExtra("note") != null && !intent.getStringExtra("note").isEmpty()
                        ? intent.getStringExtra("note")
                        : "Calculated time. Check your local mosque timetable.");
            nm.notify(1, new Notification.Builder(c, CHANNEL)
                    .setSmallIcon(android.R.drawable.ic_popup_reminder)
                    .setContentTitle(intent.getStringExtra("name") + " " + intent.getStringExtra("time"))
                    .setContentText(text)
                    .setContentIntent(open)
                    .setAutoCancel(true)
                    .build());
        }
        scheduleNext(c, Math.max(at, System.currentTimeMillis()));
    }
}
