import { describe, it, expect } from 'vitest';
import { patchManifest } from '../../scripts/patch-twa.mjs';

const GENERATED = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="org.mymeds.app">
    <application android:label="MyMeds">
    </application>
</manifest>`;

describe('patch-twa patchManifest', () => {
  it('adds the notification permission inside <manifest>', () => {
    const xml = patchManifest(GENERATED);
    expect(xml).toMatch(
      /package="org.mymeds.app">\n {4}<uses-permission android:name="android.permission.POST_NOTIFICATIONS"\/>/
    );
  });

  it('adds exact-alarm and boot permissions for native reminders', () => {
    const xml = patchManifest(GENERATED);
    expect(xml).toContain('<uses-permission android:name="android.permission.SCHEDULE_EXACT_ALARM"/>');
    expect(xml).toContain('<uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED"/>');
  });

  it('registers the reminder components inside <application>', () => {
    const xml = patchManifest(GENERATED);
    const app = xml.slice(xml.indexOf('<application'), xml.indexOf('</application>'));
    expect(app).toContain('android:name="org.mymeds.app.ReminderIntentActivity"');
    expect(app).toMatch(/<data android:scheme="mymeds" android:host="reminders"\/>/);
    expect(app).toContain('<receiver android:name="org.mymeds.app.ReminderReceiver" android:exported="false"/>');
    expect(app).toContain('android.intent.action.BOOT_COMPLETED');
    expect(app).toContain('android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED');
  });

  it('fails loudly when the generated manifest has no </application>', () => {
    expect(() => patchManifest('<manifest package="x"></manifest>')).toThrow(/application/);
  });

  it('is idempotent', () => {
    const once = patchManifest(GENERATED);
    expect(patchManifest(once)).toBe(once);
  });
});
