import { describe, expect, it } from 'vitest';
import { FLOWERS } from '@/data/flowers';
import { emptyData, emptyDay, type AppData, type Habit } from './model';
import { completion, gentleUsed, monthTotals, stampOf, streaks } from './stats';

const habit = (o: Partial<Habit> = {}): Habit => ({ id: 'h', name: 'Walk', icon: 'walk', color: 'rose', days: [0, 1, 2, 3, 4, 5, 6], startedOn: '2027-03-01', ...o });
const d = (n: number) => `2027-03-${String(n).padStart(2, '0')}`;
function data(done: number[], gentle: number[] = []): AppData['days'] {
  const out: AppData['days'] = {};
  for (const n of done) out[d(n)] = { ...emptyDay(), habits: ['h'] };
  for (const n of gentle) out[d(n)] = { ...(out[d(n)] ?? emptyDay()), gentle: true };
  return out;
}

describe('streaks', () => {
  it('counts days in a row and keeps the best', () => {
    expect(streaks(habit(), data([1, 2, 3, 4, 6, 7]), d(7))).toEqual({ now: 2, best: 4, unit: 'day' });
  });
  it('does not break on a today that is still open', () => {
    expect(streaks(habit(), data([5, 6]), d(7)).now).toBe(2);
    expect(streaks(habit(), data([5, 6]), d(8)).now).toBe(0);
  });
  it('passes over gentle days without adding to the count', () => {
    expect(streaks(habit(), data([1, 2, 4], [3]), d(4)).now).toBe(3);
    expect(gentleUsed(data([], [3, 9]), '2027-03')).toBe(2);
  });
  it('skips weekdays that are not planned', () => {
    // 5 March 2027 is a Friday, 8 March the Monday after.
    expect(streaks(habit({ days: [0, 4] }), data([1, 5, 8]), d(9)).now).toBe(3);
  });
  it('counts weeks for habits done some times a week', () => {
    const h = habit({ perWeek: 3 });
    expect(streaks(h, data([1, 3, 5, 8, 10, 14, 15]), d(16))).toEqual({ now: 2, best: 2, unit: 'week' });
    expect(streaks(h, data([1, 3, 8, 10, 14]), d(16)).now).toBe(1);
    expect(streaks(h, data([1, 3, 8, 10, 14], [6]), d(16)).now).toBe(2);
  });
  it('stops at the day a habit was stopped', () => {
    expect(streaks(habit({ archivedOn: d(4) }), data([1, 2, 3]), d(20))).toEqual({ now: 3, best: 3, unit: 'day' });
  });
});

describe('completion', () => {
  it('looks only at days that have passed', () => {
    expect(completion(habit(), data([1, 2]), d(1), d(31), d(5))).toBe(0.5);
    expect(completion(habit(), data([1, 2, 5]), d(1), d(31), d(5))).toBe(0.6);
    expect(completion(habit(), data([1, 2], [3, 4]), d(1), d(31), d(5))).toBe(1);
    expect(completion(habit(), {}, d(1), d(31), '2027-02-10')).toBeNull();
  });
  it('is full when a weekly goal is met', () => {
    expect(completion(habit({ perWeek: 3 }), data([1, 3, 5]), d(1), d(7), d(8))).toBe(1);
    expect(completion(habit({ perWeek: 3 }), data([1]), d(1), d(7), d(2))).toBeCloseTo(1 / 3);
    // Six times in week one do not make up for none in week two.
    expect(completion(habit({ perWeek: 3 }), data([1, 2, 3, 4, 5, 6]), d(1), d(31), d(15))).toBe(0.5);
  });
});

describe('stamps and totals', () => {
  it('turns a day into a level', () => {
    const x = emptyData();
    x.habits = [habit(), habit({ id: 'b' })];
    x.days = data([2]);
    x.days[d(2)]!.checkIn.mood = 4;
    x.days[d(2)]!.top3 = [{ id: 'a', text: 'One', done: true, createdAt: 0 }];
    x.tasks = [{ id: 't', text: 'Two', date: d(2), priority: 0, doneOn: [d(2)], createdAt: 0 }];
    expect([stampOf(x, d(2), 'mood'), stampOf(x, d(2), 'habits'), stampOf(x, d(2), 'productivity'), stampOf(x, d(3), 'habits')]).toEqual([4, 3, 5, 0]);
    expect(monthTotals(x, '2027-03')).toEqual({ habits: 1, tasks: 2, checkIns: 1 });
  });
  it('has twelve different flowers', () => expect(new Set(FLOWERS.map((f) => f.id)).size).toBe(12));
});
