import { FIRST_DAY, LAST_DAY, addDays, clampToYear, daysInMonth, inYear, monthKey, toISO, weekDates, type ISODate } from './dates';
import type { AppData, Day, Habit, SectionId } from './model';
import { habitsOn, isDone, tasksOn } from './tasks';

type Days = AppData['days'];
const did = (days: Days, id: string, date: ISODate) => days[date]?.habits.includes(id) ?? false;
const gentle = (days: Days, date: ISODate) => days[date]?.gentle === true;

/** Dates of a habit's life so far, oldest first. */
function life(h: Habit, today: ISODate) {
  const end = h.archivedOn ? addDays(h.archivedOn, -1) : LAST_DAY;
  const last = today < end ? today : end;
  const out: ISODate[] = [];
  for (let d = h.startedOn; d <= last && d <= LAST_DAY; d = addDays(d, 1)) out.push(d);
  return out;
}

/**
 * Days in a row, or weeks in a row for "times a week". Today, or this week, never breaks a streak
 * while it is still open. Gentle days are passed over.
 */
export function streaks(h: Habit, days: Days, today: ISODate): { now: number; best: number; unit: 'day' | 'week' } {
  let now = 0;
  let best = 0;
  const step = (ok: boolean, open: boolean) => {
    if (ok) best = Math.max(best, ++now);
    else if (!open) now = 0;
  };
  const dates = life(h, today);
  if (h.perWeek) {
    const weeks = new Map<ISODate, ISODate[]>();
    for (const d of dates) { const k = weekDates(d, 'mon')[0]!; weeks.set(k, [...(weeks.get(k) ?? []), d]); }
    for (const [monday, seen] of weeks) {
      const all = weekDates(monday, 'mon').filter((d) => inYear(d) && d >= h.startedOn);
      // A short first or last week, or one with gentle days, asks for less.
      const goal = Math.min(h.perWeek, all.length) - seen.filter((d) => gentle(days, d) && !did(days, h.id, d)).length;
      const done = seen.filter((d) => did(days, h.id, d)).length;
      const open = today <= all.at(-1)!;
      if (goal <= 0 && !done) continue;
      step(done >= goal, open);
    }
    return { now, best, unit: 'week' };
  }
  for (const d of dates) {
    const done = did(days, h.id, d);
    if (!done && (gentle(days, d) || !habitsOn([h], d).length)) continue;
    step(done, d === today);
  }
  return { now, best, unit: 'day' };
}

/** Share of what was due between two dates, up to today. Null when nothing was due yet. */
export function completion(h: Habit, days: Days, from: ISODate, to: ISODate, today: ISODate): number | null {
  let due = 0;
  let done = 0;
  if (h.perWeek) {
    // Week by week, so extra times in one week do not hide a quiet one.
    const single = weekDates(from, 'mon')[0] === weekDates(to, 'mon')[0] || addDays(from, 6) >= to;
    const weeks = new Map<ISODate, ISODate[]>();
    const end = h.archivedOn && h.archivedOn <= to ? addDays(h.archivedOn, -1) : to;
    for (let d = from > h.startedOn ? from : h.startedOn; d <= end && d <= LAST_DAY; d = addDays(d, 1)) {
      const k = single ? from : weekDates(d, 'mon')[0]!;
      weeks.set(k, [...(weeks.get(k) ?? []), d]);
    }
    for (const seen of weeks.values()) {
      if (seen[0]! > today) continue;
      const n = seen.filter((d) => did(days, h.id, d)).length;
      const rest = seen.filter((d) => gentle(days, d) && !did(days, h.id, d)).length;
      const goal = Math.max(0, Math.min(h.perWeek, seen.length, single ? 7 : Math.round((h.perWeek * seen.length) / 7)) - rest);
      done += Math.min(n, goal);
      due += seen.at(-1)! >= today && !single ? Math.min(n, goal) : goal;
    }
    return due ? done / due : null;
  }
  for (const d of life(h, today)) {
    if (d < from || d > to) continue;
    const yes = did(days, h.id, d);
    if (yes) done++;
    if (!yes && (gentle(days, d) || d === today)) continue;
    if (yes || habitsOn([h], d).length) due++;
  }
  if (!due) return done ? 1 : null;
  return done / due;
}

