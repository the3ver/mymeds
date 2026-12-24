import {
  checkAndUpdateDailyDose,
  parseDose,
  isValidDose,
  calculateDaysRemaining,
  getStatusColor,
  consumptionBetween
} from '../../src/modules/meds/utils/medUtils';

describe('consumptionBetween', () => {
  const from = new Date(2026, 0, 5); // Monday
  const to = new Date(2026, 0, 19); // Monday, 14 days later

  it('multiplies the daily dose by the days in (from, to]', () => {
    expect(consumptionBetween({ dose: '1-0-1' }, from, to)).toBe(28);
  });

  it('counts only the scheduled weekdays', () => {
    const item = { dose: '1', schedule: { type: 'weekly', days: [1, 3, 5] } };
    // Wed, Fri, Mon, Wed, Fri, Mon after Jan 5
    expect(consumptionBetween(item, from, to)).toBe(6);
  });

  it('counts every X days from the start date', () => {
    const item = { dose: '2', schedule: { type: 'interval', intervalDays: 7, startDate: '2026-01-05' } };
    expect(consumptionBetween(item, from, to)).toBe(4);
  });

  it('ignores the time of day', () => {
    expect(consumptionBetween({ dose: '1' }, new Date(2026, 0, 5, 23, 0), new Date(2026, 0, 6, 1, 0))).toBe(1);
  });

  it('counts the 25-hour day at the end of daylight saving time as one day', () => {
    // Europe/Berlin (vitest.config.js): clocks go back on 2026-10-25
    expect(consumptionBetween({ dose: '1' }, new Date(2026, 9, 25), new Date(2026, 9, 26))).toBe(1);
  });

  it('returns 0 without a dose', () => {
    expect(consumptionBetween({ dose: '0-0-0' }, from, to)).toBe(0);
  });
});

