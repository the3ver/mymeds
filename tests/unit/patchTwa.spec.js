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

  it('is idempotent', () => {
    const once = patchManifest(GENERATED);
    expect(patchManifest(once)).toBe(once);
  });
});
