package org.mymeds.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.os.Build;

import java.util.List;

/** Fires at a slot time: shows a generic reminder and schedules the same slot for tomorrow. */
public class ReminderReceiver extends BroadcastReceiver {
    static final String CHANNEL_ID = "med_reminders";
    static final int NOTIFICATION_ID = 4711;

    @Override
    public void onReceive(Context context, Intent intent) {
        int index = intent.getIntExtra(ReminderScheduler.EXTRA_INDEX, -1);
        List<String> times = ReminderScheduler.times(context);
        if (index < 0 || index >= times.size()) return;

        show(context, "en".equals(ReminderScheduler.lang(context)), times.get(index));
        ReminderScheduler.scheduleAfter(context, index, times.get(index),
                System.currentTimeMillis() + 60_000L);
    }

    static void show(Context context, boolean english, String time) {
        NotificationManager nm = context.getSystemService(NotificationManager.class);
        if (nm == null || !nm.areNotificationsEnabled()) return;

        Notification.Builder builder;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            nm.createNotificationChannel(new NotificationChannel(CHANNEL_ID,
                    english ? "Intake reminders" : "Einnahme-Erinnerungen",
                    NotificationManager.IMPORTANCE_HIGH));
            builder = new Notification.Builder(context, CHANNEL_ID);
        } else {
            builder = new Notification.Builder(context).setPriority(Notification.PRIORITY_HIGH);
        }

        Intent open = new Intent(context, LauncherActivity.class)
                .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        PendingIntent tap = PendingIntent.getActivity(context, 0, open,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);

        Notification n = builder
                .setSmallIcon(R.drawable.ic_notification_icon)
                .setContentTitle("MyMeds")
                .setContentText(text(english, time))
                .setCategory(Notification.CATEGORY_REMINDER)
                .setContentIntent(tap)
                .setAutoCancel(true)
                .build();
        nm.notify(NOTIFICATION_ID, n);
    }

    /** Same text as reminderBody() in src/modules/common/utils/reminderText.js. */
    static String text(boolean english, String time) {
        return english ? "Reminder " + time + ": Time for your medication."
                : "Erinnerung " + time + " Uhr: Zeit für deine Medikamente.";
    }
}
