// A slot is a number ("2", "0,5") or a fraction ("1/2"), optionally followed by a piece unit.
// Only units that count pieces: "ml" or "mg" say nothing about how many leave the stock.
const PIECE_UNIT = String.raw`(?:tabletten?|tabl\.?|tbl\.?|stück|stk\.?|kapseln?|kaps\.?|tablets?|capsules?|pills?)`;
const NUMBER = String.raw`(?:\d+(?:[.,]\d*)?|[.,]\d+)`;
const SLOT_PATTERN = new RegExp(`^(${NUMBER})(?:/(${NUMBER}))?(?:\\s*${PIECE_UNIT})?$`, 'i');

// NaN or Infinity for anything that is not a usable amount
const parseSingleDose = (val) => {
  const match = SLOT_PATTERN.exec(val.trim());
  if (!match) return NaN;
  const [, numerator, denominator = '1'] = match;
  return parseFloat(numerator.replace(',', '.')) / parseFloat(denominator.replace(',', '.'));
};

// Sum over the slots of "1", "1-0-1" or "1-0-0-1"; "-1" has an empty slot and is rejected
const sumDose = (doseStr) => {
  const slots = String(doseStr).split('-');
  return slots.length > 4 ? NaN : slots.reduce((sum, slot) => sum + parseSingleDose(slot), 0);
};

export const isValidDose = (doseStr) => !doseStr || Number.isFinite(sumDose(doseStr));

// Daily amount. An invalid dose counts as 0, so it never changes the stock.
export const parseDose = (doseStr) => (doseStr && isValidDose(doseStr) ? sumDose(doseStr) : 0);

const WEEKDAY_MAP = {
  mo: 1,
  mon: 1,
  montag: 1,
  monday: 1,
  1: 1,
  di: 2,
  tue: 2,
  dienstag: 2,
  tuesday: 2,
  2: 2,
  mi: 3,
  wed: 3,
  mittwoch: 3,
  wednesday: 3,
  3: 3,
  do: 4,
  thu: 4,
  donnerstag: 4,
  thursday: 4,
  4: 4,
  fr: 5,
  fri: 5,
  freitag: 5,
  friday: 5,
  5: 5,
  sa: 6,
  sat: 6,
  samstag: 6,
  saturday: 6,
  6: 6,
  so: 0,
  sun: 0,
  sonntag: 0,
  sunday: 0,
  0: 0,
  7: 0
};

export const normalizeWeekday = (day) => {
  if (typeof day === 'number') return day % 7;
  const str = String(day).toLowerCase().trim();
  return WEEKDAY_MAP[str] !== undefined ? WEEKDAY_MAP[str] : -1;
};

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const getIntervalDays = (schedule) => (schedule.intervalDays && schedule.intervalDays > 0 ? schedule.intervalDays : 1);

// Count days in (lastDate, todayDate] that match the predicate
const countMatchingDays = (lastDate, todayDate, matches) => {
  let count = 0;
  const cursor = new Date(lastDate);
  cursor.setDate(cursor.getDate() + 1);
  while (cursor <= todayDate) {
    if (matches(cursor)) count++;
    cursor.setDate(cursor.getDate() + 1);
  }
  return count;
};

/**
 * Units an item consumes on the days in (fromDate, toDate], following its schedule
 * (daily, weekly days, every X days). Times of day are ignored.
 */
export const consumptionBetween = (item, fromDate, toDate) => {
  const lastDate = new Date(fromDate);
  lastDate.setHours(0, 0, 0, 0);
  const todayDate = new Date(toDate);
  todayDate.setHours(0, 0, 0, 0);
  // Round, not ceil: midnight to midnight spans 23 or 25 hours across a DST switch
  const diffDays = Math.round(Math.abs(todayDate.getTime() - lastDate.getTime()) / MS_PER_DAY);

  const dose = parseDose(item.dose);
  if (!dose || dose <= 0) return 0;

  const schedule = item.schedule;
  if (!schedule || schedule.type === 'daily') {
    return dose * diffDays;
  }

  if (schedule.type === 'weekly') {
    if (!Array.isArray(schedule.days) || schedule.days.length === 0) {
      return 0;
    }
    const targetDays = new Set(schedule.days.map(normalizeWeekday));
    return dose * countMatchingDays(lastDate, todayDate, (day) => targetDays.has(day.getDay()));
  }

  if (schedule.type === 'interval') {
    const intervalDays = getIntervalDays(schedule);
    if (!schedule.startDate) {
      return dose * Math.floor(diffDays / intervalDays);
    }
    const start = new Date(schedule.startDate);
    start.setHours(0, 0, 0, 0);
    return (
      dose *
      countMatchingDays(lastDate, todayDate, (day) => {
        const diffFromStart = Math.round((day.getTime() - start.getTime()) / MS_PER_DAY);
        return diffFromStart >= 0 && diffFromStart % intervalDays === 0;
      })
    );
  }

  return dose * diffDays;
};

// Check if a day has passed and update counts
export const checkAndUpdateDailyDose = (savedItems, lastUpdateDate, currentDate = new Date()) => {
  const todayStr = currentDate.toDateString();
  const deductions = {}; // Map of item name -> amount deducted

  // Handle case where lastUpdateDate is missing (e.g., from older data)
  if (!lastUpdateDate) {
    return { updatedItems: savedItems, newDate: todayStr, updated: true, deductions: {} };
  }

  if (lastUpdateDate !== todayStr) {
    // Normalize dates to midnight to ignore time differences
    const lastDate = new Date(lastUpdateDate);
    lastDate.setHours(0, 0, 0, 0);

    const todayDate = new Date(currentDate);
    todayDate.setHours(0, 0, 0, 0);

    const diffTime = Math.abs(todayDate.getTime() - lastDate.getTime());
    const diffDays = Math.round(diffTime / MS_PER_DAY);

    if (diffDays >= 1) {
      const updatedItems = savedItems.map((item) => {
        const totalDeduction = consumptionBetween(item, lastDate, todayDate);

        if (totalDeduction > 0) {
          deductions[item.name] = totalDeduction;
        }

        let newCount = parseFloat(item.count) - totalDeduction;
        // Ensure count doesn't go below 0
        if (newCount < 0) newCount = 0;

        // Format to max 2 decimal places to avoid floating point errors
        return {
          ...item,
          count: Math.round(newCount * 100) / 100
        };
      });

      return { updatedItems, newDate: todayStr, updated: true, deductions };
    }
  }

  return { updatedItems: savedItems, newDate: lastUpdateDate, updated: false, deductions };
};

// Calculate days remaining for an item
export const calculateDaysRemaining = (item) => {
  const dose = parseDose(item.dose);
  if (!dose || dose <= 0) return null;
  if (!item.count || item.count <= 0) return 0;

  const schedule = item.schedule;
  if (schedule && schedule.type === 'weekly') {
    const daysCount = Array.isArray(schedule.days) && schedule.days.length > 0 ? schedule.days.length : 1;
    const dailyAverage = (dose * daysCount) / 7;
    return Math.floor(item.count / dailyAverage);
  }

  if (schedule && schedule.type === 'interval') {
    const intervalDays = getIntervalDays(schedule);
    const dailyAverage = dose / intervalDays;
    return Math.floor(item.count / dailyAverage);
  }

  return Math.floor(item.count / dose);
};

// Determine status color based on remaining days
export const getStatusColor = (daysRemaining, yellowLimit, redLimit) => {
  if (daysRemaining === null) return null;
  if (daysRemaining <= redLimit) return 'error';
  if (daysRemaining <= yellowLimit) return 'warning';
  return null;
};
