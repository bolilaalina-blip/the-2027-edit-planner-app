import { addDays, type ISODate } from './dates';
import { earn, takeBack } from './coins';
import type { AppData, Care } from './model';

type Day = Care['days'][string];
const NONE: Day = { chosen: [], done: [] };
export const careOn = (c: Care, date: ISODate): Day => c.days[date] ?? NONE;

/** Idle, set aside for today, or enjoyed. */
export type Moment = 'idle' | 'chosen' | 'done';
export const momentOf = (day: Day, id: string): Moment => (day.done.includes(id) ? 'done' : day.chosen.includes(id) ? 'chosen' : 'idle');

export function setMoment(d: AppData, id: string, date: ISODate, to: Moment) {
  const day = (d.care.days[date] ??= { chosen: [], done: [] });
  day.chosen = day.chosen.filter((x) => x !== id);
  day.done = day.done.filter((x) => x !== id);
  if (to !== 'idle') day[to].push(id);
  if (to === 'done') earn(d, `care:${id}:${date}`, date); else takeBack(d, `care:${id}:${date}`);
  if (!day.chosen.length && !day.done.length) delete d.care.days[date];
}

/** Enjoyed in the seven days up to `today`. */
export const momentsInWeek = (c: Care, today: ISODate) => [0, 1, 2, 3, 4, 5, 6].reduce((n, i) => n + careOn(c, addDays(today, -i)).done.length, 0);

/** Any ritual that has not had its moment today, and another one than last time where there is a choice. */
export function chooseRitual(c: Care, date: ISODate, not?: string, random = Math.random) {
  const open = c.rituals.filter((r) => !careOn(c, date).done.includes(r.id));
  const other = open.filter((r) => r.id !== not);
  const list = other.length ? other : open;
  return list[Math.floor(random() * list.length)];
}
