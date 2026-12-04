/**
 * Body text of the intake reminder notification. Plain module so the service worker can import it.
 * The native Android alarm builds the same text in ReminderReceiver.text().
 * @param {string} locale
 */
export function reminderBody(locale) {
  return locale === 'de' ? 'Erinnerung: Zeit für deine Medikamente.' : 'Reminder: Time for your medication.';
}
