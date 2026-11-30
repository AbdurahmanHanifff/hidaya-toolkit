package io.github.abdurahmanhanifff.hidaya;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Sets the alarm again after a restart, an app update or a clock change. */
public class RestoreReminders extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent.getAction();
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)
                || Intent.ACTION_TIME_CHANGED.equals(a)) {
            Reminders.scheduleNext(c, System.currentTimeMillis());
        }
    }
}