describe('checkAndUpdateDailyDose', () => {
  it('deducts one day across the end of daylight saving time, not two', () => {
    const items = [{ name: 'A', count: 10, dose: '1' }];
    const result = checkAndUpdateDailyDose(items, new Date(2026, 9, 25).toDateString(), new Date(2026, 9, 26, 8));
    expect(result.updatedItems[0].count).toBe(9);
  });

  const today = new Date('2023-10-27T10:00:00.000Z');
  const yesterday = new Date('2023-10-26T10:00:00.000Z');
  const twoDaysAgo = new Date('2023-10-25T10:00:00.000Z');

  const mockMeds = [
    { name: 'Aspirin', count: 10, dose: '1' },
    { name: 'Ibuprofen', count: 20, dose: '2-0-2' }, // Total dose: 4
    { name: 'Vitamin C', count: 5, dose: '0' },
    { name: 'Paracetamol', count: 1, dose: '1' }
  ];

  it('should not update items if last update was today', () => {
    const { updated, updatedItems, newDate, deductions } = checkAndUpdateDailyDose(
      mockMeds,
      today.toDateString(),
      today
    );

    expect(updated).toBe(false);
    expect(updatedItems).toEqual(mockMeds);
    expect(newDate).toBe(today.toDateString());
    expect(deductions).toEqual({});
  });

  it('should update items and calculate deductions for one day difference', () => {
    const { updated, updatedItems, newDate, deductions } = checkAndUpdateDailyDose(
      mockMeds,
      yesterday.toDateString(),
      today
    );

    expect(updated).toBe(true);
    expect(newDate).toBe(today.toDateString());

    // Check deductions
    expect(deductions).toEqual({
      Aspirin: 1,
      Ibuprofen: 4,
      Paracetamol: 1
    });

    // Check updated counts
    expect(updatedItems.find((m) => m.name === 'Aspirin').count).toBe(9); // 10 - 1
    expect(updatedItems.find((m) => m.name === 'Ibuprofen').count).toBe(16); // 20 - 4
    expect(updatedItems.find((m) => m.name === 'Vitamin C').count).toBe(5); // No change
    expect(updatedItems.find((m) => m.name === 'Paracetamol').count).toBe(0); // 1 - 1
  });

  it('should update items and calculate deductions for multiple days', () => {
    const { updated, updatedItems, newDate, deductions } = checkAndUpdateDailyDose(
      mockMeds,
      twoDaysAgo.toDateString(),
      today
    );

    const diffDays = 2;
    expect(updated).toBe(true);
    expect(newDate).toBe(today.toDateString());

    // Check deductions
    expect(deductions).toEqual({
      Aspirin: 1 * diffDays,
      Ibuprofen: 4 * diffDays,
      Paracetamol: 1 * diffDays
    });

    // Check updated counts
    expect(updatedItems.find((m) => m.name === 'Aspirin').count).toBe(10 - 1 * diffDays);
    expect(updatedItems.find((m) => m.name === 'Ibuprofen').count).toBe(20 - 4 * diffDays);
    expect(updatedItems.find((m) => m.name === 'Vitamin C').count).toBe(5);
  });

  it('should not let count go below zero', () => {
    const lowStockMeds = [{ name: 'Aspirin', count: 1, dose: '2' }];
    const { updatedItems, deductions } = checkAndUpdateDailyDose(lowStockMeds, yesterday.toDateString(), today);

    expect(deductions['Aspirin']).toBe(2);
    expect(updatedItems.find((m) => m.name === 'Aspirin').count).toBe(0);
  });

  it('should handle empty items array', () => {
    const { updated, updatedItems, deductions } = checkAndUpdateDailyDose([], yesterday.toDateString(), today);

    expect(updated).toBe(true);
    expect(updatedItems).toEqual([]);
    expect(deductions).toEqual({});
  });

  it('should handle floating point doses and counts correctly', () => {
    const floatMeds = [{ name: 'TestMed', count: 5.5, dose: '0.5-0-0.5' }]; // dose = 1
    const { updatedItems, deductions } = checkAndUpdateDailyDose(floatMeds, yesterday.toDateString(), today);

    expect(deductions['TestMed']).toBe(1);
    expect(updatedItems.find((m) => m.name === 'TestMed').count).toBe(4.5);
  });

  it('should calculate deductions according to weekly schedule', () => {
    // Monday 2023-10-23
    const monday = new Date('2023-10-23T10:00:00.000Z');
    // Tuesday 2023-10-24 (1 day later)
    const tuesday = new Date('2023-10-24T10:00:00.000Z');
    // Following Monday 2023-10-30 (7 days later)
    const nextMonday = new Date('2023-10-30T10:00:00.000Z');

    const weeklyMeds = [
      { name: 'MondayInjection', count: 4, dose: '1', schedule: { type: 'weekly', days: ['mo'] } },
      { name: 'TuesdayPill', count: 10, dose: '1', schedule: { type: 'weekly', days: ['di'] } }
    ];

    // From Monday to Tuesday: TuesdayPill should deduct 1, MondayInjection 0
    const res1 = checkAndUpdateDailyDose(weeklyMeds, monday.toDateString(), tuesday);
    expect(res1.deductions['MondayInjection']).toBeUndefined();
    expect(res1.deductions['TuesdayPill']).toBe(1);
    expect(res1.updatedItems.find((m) => m.name === 'MondayInjection').count).toBe(4);
    expect(res1.updatedItems.find((m) => m.name === 'TuesdayPill').count).toBe(9);

    // From Monday to next Monday (7 days later): both should deduct 1 each
    const res2 = checkAndUpdateDailyDose(weeklyMeds, monday.toDateString(), nextMonday);
    expect(res2.deductions['MondayInjection']).toBe(1);
    expect(res2.deductions['TuesdayPill']).toBe(1);
  });

  it('should calculate deductions according to interval schedule', () => {
    // 2 days difference with interval = 2 days -> deduct 1
    const meds = [{ name: 'AltDayMed', count: 10, dose: '1', schedule: { type: 'interval', intervalDays: 2 } }];

    // 1 day passed: 0 deducted
    const res1 = checkAndUpdateDailyDose(meds, yesterday.toDateString(), today); // 1 day diff
    expect(res1.deductions['AltDayMed']).toBeUndefined();
    expect(res1.updatedItems[0].count).toBe(10);

    // 2 days passed: 1 deducted
    const res2 = checkAndUpdateDailyDose(meds, twoDaysAgo.toDateString(), today); // 2 days diff
    expect(res2.deductions['AltDayMed']).toBe(1);
    expect(res2.updatedItems[0].count).toBe(9);
  });

  it('should count interval occurrences relative to startDate', () => {
    const now = new Date(2026, 2, 10, 12, 0, 0);
    const meds = [
      {
        name: 'Every3',
        count: 10,
        dose: '2',
        schedule: { type: 'interval', intervalDays: 3, startDate: '2026-03-01' }
      },
      {
        name: 'FutureStart',
        count: 10,
        dose: '1',
        schedule: { type: 'interval', intervalDays: 2, startDate: '2026-03-09' }
      }
    ];

    // Days 03-04 .. 03-10: occurrences on 03-04, 03-07, 03-10 -> 3 * 2
    const res = checkAndUpdateDailyDose(meds, new Date(2026, 2, 3).toDateString(), now);
    expect(res.deductions['Every3']).toBe(6);
    // Start 03-09: only 03-09 is in range (03-11 is not)
    expect(res.deductions['FutureStart']).toBe(1);
    expect(res.updatedItems[1].count).toBe(9);
  });

  it('should handle missing lastUpdateDate by setting it to today and not deducting', () => {
    const { updated, updatedItems, newDate, deductions } = checkAndUpdateDailyDose(
      mockMeds,
      undefined, // Simulate missing date
      today
    );

    // It should mark as "updated" because the date is being fixed
    expect(updated).toBe(true);
    // The items themselves should not be changed
    expect(updatedItems).toEqual(mockMeds);
    // The new date should be set to today
    expect(newDate).toBe(today.toDateString());
    // No deductions should be calculated
    expect(deductions).toEqual({});
  });
});

