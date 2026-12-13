import {
  isLeapYear,
  monthDaysFor,
  addDays,
  todayInWarsaw,
  formatDay,
  formatMonthDay,
  findNextDate,
  monthName,
} from './dates';

describe('todayInWarsaw', () => {
  it('returns the next day while it is still "yesterday" in UTC', () => {
    expect(todayInWarsaw(new Date('2026-12-12T23:30:00Z'))).toBe('2026-12-13'); // CET, +1
    expect(todayInWarsaw(new Date('2026-07-12T22:30:00Z'))).toBe('2026-07-13'); // CEST, +2
  });

  it('changes the day exactly at midnight in Warsaw', () => {
    expect(todayInWarsaw(new Date('2026-12-12T22:59:59.999Z'))).toBe('2026-12-12');
    expect(todayInWarsaw(new Date('2026-12-12T23:00:00Z'))).toBe('2026-12-13');
    expect(todayInWarsaw(new Date('2026-07-12T21:59:59.999Z'))).toBe('2026-07-12');
    expect(todayInWarsaw(new Date('2026-07-12T22:00:00Z'))).toBe('2026-07-13');
  });

  it('handles the turn of the year', () => {
    expect(todayInWarsaw(new Date('2026-12-31T22:59:00Z'))).toBe('2026-12-31');
    expect(todayInWarsaw(new Date('2026-12-31T23:30:00Z'))).toBe('2027-01-01');
  });

  it('handles the end of February in leap and non-leap years', () => {
    expect(todayInWarsaw(new Date('2028-02-28T23:30:00Z'))).toBe('2028-02-29');
    expect(todayInWarsaw(new Date('2027-02-28T23:30:00Z'))).toBe('2027-03-01');
  });
});

describe('addDays', () => {
  it('crosses the end of the year, February and daylight saving changes', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
    expect(addDays('2026-03-28', 2)).toBe('2026-03-30');
  });
});

describe('monthDaysFor', () => {
  it('adds February 29 name days to February 28 only in non-leap years', () => {
    expect(monthDaysFor('2027-02-28')).toEqual(['02-28', '02-29']);
    expect(monthDaysFor('2028-02-28')).toEqual(['02-28']);
    expect(monthDaysFor('2028-02-29')).toEqual(['02-29']);
    expect(monthDaysFor('2026-12-13')).toEqual(['12-13']);
  });
});

describe('findNextDate', () => {
  it('counts a name day celebrated today as 0 days', () => {
    expect(findNextDate(['12-13'], '2026-12-13')).toEqual({ date: '2026-12-13', days: 0 });
  });

  it('picks the nearest of several dates', () => {
    expect(findNextDate(['03-04', '06-25', '12-13'], '2026-06-01')).toEqual({
      date: '2026-06-25',
      days: 24,
    });
  });

  it('moves on to the next year', () => {
    expect(findNextDate(['01-01'], '2026-12-31')).toEqual({ date: '2027-01-01', days: 1 });
    expect(findNextDate(['12-12'], '2026-12-13')).toEqual({ date: '2027-12-12', days: 364 });
  });

  it('moves February 29 to February 28 in non-leap years', () => {
    expect(findNextDate(['02-29'], '2027-02-27')).toEqual({ date: '2027-02-28', days: 1 });
    expect(findNextDate(['02-29'], '2028-02-28')).toEqual({ date: '2028-02-29', days: 1 });
    expect(findNextDate(['02-29'], '2027-03-01')).toEqual({ date: '2028-02-29', days: 365 });
  });

  it('returns null for an empty list', () => {
    expect(findNextDate([], '2026-12-13')).toBeNull();
  });
});

describe('Polish formatting', () => {
  it('inflects month names and includes the weekday', () => {
    expect(formatDay('2026-12-13')).toBe('niedziela, 13 grudnia');
    expect(formatMonthDay('02-29')).toBe('29 lutego');
    expect(monthName('03')).toBe('marzec');
  });
});

describe('isLeapYear', () => {
  it('handles years divisible by 100 and 400', () => {
    expect([2024, 2026, 2000, 2100].map(isLeapYear)).toEqual([true, false, true, false]);
  });
});
