/** Test helpers: small planners and whole simulated years. */
import { produce } from 'immer';
import { questById } from '@/data/quests';
import { addDays, weekday, type ISODate } from '../dates';
import { award } from '../growth';
import { emptyData, emptyDay, type AppData, type Habit } from '../model';
import { settle, tickQuest } from './index';

export const habit = (id: string, o: Partial<Habit> = {}): Habit => ({ id, name: id, icon: 'walk', color: 'rose', days: [0, 1, 2, 3, 4, 5, 6], startedOn: '2027-01-01', ...o });
export const at = (date: ISODate, hour = 10) => new Date(2027, Number(date.slice(5, 7)) - 1, Number(date.slice(8)), hour).getTime();
export const planner = () => { const d = emptyData(); d.habits.push(habit('a'), habit('b')); return d; };
export const change = (d: AppData, fn: (x: AppData) => void) => produce(d, (x) => { fn(x); });
export const dayOf = (d: AppData, date: ISODate) => (d.days[date] ??= emptyDay());
export const active = (dates: ISODate[], d = planner()) => { for (const x of dates) award(d, { source: 'checkin', id: 'day', date: x }, x, at(x)); return d; };
export const range = (from: ISODate, n: number) => Array.from({ length: n }, (_, i) => addDays(from, i));

/** Lives a year at a given pace, doing each kind of thing that share of the time. */
export function live(share: number, days = 365, from: ISODate = '2027-01-01') {
  let d = planner();
  d.habits.push(habit('c'), habit('w', { perWeek: 3 }));
  let seed = 7;
  const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647 < share;
  const levels: number[] = [];
  for (const date of range(from, days)) {
    d = settle(d, date, at(date, 8));
    d = change(d, (x) => {
      const day = dayOf(x, date);
      for (const n of [0, 1, 2]) { const done = chance(); day.top3.push({ id: `${date}${n}`, text: 'Write', done, createdAt: 0 }); if (done) award(x, { source: 'top', id: `p${n}`, date, text: 'Write', createdAt: 0 }, date, at(date)); }
      for (let n = 0; n < 4; n++) if (chance()) award(x, { source: 'task', id: `t${n}`, date, text: 'Write', createdAt: 0 }, date, at(date, 15));
      for (const h of ['a', 'b', 'c']) if (chance()) { day.habits.push(h); award(x, { source: 'habit', id: h, date, due: 3.4 }, date, at(date, 18)); }
      if (chance()) { day.checkIn = { mood: 4, energy: 3, water: 6, sleep: 7 }; award(x, { source: 'checkin', id: 'day', date }, date, at(date, 21)); }
      if (chance()) { day.gratitude = ['Warm bread']; award(x, { source: 'checkin', id: 'thanks', date }, date, at(date, 21)); }
      if (weekday(date) === 6 && chance()) award(x, { source: 'review', id: 'w', date }, date, at(date, 20));
    });
    d = change(d, (x) => { for (const id of x.play.quests[date]!.ids) if (!questById(id)!.done && chance()) tickQuest(x, id, date, at(date, 21)); });
    d = settle(d, date, at(date, 22));
    levels.push(d.play.level);
  }
  return { d, levels };
}