describe('parseDose', () => {
  it('should return 0 for empty or invalid dose strings', () => {
    expect(parseDose('')).toBe(0);
    expect(parseDose(null)).toBe(0);
    expect(parseDose(undefined)).toBe(0);
    expect(parseDose('invalid')).toBe(0);
  });

  it('should parse single integer doses', () => {
    expect(parseDose('1')).toBe(1);
    expect(parseDose('3')).toBe(3);
    expect(parseDose('0')).toBe(0);
  });

  it('should parse decimals with dots and commas', () => {
    expect(parseDose('0.5')).toBe(0.5);
    expect(parseDose('1.5')).toBe(1.5);
    expect(parseDose('0,5')).toBe(0.5);
    expect(parseDose('2,25')).toBe(2.25);
  });

  it('should parse fraction values', () => {
    expect(parseDose('1/2')).toBe(0.5);
    expect(parseDose('3/4')).toBe(0.75);
    expect(parseDose('1/4')).toBe(0.25);
  });

  it('should sum multi-part dose schedules separated by dashes', () => {
    expect(parseDose('1-0-1')).toBe(2);
    expect(parseDose('1-1-1-1')).toBe(4);
    expect(parseDose('0.5-0-0.5')).toBe(1);
    expect(parseDose('1/2-0-1/2')).toBe(1);
    expect(parseDose(' 1 - 0 - 1 ')).toBe(2);
  });
});

describe('calculateDaysRemaining', () => {
  it('should calculate whole days remaining accurately', () => {
    expect(calculateDaysRemaining({ count: 20, dose: '2' })).toBe(10);
    expect(calculateDaysRemaining({ count: 25, dose: '1-0-1' })).toBe(12); // 25 / 2 = 12.5 -> 12
    expect(calculateDaysRemaining({ count: 5, dose: '1/2' })).toBe(10); // 5 / 0.5 = 10
  });

  it('should return null when dose is 0 or invalid', () => {
    expect(calculateDaysRemaining({ count: 20, dose: '0' })).toBeNull();
    expect(calculateDaysRemaining({ count: 20, dose: '' })).toBeNull();
    expect(calculateDaysRemaining({ count: 20, dose: null })).toBeNull();
  });

  it('should return 0 when count is 0 with valid dose', () => {
    expect(calculateDaysRemaining({ count: 0, dose: '1' })).toBe(0);
  });

  it('should calculate days remaining for weekly schedule', () => {
    // 1 injection per week, 4 remaining -> 28 days
    expect(
      calculateDaysRemaining({
        count: 4,
        dose: '1',
        schedule: { type: 'weekly', days: ['mo'] }
      })
    ).toBe(28);

    // 1 tablet twice a week (Mo, Fr), 4 remaining -> 14 days
    expect(
      calculateDaysRemaining({
        count: 4,
        dose: '1',
        schedule: { type: 'weekly', days: ['mo', 'fr'] }
      })
    ).toBe(14);
  });

  it('should calculate days remaining for interval schedule', () => {
    // 1 tablet every 2 days, 10 remaining -> 20 days
    expect(
      calculateDaysRemaining({
        count: 10,
        dose: '1',
        schedule: { type: 'interval', intervalDays: 2 }
      })
    ).toBe(20);

    // 2 tablets every 3 days, 10 remaining -> floor(10 * 3 / 2) = 15 days
    expect(
      calculateDaysRemaining({
        count: 10,
        dose: '2',
        schedule: { type: 'interval', intervalDays: 3 }
      })
    ).toBe(15);
  });
});

