/**
 * Pure calendar functions. A day is a `YYYY-MM-DD` string, a month day is `MM-DD`.
 * The arithmetic runs in UTC, so daylight saving changes do not affect day counts.
 */

const DAY_MS = 86_400_000;

/** In non-leap years, February 29 is celebrated on February 28. */
const LEAP_DAY = '02-29';
const LEAP_DAY_SUBSTITUTE = '02-28';

const warsawFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Europe/Warsaw',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

const fullFormat = new Intl.DateTimeFormat('pl', {
  timeZone: 'UTC',
  weekday: 'long',
  day: 'numeric',
  month: 'long',
});
const monthDayFormat = new Intl.DateTimeFormat('pl', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'long',
});
const monthFormat = new Intl.DateTimeFormat('pl', { timeZone: 'UTC', month: 'long' });
const weekdayFormat = new Intl.DateTimeFormat('pl', { timeZone: 'UTC', weekday: 'long' });

/** The current day in Warsaw, regardless of the server and browser time zones. */
export function todayInWarsaw(now: Date = new Date()): string {
  const parts = Object.fromEntries(
    warsawFormat.formatToParts(now).map(({ type, value }) => [type, value]),
  );
  return `${parts['year']}-${parts['month']}-${parts['day']}`;
}

export function addDays(day: string, count: number): string {
  return toIso(toUtc(day) + count * DAY_MS);
}

export function daysBetween(from: string, to: string): number {
  return Math.round((toUtc(to) - toUtc(from)) / DAY_MS);
}

export function isLeapYear(year: number): boolean {
  return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
}

/** Calendar entries (`MM-DD`) celebrated on the given day: usually one, sometimes two on 02-28. */
export function monthDaysFor(day: string): string[] {
  const monthDay = day.slice(5);
  const year = Number(day.slice(0, 4));
  return monthDay === LEAP_DAY_SUBSTITUTE && !isLeapYear(year)
    ? [LEAP_DAY_SUBSTITUTE, LEAP_DAY]
    : [monthDay];
}

export interface NextDate {
  /** `YYYY-MM-DD` */
  date: string;
  days: number;
}

/** The nearest occurrence of any of the `MM-DD` dates, counting from `today` inclusive. */
export function findNextDate(monthDays: readonly string[], today: string): NextDate | null {
  const year = Number(today.slice(0, 4));
  const candidates = monthDays
    .flatMap((monthDay) => [inYear(monthDay, year), inYear(monthDay, year + 1)])
    .filter((date) => date >= today)
    .sort();
  const date = candidates.at(0);
  return date ? { date, days: daysBetween(today, date) } : null;
}

/** "niedziela, 13 grudnia" */
export function formatDay(day: string): string {
  return fullFormat.format(toUtc(day));
}

/** "niedziela" */
export function weekdayName(day: string): string {
  return weekdayFormat.format(toUtc(day));
}

/** `03-14` → "14 marca" */
export function formatMonthDay(monthDay: string): string {
  return monthDayFormat.format(toUtc(`2024-${monthDay}`));
}

/** `03` → "marzec" */
export function monthName(month: string): string {
  return monthFormat.format(toUtc(`2024-${month}-01`));
}

function inYear(monthDay: string, year: number): string {
  const actual = monthDay === LEAP_DAY && !isLeapYear(year) ? LEAP_DAY_SUBSTITUTE : monthDay;
  return `${year}-${actual}`;
}

function toUtc(day: string): number {
  return Date.parse(`${day}T00:00:00Z`);
}

function toIso(timestamp: number): string {
  return new Date(timestamp).toISOString().slice(0, 10);
}