export type StampMode = 'mood' | 'habits' | 'productivity';
export type Level = 1 | 2 | 3 | 4 | 5;
const levelOf = (share: number) => Math.max(1, Math.ceil(share * 5)) as Level;

/** The strength of one day's stamp, or 0 for a day without one. */
export function stampOf(d: AppData, date: ISODate, mode: StampMode): Level | 0 {
  const day: Day | undefined = d.days[date];
  if (mode === 'mood') return day?.checkIn.mood ?? 0;
  if (mode === 'habits') {
    const due = habitsOn(d.habits, date).filter((h) => !h.perWeek || day?.habits.includes(h.id));
    const done = due.filter((h) => day?.habits.includes(h.id)).length;
    return done ? levelOf(done / due.length) : 0;
  }
  const items = [...(day?.top3.filter((p) => p.text.trim()).map((p) => p.done) ?? []), ...tasksOn(d.tasks, date).map((t) => isDone(t, date))];
  const done = items.filter(Boolean).length;
  return done ? levelOf(done / items.length) : 0;
}

/** Numbers for the Bloom Day postcard. */
export function monthTotals(d: AppData, key: string) {
  let habits = 0;
  let checkIns = 0;
  let tasks = d.tasks.reduce((n, t) => n + t.doneOn.filter((x) => monthKey(x) === key).length, 0);
  for (const date in d.days) {
    if (monthKey(date) !== key) continue;
    const day = d.days[date]!;
    habits += day.habits.length;
    tasks += day.top3.filter((p) => p.done).length;
    if (day.checkIn.mood || day.checkIn.energy) checkIns++;
  }
  return { habits, tasks, checkIns };
}

/** The whole year in numbers. Everything counts what is there, nothing counts what is missing. */
export function yearTotals(d: AppData) {
  const months = Array.from({ length: 12 }, (_, i) => ({ m: i + 1, ...monthTotals(d, `2027-${String(i + 1).padStart(2, '0')}`) }));
  const sum = (k: 'tasks' | 'habits' | 'checkIns') => months.reduce((n, x) => n + x[k], 0);
  const days = Object.entries(d.days);
  const { hidden } = d.settings;
  const on = (s: SectionId) => !hidden.includes(s);
  const thanks = on('wellbeing') ? days.flatMap(([date, x]) => x.gratitude.filter((t) => t.trim()).map((text) => ({ date, text: text.trim() }))).sort((a, b) => a.date.localeCompare(b.date)) : [];
  const books = on('library') ? d.library.books.filter((b) => b.status === 'finished' && b.title.trim()).sort((a, b) => (a.finishedOn ?? '').localeCompare(b.finishedOn ?? '')) : [];
  const habits = on('habits') ? d.habits.map((h) => ({ habit: h, n: days.filter(([, x]) => x.habits.includes(h.id)).length })).filter((x) => x.n > 0).sort((a, b) => b.n - a.n) : [];
  const best = months.map((x) => ({ m: x.m, n: x.tasks + (on('habits') ? x.habits : 0) })).reduce((a, b) => (b.n > a.n ? b : a));
  return {
    tasks: sum('tasks'), habitTicks: on('habits') ? sum('habits') : 0, checkIns: on('wellbeing') ? sum('checkIns') : 0,
    blooms: d.settings.bloom ? Object.values(d.garden.stages).filter((s) => s === 5).length : 0,
    habits, books, thanks,
    goals: on('goals') ? d.goals.filter((g) => g.doneOn) : [],
    milestones: on('goals') ? d.goals.flatMap((g) => g.milestones).filter((m) => m.doneOn).length : 0,
    jars: on('money') ? d.money.jars.filter((j) => j.doneOn) : [],
    saved: on('money') ? d.money.jars.reduce((n, j) => n + j.adds.reduce((a, p) => a + p.cents, 0), 0) : 0,
    care: on('care') ? Object.entries(d.care.days).filter(([x]) => x.startsWith('2027')).reduce((n, [, x]) => n + x.done.length, 0) : 0,
    best: best.n > 0 ? best : null,
  };
}
export type YearTotals = ReturnType<typeof yearTotals>;

export const monthRange = (m: number): [ISODate, ISODate] => [toISO(2027, m, 1), toISO(2027, m, daysInMonth(m))];
export const lastDays = (to: ISODate, n: number) => Array.from({ length: n }, (_, i) => addDays(to, i - n + 1)).filter((d) => d >= FIRST_DAY && d === clampToYear(d));
