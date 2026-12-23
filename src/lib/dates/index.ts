/**
 * Dates are plain local 'YYYY-MM-DD' strings. Arithmetic runs on UTC day numbers, so neither the
 * device time zone nor daylight saving can move a date across midnight.
 */
export type ISODate = string;
export type WeekStart = 'mon' | 'sun';

export const YEAR = 2027;
export const FIRST_DAY: ISODate = '2027-01-01';
export const LAST_DAY: ISODate = '2027-12-31';
export const DAYS_IN_YEAR = 365;

export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'] as const;
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

const pad = (n: number) => String(n).padStart(2, '0');
const DAY_MS = 86_400_000;

export const toISO = (y: number, m: number, d: number): ISODate => `${y}-${pad(m)}-${pad(d)}`;

export function parts(date: ISODate) {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  return { y, m, d };
}

function dayNumber(date: ISODate) {
  const { y, m, d } = parts(date);
  return Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
}

export function addDays(date: ISODate, n: number): ISODate {
  const t = new Date((dayNumber(date) + n) * DAY_MS);
  return toISO(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
}

export const diffDays = (a: ISODate, b: ISODate) => dayNumber(b) - dayNumber(a);

/** 0 = Monday … 6 = Sunday (1 January 1970 was a Thursday). */
export const weekday = (date: ISODate) => (((dayNumber(date) + 3) % 7) + 7) % 7;

export const daysInMonth = (m: number, y = YEAR) => new Date(Date.UTC(y, m, 0)).getUTCDate();

export const dayOfYear = (date: ISODate) => diffDays(toISO(parts(date).y, 1, 1), date) + 1;

/** ISO 8601: a week belongs to the year that holds its Thursday. */
export function isoWeek(date: ISODate) {
  const thursday = addDays(date, 3 - weekday(date));
  return { year: parts(thursday).y, week: Math.floor((dayOfYear(thursday) - 1) / 7) + 1 };
}

/** Empty cells before the 1st in a month grid. */
export function leadingBlanks(m: number, start: WeekStart) {
  const w = weekday(toISO(YEAR, m, 1));
  return start === 'mon' ? w : (w + 1) % 7;
}

/** The device's calendar date, read in local time. */
export function deviceToday(now = new Date()): ISODate {
  return toISO(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** The planner's "today": the device date, held inside 2027. */
export function plannerToday(now = new Date()): ISODate {
  const t = deviceToday(now);
  return t < FIRST_DAY ? FIRST_DAY : t > LAST_DAY ? LAST_DAY : t;
}

export function formatLong(date: ISODate) {
  const { d, m, y } = parts(date);
  return `${WEEKDAYS[weekday(date)]}, ${d} ${MONTHS[m - 1]} ${y}`;
}
