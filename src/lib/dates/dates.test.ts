import { describe, expect, it } from 'vitest';
import { DAYS_IN_YEAR, FIRST_DAY, LAST_DAY, WEEKDAYS, addDays, dayOfYear, daysInMonth, deviceToday, diffDays, formatLong, isoWeek, leadingBlanks, parts, plannerToday, weekday } from '.';

describe('2027 dates', () => {
  it('starts and ends on a Friday', () => {
    expect(WEEKDAYS[weekday(FIRST_DAY)]).toBe('Friday');
    expect(WEEKDAYS[weekday(LAST_DAY)]).toBe('Friday');
    expect(formatLong(FIRST_DAY)).toBe('Friday, 1 January 2027');
  });
  it('has 365 days', () => {
    expect(diffDays(FIRST_DAY, LAST_DAY) + 1).toBe(DAYS_IN_YEAR);
    expect(dayOfYear(LAST_DAY)).toBe(365);
    expect(Array.from({ length: 12 }, (_, i) => daysInMonth(i + 1))).toEqual([31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]);
  });
  it('walks every day once, in order, with weekdays cycling', () => {
    let d = FIRST_DAY;
    for (let i = 1; i <= 365; i++) {
      expect(dayOfYear(d)).toBe(i);
      expect(weekday(d)).toBe((4 + i - 1) % 7);
      d = addDays(d, 1);
    }
    expect(d).toBe('2028-01-01');
  });
  it('crosses month boundaries', () => {
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(addDays('2027-03-01', -1)).toBe('2027-02-28');
    expect(addDays('2027-03-27', 2)).toBe('2027-03-29'); // European clock change
    expect(addDays(FIRST_DAY, -1)).toBe('2026-12-31');
  });
  it('numbers ISO weeks', () => {
    expect(isoWeek('2027-01-01')).toEqual({ year: 2026, week: 53 });
    expect(isoWeek('2027-01-03')).toEqual({ year: 2026, week: 53 });
    expect(isoWeek('2027-01-04')).toEqual({ year: 2027, week: 1 });
    expect(isoWeek('2027-12-31')).toEqual({ year: 2027, week: 52 });
  });
  it('lays out months for both week starts', () => {
    expect(leadingBlanks(1, 'mon')).toBe(4);
    expect(leadingBlanks(1, 'sun')).toBe(5);
    expect(leadingBlanks(2, 'mon')).toBe(0);
    expect(leadingBlanks(8, 'sun')).toBe(0);
  });
  it('reads the local calendar date and holds it inside 2027', () => {
    expect(deviceToday(new Date(2027, 5, 9, 0, 1))).toBe('2027-06-09');
    expect(deviceToday(new Date(2027, 5, 9, 23, 59))).toBe('2027-06-09');
    expect(plannerToday(new Date(2026, 11, 23))).toBe(FIRST_DAY);
    expect(plannerToday(new Date(2028, 0, 1))).toBe(LAST_DAY);
    expect(parts(plannerToday(new Date(2027, 1, 28))).d).toBe(28);
  });
});
