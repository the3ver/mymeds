/**
 * Body text of the intake reminder notification. Plain module so the service worker can import it.
 * The native Android alarm builds the same text in ReminderReceiver.text().
 * @param {string} locale
 * @param {string[]} times due slot times (HH:mm)
 */
export function reminderBody(locale, times) {
  const time = times.join(', ');
  return locale === 'de'
    ? `Erinnerung ${time} Uhr: Zeit für deine Medikamente.`
    : `Reminder ${time}: Time for your medication.`;
}
