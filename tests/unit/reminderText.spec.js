import { describe, it, expect } from 'vitest';
import { reminderBody } from '../../src/modules/common/utils/reminderText';

describe('reminderBody', () => {
  it('is German for de and English otherwise', () => {
    expect(reminderBody('de')).toBe('Erinnerung: Zeit für deine Medikamente.');
    expect(reminderBody('en')).toBe('Reminder: Time for your medication.');
  });
});
