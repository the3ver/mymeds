package org.mymeds.app;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.text.TextUtils;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;

/**
 * Native intake reminders. The web app hands over only times ("HH:mm") and a
 * language; no medication data reaches this side. Alarms fire exactly when the
 * user granted "Alarms & reminders" (SCHEDULE_EXACT_ALARM), otherwise inexact
 * but still Doze-tolerant via setAndAllowWhileIdle.
 */
public final class ReminderScheduler {
    static final String PREFS = "mymeds_reminders";
    static final String KEY_TIMES = "times"; // comma-separated HH:mm
    static final String KEY_LANG = "lang";
    static final String KEY_COUNT = "scheduled_count";
    static final String EXTRA_INDEX = "slot_index";

    private ReminderScheduler() {}

    /** Stores the slots and (re)schedules all alarms. Empty list = reminders off. */
    public static void save(Context context, List<String> times, String lang) {
        prefs(context).edit()
                .putString(KEY_TIMES, TextUtils.join(",", times))
                .putString(KEY_LANG, lang == null ? "de" : lang)
                .apply();
        scheduleAll(context);
    }

    public static List<String> times(Context context) {
        String raw = prefs(context).getString(KEY_TIMES, "");
        List<String> out = new ArrayList<>();
        for (String t : raw.split(",")) {
            if (parse(t) != null) out.add(t.trim());
        }
        return out;
    }

    public static String lang(Context context) {
        return prefs(context).getString(KEY_LANG, "de");
    }

    /** Cancels everything previously scheduled, then schedules the next occurrence of each slot. */
    public static void scheduleAll(Context context) {
        AlarmManager am = context.getSystemService(AlarmManager.class);
        if (am == null) return;
        SharedPreferences prefs = prefs(context);
        int previous = prefs.getInt(KEY_COUNT, 0);
        for (int i = 0; i < previous; i++) {
            am.cancel(pendingIntent(context, i));
        }
        List<String> times = times(context);
        for (int i = 0; i < times.size(); i++) {
            schedule(context, i, times.get(i));
        }
        prefs.edit().putInt(KEY_COUNT, times.size()).apply();
    }

    /** Schedules slot {@code index} for its next occurrence after now. */
    static void schedule(Context context, int index, String time) {
        scheduleAfter(context, index, time, System.currentTimeMillis());
    }

    /**
     * Schedules slot {@code index} for its next occurrence after {@code after}. The receiver
     * passes now + 1 minute, so an alarm delivered a few ms early or the repeated 02:30 at
     * the end of daylight saving time cannot ring the same slot twice.
     */
    static void scheduleAfter(Context context, int index, String time, long after) {
        int[] hm = parse(time);
        if (hm == null) return;
        long at = nextTrigger(after, hm[0], hm[1]);
        AlarmManager am = context.getSystemService(AlarmManager.class);
        if (am == null) return;
        PendingIntent pi = pendingIntent(context, index);
        if (canScheduleExact(am)) {
            am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } else {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    static boolean canScheduleExact(AlarmManager am) {
        return Build.VERSION.SDK_INT < Build.VERSION_CODES.S || am.canScheduleExactAlarms();
    }

    /** Next wall-clock occurrence of hh:mm strictly after {@code now}, in the device time zone. */
    static long nextTrigger(long now, int hour, int minute) {
        Calendar c = Calendar.getInstance();
        c.setTimeInMillis(now);
        c.set(Calendar.HOUR_OF_DAY, hour);
        c.set(Calendar.MINUTE, minute);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        if (c.getTimeInMillis() <= now) {
            c.add(Calendar.DAY_OF_YEAR, 1);
        }
        return c.getTimeInMillis();
    }

    static int[] parse(String time) {
        if (time == null) return null;
        String[] parts = time.trim().split(":");
        if (parts.length != 2) return null;
        try {
            int h = Integer.parseInt(parts[0]);
            int m = Integer.parseInt(parts[1]);
            if (h < 0 || h > 23 || m < 0 || m > 59) return null;
            return new int[] {h, m};
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private static PendingIntent pendingIntent(Context context, int index) {
        Intent intent = new Intent(context, ReminderReceiver.class).putExtra(EXTRA_INDEX, index);
        return PendingIntent.getBroadcast(context, index, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static SharedPreferences prefs(Context context) {
        return context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
    }
}
