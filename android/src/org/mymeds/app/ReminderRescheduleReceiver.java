package org.mymeds.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Alarms do not survive a reboot or an app update, and clock or time-zone changes
 * shift wall-clock slots. Also fires when the user grants exact alarms, so the
 * inexact fallbacks get replaced by exact ones.
 */
public class ReminderRescheduleReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        ReminderScheduler.scheduleAll(context);
    }
}
