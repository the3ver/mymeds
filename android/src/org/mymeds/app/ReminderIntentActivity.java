package org.mymeds.app;

import android.app.Activity;
import android.app.AlarmManager;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.Settings;

import java.util.ArrayList;
import java.util.List;

/**
 * Invisible entry point for the web app: Settings > Daily Reminders navigates to
 * intent://reminders?times=08:00,20:00&lang=de#Intent;scheme=mymeds;package=org.mymeds.app;end
 * (empty times = reminders off). Stores the slots, schedules the alarms, asks once
 * for "Alarms & reminders" if exact alarms are not allowed, and returns to the TWA.
 */
public class ReminderIntentActivity extends Activity {
    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Uri data = getIntent().getData();
        if (data != null && "reminders".equals(data.getHost())) {
            List<String> times = new ArrayList<>();
            String raw = data.getQueryParameter("times");
            if (raw != null) {
                for (String t : raw.split(",")) {
                    if (ReminderScheduler.parse(t) != null) times.add(t.trim());
                }
            }
            String lang = "en".equals(data.getQueryParameter("lang")) ? "en" : "de";
            ReminderScheduler.save(this, times, lang);

            if (!times.isEmpty() && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S
                    && !getSystemService(AlarmManager.class).canScheduleExactAlarms()) {
                startActivity(new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM,
                        Uri.parse("package:" + getPackageName())));
            }
        }
        finish();
    }
}
