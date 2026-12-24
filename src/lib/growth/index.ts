import { PLAY } from '@/gamification.config';
import { GROWTH } from '@/growth.config';
import { FIRST_DAY, LAST_DAY, addDays, daysInMonth, diffDays, isoWeek, monthKey, parts, toISO, type ISODate } from '../dates';
import type { AppData, Garden } from '../model';

export type Source = keyof typeof GROWTH.caps;
export type Stage = 0 | 1 | 2 | 3 | 4 | 5;

interface Action {
  source: Source;
  id: string;
  date: ISODate;
  /** For tasks and Top 3: what was written, and when. */
  text?: string;
  createdAt?: number;
  /** For habits: how many are due that day. */
  due?: number;
}

const round = (n: number) => Math.round(n * 100) / 100;

/**
 * Gives an action its points, once. The key stays after unticking, so ticking again earns nothing
 * and the flower cannot shrink.
 */
export function award(d: AppData, a: Action, today: ISODate, now = Date.now()) {
  const { limits, points, caps, perDay, habitsPerDay } = GROWTH;
  const key = `${a.date}:${a.source}:${a.id}`;
  if (d.garden.awards[key]) return;
  if (today < FIRST_DAY || today > LAST_DAY || a.date > today || a.date < addDays(today, -limits.pastDays)) return;
  if (a.text !== undefined && a.text.trim().length < limits.minText) return;
  if (a.createdAt !== undefined && now - a.createdAt < limits.minSecondsOpen * 1000) return;
  const prefix = `${a.date}:${a.source}:`;
  if (keysOf(d.garden).filter((k) => k.startsWith(prefix)).length >= perDay[a.source]) return;
  const spent = sum(d.garden, prefix);
  const pts = Math.max(0, round(Math.min(a.source === 'habit' ? habitsPerDay / Math.max(1, a.due ?? 1) : points[a.source], caps[a.source] - spent)));
  d.garden.awards[key] = { pts, at: now }; // at the cap this is 0 points, which still counts as experience
  const m = monthKey(a.date);
  d.garden.stages[m] = Math.max(d.garden.stages[m] ?? 0, stageFor(monthPoints(d.garden, a.date) / monthTarget(d, a.date))) as Stage;
}

/** Every key of the ledger. ownKeys is far quicker than for…in while the data is being changed. */
export const keysOf = (g: Garden) => Reflect.ownKeys(g.awards) as string[];

/** Keys are checked before values are read, so only the matching awards cost anything. */
function sum(g: Garden, prefix: string) {
  let total = 0;
  for (const k of keysOf(g)) if (k.startsWith(prefix)) total += g.awards[k]!.pts;
  return total;
}

export type Care = { water: number; sun: number; nutrients: number };
const KIND: Record<Exclude<Source, 'quest'>, keyof Care> = { top: 'water', task: 'water', habit: 'sun', checkin: 'nutrients', review: 'nutrients' };
/** A quest names its own resource at the start of its id: `sun-walk`. */
export const kindOf = (source: Source, id: string) => (source === 'quest' ? (id.split('-')[0] as keyof Care) : KIND[source]);

/** Care per day for every date that starts with `prefix`, in one pass. */
export function careByDay(g: Garden, prefix: string) {
  const days: Record<ISODate, Care> = {};
  for (const k of keysOf(g)) {
    if (!k.startsWith(prefix)) continue;
    const [date, source, id] = k.split(':') as [ISODate, Source, string];
    (days[date] ??= { water: 0, sun: 0, nutrients: 0 })[kindOf(source, id)] += g.awards[k]!.pts;
  }
  return days;
}

export const care = (g: Garden, date: ISODate): Care => careByDay(g, date)[date] ?? { water: 0, sun: 0, nutrients: 0 };

export const ALL_CARE = ['water', 'sun', 'nutrients'] as const;
/** What a balanced day asks of one resource. It is softer in Low-energy mode. */
export const careGoal = (g: Garden, date: ISODate, k: keyof Care) => GROWTH.balanced.norm[k] * GROWTH.balanced.share * (g.easy.includes(date) ? PLAY.easy.softer : 1);
export const isBalanced = (g: Garden, date: ISODate, c: Care, used: readonly (keyof Care)[]) => used.every((k) => c[k] >= careGoal(g, date, k));
/** The resources that belong to sections in use. */
export const caresIn = (d: AppData): (keyof Care)[] => ALL_CARE.filter((k) => k === 'water' || (k === 'sun' ? !d.settings.hidden.includes('habits') && d.habits.length > 0 : !d.settings.hidden.includes('wellbeing')));

export function monthPoints(g: Garden, date: ISODate) {
  return Object.entries(careByDay(g, `${monthKey(date)}-`)).reduce(
    (total, [day, c]) => total + c.water + c.sun + c.nutrients + (isBalanced(g, day, c, ALL_CARE) ? GROWTH.balanced.bonus : 0),
    0,
  );
}

/** The days of a month that count for this planner: fewer when it was opened halfway through. */
export function monthDays(d: AppData, date: ISODate) {
  const { m } = parts(date);
  const first = toISO(2027, m, 1);
  const from = d.settings.startedOn > first ? d.settings.startedOn : first;
  return Math.max(GROWTH.minDays, Math.min(daysInMonth(m), diffDays(from, toISO(2027, m, daysInMonth(m))) + 1));
}

/** What a full bloom needs, counting only the sections that are in use. */
export function monthTarget(d: AppData, date: ISODate) {
  const { caps, balanced, fullBloomAt } = GROWTH;
  const days = monthDays(d, date);
  const sun = d.settings.hidden.includes('habits') || !d.habits.length ? 0 : caps.habit;
  const food = d.settings.hidden.includes('wellbeing') ? 0 : caps.checkin;
  const perDay = caps.top + caps.task + sun + food + (sun && food ? balanced.bonus : 0);
  return fullBloomAt * perDay * days;
}

export const stageFor = (share: number) => GROWTH.stages.reduce<number>((s, from, i) => (share >= from ? i : s), 0) as Stage;
export const stageOf = (g: Garden, key: string) => (g.stages[key] ?? 0) as Stage;

/** Quiet for three days or more: the flower rests. */
export const isResting = (g: Garden, today: ISODate) =>
  stageOf(g, monthKey(today)) > 0 && ![0, 1, 2].some((n) => sum(g, `${addDays(today, -n)}:`) > 0);

/** Adds a finished milestone or goal to this month's flower, once. The same limits apply as for tasks. */
export function graft(d: AppData, x: { id: string; kind: 'milestone' | 'goal'; text: string; createdAt: number }, today: ISODate, now = Date.now()) {
  if (d.garden.grafts[x.id] || today < FIRST_DAY || today > LAST_DAY) return;
  if (x.text.trim().length < GROWTH.limits.minText || now - x.createdAt < GROWTH.limits.minSecondsOpen * 1000) return;
  d.garden.grafts[x.id] = { month: monthKey(today), kind: x.kind, at: now };
}

export const weekAwardId = (monday: ISODate) => `w${isoWeek(monday).week}`;