describe('getStatusColor', () => {
  const yellowLimit = 21;
  const redLimit = 7;

  it('should return null when daysRemaining is null', () => {
    expect(getStatusColor(null, yellowLimit, redLimit)).toBeNull();
  });

  it('should return error when daysRemaining is less than or equal to redLimit', () => {
    expect(getStatusColor(0, yellowLimit, redLimit)).toBe('error');
    expect(getStatusColor(5, yellowLimit, redLimit)).toBe('error');
    expect(getStatusColor(7, yellowLimit, redLimit)).toBe('error');
  });

  it('should return warning when daysRemaining is between redLimit and yellowLimit', () => {
    expect(getStatusColor(8, yellowLimit, redLimit)).toBe('warning');
    expect(getStatusColor(14, yellowLimit, redLimit)).toBe('warning');
    expect(getStatusColor(21, yellowLimit, redLimit)).toBe('warning');
  });

  it('should return null when daysRemaining is greater than yellowLimit', () => {
    expect(getStatusColor(22, yellowLimit, redLimit)).toBeNull();
    expect(getStatusColor(60, yellowLimit, redLimit)).toBeNull();
  });
});

describe('invalid doses', () => {
  const invalid = ['1/0', '1/', '/2', '1/0-0-0', '1/-0-0', '0/0', '1/2/3', 'abc', '1-abc-1', '1x wöchentlich', '1 1/2'];

  it.each(invalid)('rejects %j and leaves the stock alone', (dose) => {
    expect(isValidDose(dose)).toBe(false);
    expect(parseDose(dose)).toBe(0);
    expect(calculateDaysRemaining({ count: 20, dose })).toBeNull();
    const result = checkAndUpdateDailyDose(
      [{ name: 'A', count: 20, dose }],
      new Date(2026, 0, 1).toDateString(),
      new Date(2026, 0, 4)
    );
    expect(result.updatedItems[0].count).toBe(20);
    expect(result.deductions).toEqual({});
  });

  it.each(['', '0', '1', '1/2', '3/4', '0,5', '.5', '1.', '1-0-1', ' 1/2 - 0 - 1/2 ', '1-0-1-1/2'])(
    'accepts %j',
    (dose) => {
      expect(isValidDose(dose)).toBe(true);
    }
  );
});

describe('doses with a piece unit', () => {
  it.each([
    ['1 Tablette', 1],
    ['2 Tabletten', 2],
    ['1tabl.', 1],
    ['1 Tbl.', 1],
    ['1 STÜCK', 1],
    ['3 Stk.', 3],
    ['1 Kapsel', 1],
    ['2 Kapseln', 2],
    ['1 Kaps.', 1],
    ['1 tablet', 1],
    ['2 tablets', 2],
    ['1 capsule', 1],
    ['2 capsules', 2],
    ['1 pill', 1],
    ['2 Pills', 2],
    ['1/2 Tablette', 0.5],
    ['0,5 Tabl.', 0.5],
    ['1-0-1 Tabletten', 2],
    ['1 Tbl.-0-1/2 Tbl.', 1.5]
  ])('counts %j as %d', (dose, expected) => {
    expect(isValidDose(dose)).toBe(true);
    expect(parseDose(dose)).toBe(expected);
  });

  it.each([
    '1x',
    '1x wöchentlich',
    'bei Bedarf',
    '5 ml',
    '500 mg',
    'Tablette',
    '1 Tablette morgens',
    '1/0 Tabletten',
    '1/ Tablette'
  ])('still rejects %j', (dose) => {
    expect(isValidDose(dose)).toBe(false);
  });

  it('keeps deducting a stored "1 Tablette"', () => {
    const result = checkAndUpdateDailyDose(
      [{ name: 'A', count: 20, dose: '1 Tablette' }],
      new Date(2026, 0, 1).toDateString(),
      new Date(2026, 0, 4)
    );
    expect(result.updatedItems[0].count).toBe(17);
  });

  it.each(['-1', '-', '1--1', '1-0-1-', '1-0-1-0-1', ' '])('rejects the slot layout %j', (dose) => {
    expect(isValidDose(dose)).toBe(false);
    expect(parseDose(dose)).toBe(0);
  });
});
