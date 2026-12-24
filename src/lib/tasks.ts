import { LAST_DAY, addDays, daysInMonth, parts, weekday, type ISODate } from './dates';
import type { AppData, CalendarEvent, Habit, Task } from './model';
import { newId } from './model';

export function occursOn(t: Task, date: ISODate): boolean {
  if (!t.date || date < t.date) return false;
  if (!t.repeat) return date === t.date;
  if (t.repeat.until && date > t.repeat.until) return false;
  switch (t.repeat.kind) {
    case 'daily': return true;
    case 'days': return t.repeat.days?.includes(weekday(date)) ?? false;
    case 'weekly': return weekday(date) === weekday(t.date);
    case 'monthly': {
      const { d, m } = parts(date);
      return d === Math.min(parts(t.date).d, daysInMonth(m)); // the 31st falls on the last day of shorter months
    }
  }
}

/** A repeating task is done per day. A one-off task is done once, whichever day it was ticked. */
export const isDone = (t: Task, date: ISODate) => (t.repeat ? t.doneOn.includes(date) : t.doneOn.length > 0);

export const tasksOn = (tasks: Task[], date: ISODate) =>
  tasks
    .filter((t) => occursOn(t, date))
    .sort((a, b) => Number(isDone(a, date)) - Number(isDone(b, date)) || b.priority - a.priority || (a.time ?? '99').localeCompare(b.time ?? '99') || a.createdAt - b.createdAt);

/** One-off tasks from earlier days that are still open, plus the ones ticked on this day. */
export const openBefore = (tasks: Task[], date: ISODate) =>
  tasks.filter((t) => t.date && !t.repeat && t.date < date && (!t.doneOn.length || t.doneOn.includes(date))).sort((a, b) => a.date!.localeCompare(b.date!));

export const eventsOn = (events: CalendarEvent[], date: ISODate) =>
  events.filter((e) => e.date <= date && date <= (e.endDate ?? e.date)).sort((a, b) => (a.time ?? '').localeCompare(b.time ?? ''));

/** How much of one day's sun a habit asks for: three times a week is 3/7 of a day. */
export const dueWeight = (habits: Habit[]) => habits.reduce((s, h) => s + (h.perWeek ? h.perWeek / 7 : 1), 0);

export const habitsOn = (habits: Habit[], date: ISODate) =>
  habits.filter((h) => h.startedOn <= date && (!h.archivedOn || date < h.archivedOn) && h.days.includes(weekday(date)));

/** Moves what is still open by one week. Past the end of the year it goes to Later. Returns how many moved. */
export function moveUnfinished(d: AppData, week: ISODate[], now = Date.now()) {
  let moved = 0;
  const next = (date: ISODate) => (addDays(date, 7) > LAST_DAY ? null : addDays(date, 7));
  for (const t of d.tasks) {
    if (t.date && !t.repeat && week.includes(t.date) && !t.doneOn.length) { t.date = next(t.date); moved++; }
  }
  for (const date of week) {
    const day = d.days[date];
    if (!day) continue;
    for (const p of day.top3.filter((x) => !x.done && x.text.trim())) {
      d.tasks.push({ id: newId(), text: p.text, date: next(date), priority: 1, doneOn: [], createdAt: now });
      moved++;
    }
    day.top3 = day.top3.filter((x) => x.done);
  }
  return moved;
}
