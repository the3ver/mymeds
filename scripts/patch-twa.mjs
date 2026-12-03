// Applies MyMeds' native additions to the Android project that `bubblewrap update`
// generates (CI: .github/workflows/build-twa.yml, run from the repo root after it).
// - android/src/**: Java sources copied over the generated ones (same package path)
// - AndroidManifest.xml: permissions and components the generated manifest lacks
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

export const PERMISSIONS = [
  'android.permission.POST_NOTIFICATIONS',
  // Exact intake reminders (user grants "Alarms & reminders"; denied by default since Android 14)
  'android.permission.SCHEDULE_EXACT_ALARM',
  // Alarms are cleared on reboot; ReminderRescheduleReceiver restores them
  'android.permission.RECEIVE_BOOT_COMPLETED'
];

// Native reminders, see android/src/org/mymeds/app/Reminder*.java
export const COMPONENTS = `
        <activity
            android:name="org.mymeds.app.ReminderIntentActivity"
            android:exported="true"
            android:excludeFromRecents="true"
            android:noHistory="true"
            android:theme="@android:style/Theme.Translucent.NoTitleBar">
            <intent-filter>
                <action android:name="android.intent.action.VIEW"/>
                <category android:name="android.intent.category.DEFAULT"/>
                <category android:name="android.intent.category.BROWSABLE"/>
                <data android:scheme="mymeds" android:host="reminders"/>
            </intent-filter>
        </activity>
        <receiver android:name="org.mymeds.app.ReminderReceiver" android:exported="false"/>
        <receiver android:name="org.mymeds.app.ReminderRescheduleReceiver" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.BOOT_COMPLETED"/>
                <action android:name="android.intent.action.MY_PACKAGE_REPLACED"/>
                <action android:name="android.intent.action.TIME_SET"/>
                <action android:name="android.intent.action.TIMEZONE_CHANGED"/>
                <action android:name="android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED"/>
            </intent-filter>
        </receiver>
`;

/**
 * Adds missing <uses-permission> entries right after the <manifest> tag and the
 * reminder components before </application>. Idempotent.
 * @param {string} xml
 * @returns {string}
 */
export function patchManifest(xml) {
  const missing = PERMISSIONS.filter((p) => !xml.includes(`"${p}"`));
  if (missing.length > 0) {
    const lines = missing.map((p) => `\n    <uses-permission android:name="${p}"/>`).join('');
    xml = xml.replace(/(<manifest[^>]*>)/, `$1${lines}`);
  }
  if (!xml.includes('org.mymeds.app.ReminderIntentActivity')) {
    if (!xml.includes('</application>')) throw new Error('patch-twa: no </application> in AndroidManifest.xml');
    xml = xml.replace('</application>', `${COMPONENTS}    </application>`);
  }
  return xml;
}

function copyTree(from, to) {
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    const dest = path.join(to, entry.name);
    if (entry.isDirectory()) {
      fs.mkdirSync(dest, { recursive: true });
      copyTree(src, dest);
    } else {
      fs.copyFileSync(src, dest);
      console.log(`patch-twa: ${path.relative(ROOT, dest)}`);
    }
  }
}

export function patchProject(projectDir = ROOT) {
  const manifestPath = path.join(projectDir, 'app/src/main/AndroidManifest.xml');
  const xml = fs.readFileSync(manifestPath, 'utf8');
  fs.writeFileSync(manifestPath, patchManifest(xml), 'utf8');
  copyTree(path.join(ROOT, 'android/src'), path.join(projectDir, 'app/src/main/java'));
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  patchProject();
}
