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

const numbers = new Map<ISODate, number>(); // a year has few dates and they are asked for all the time
function dayNumber(date: ISODate) {
  let n = numbers.get(date);
  if (n === undefined) {
    const { y, m, d } = parts(date);
    n = Math.round(Date.UTC(y, m - 1, d) / DAY_MS);
    if (numbers.size < 2000) numbers.set(date, n);
  }
  return n;
}

const names = new Map<number, ISODate>();
export function addDays(date: ISODate, n: number): ISODate {
  const day = dayNumber(date) + n;
  let name = names.get(day);
  if (name === undefined) {
    const t = new Date(day * DAY_MS);
    name = toISO(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate());
    if (names.size < 2000) names.set(day, name);
  }
  return name;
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

/** The first words of the day. */
export const greeting = (h: number) => (h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
export const inYear = (date: ISODate) => date >= FIRST_DAY && date <= LAST_DAY;
export const clampToYear = (date: ISODate) => (date < FIRST_DAY ? FIRST_DAY : date > LAST_DAY ? LAST_DAY : date);
export const isRealDate = (s: string) => /^2027-\d\d-\d\d$/.test(s) && addDays(s, 0) === s;
export const monthKey = (date: ISODate) => date.slice(0, 7);

/** The seven dates of the week that holds `date`. The edges of the year reach into 2026 and 2028. */
export function weekDates(date: ISODate, start: WeekStart): ISODate[] {
  const back = start === 'mon' ? weekday(date) : (weekday(date) + 1) % 7;
  return Array.from({ length: 7 }, (_, i) => addDays(date, i - back));
}

/** Weeks are stored under their Monday, so changing the week start keeps every note. */
export const weekKey = (date: ISODate, start: WeekStart) => weekDates(date, start).find((d) => weekday(d) === 0)!;

export function formatShort(date: ISODate) {
  const { d, m } = parts(date);
  return `${WEEKDAYS[weekday(date)]!.slice(0, 3)} ${d} ${MONTHS[m - 1]!.slice(0, 3)}`;
}

export function formatTime(t: string, format: '12' | '24') {
  if (format === '24') return t;
  const [h, m] = t.split(':').map(Number) as [number, number];
  return `${h % 12 || 12}:${pad(m)} ${h < 12 ? 'am' : 'pm'}`;
}
