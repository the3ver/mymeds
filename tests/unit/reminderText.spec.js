import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { reminderBody } from '../../src/modules/common/utils/reminderText';

describe('reminderBody', () => {
  it('names the reminder time, German for de and English otherwise', () => {
    expect(reminderBody('de', ['08:00'])).toBe('Erinnerung 08:00 Uhr: Zeit für deine Medikamente.');
    expect(reminderBody('en', ['08:00'])).toBe('Reminder 08:00: Time for your medication.');
  });

  it('lists every due time when several are due at once', () => {
    expect(reminderBody('de', ['08:00', '10:00'])).toBe('Erinnerung 08:00, 10:00 Uhr: Zeit für deine Medikamente.');
  });

  it('matches the text of the native Android alarm', () => {
    const java = readFileSync(join(__dirname, '../../android/src/org/mymeds/app/ReminderReceiver.java'), 'utf8');
    expect(java).toContain('show(context, "en".equals(ReminderScheduler.lang(context)), times.get(index));');
    expect(java).toContain('"Reminder " + time + ": Time for your medication."');
    expect(java).toContain('"Erinnerung " + time + " Uhr: Zeit für deine Medikamente."');
  });
});
