package org.mymeds.app;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;

/**
 * Alarms do not survive a reboot or an app update, and clock or time-zone changes
 * shift wall-clock slots. Also fires when the user grants exact alarms, so the
 * inexact fallbacks get replaced by exact ones.
 */
public class ReminderRescheduleReceiver extends BroadcastReceiver {
    // Exported for system broadcasts only; ignore anything else (spoofed intents without these actions)
    static final Set<String> ACTIONS = new HashSet<>(Arrays.asList(
            Intent.ACTION_BOOT_COMPLETED,
            Intent.ACTION_MY_PACKAGE_REPLACED,
            Intent.ACTION_TIME_CHANGED,
            Intent.ACTION_TIMEZONE_CHANGED,
            // AlarmManager.ACTION_SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED (API 31; minSdk is 24)
            "android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED"));

    @Override
    public void onReceive(Context context, Intent intent) {
        if (intent == null || !ACTIONS.contains(intent.getAction())) return;
        ReminderScheduler.scheduleAll(context);
    }
}
