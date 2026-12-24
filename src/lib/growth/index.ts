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
  const { limits, points, caps, habitsPerDay } = GROWTH;
  const key = `${a.date}:${a.source}:${a.id}`;
  if (d.garden.awards[key]) return;
  if (today < FIRST_DAY || today > LAST_DAY || a.date > today || a.date < addDays(today, -limits.pastDays)) return;
  if (a.text !== undefined && a.text.trim().length < limits.minText) return;
  if (a.createdAt !== undefined && now - a.createdAt < limits.minSecondsOpen * 1000) return;
  const spent = sum(d.garden, `${a.date}:${a.source}:`);
  const pts = round(Math.min(a.source === 'habit' ? habitsPerDay / Math.max(1, a.due ?? 1) : points[a.source], caps[a.source] - spent));
  if (pts <= 0) return;
  d.garden.awards[key] = { pts, at: now };
  const m = monthKey(a.date);
  d.garden.stages[m] = Math.max(d.garden.stages[m] ?? 0, stageFor(monthPoints(d.garden, a.date) / monthTarget(d, a.date))) as Stage;
}

/** Keys are checked before values are read, so only the matching awards cost anything. */
function sum(g: Garden, prefix: string) {
  let total = 0;
  for (const k in g.awards) if (k.startsWith(prefix)) total += g.awards[k]!.pts;
  return total;
}

type Care = { water: number; sun: number; nutrients: number };
const KIND: Record<Source, keyof Care> = { top: 'water', task: 'water', habit: 'sun', checkin: 'nutrients', review: 'nutrients' };

/** Care per day for every date that starts with `prefix`, in one pass. */
function careByDay(g: Garden, prefix: string) {
  const days: Record<ISODate, Care> = {};
  for (const k in g.awards) {
    if (!k.startsWith(prefix)) continue;
    const [date, source] = k.split(':') as [ISODate, Source];
    (days[date] ??= { water: 0, sun: 0, nutrients: 0 })[KIND[source]] += g.awards[k]!.pts;
  }
  return days;
}

export const care = (g: Garden, date: ISODate): Care => careByDay(g, date)[date] ?? { water: 0, sun: 0, nutrients: 0 };

export function monthPoints(g: Garden, date: ISODate) {
  const { norm, share, bonus } = GROWTH.balanced;
  return Object.values(careByDay(g, `${monthKey(date)}-`)).reduce((total, c) => {
    const balanced = c.water >= norm.water * share && c.sun >= norm.sun * share && c.nutrients >= norm.nutrients * share;
    return total + c.water + c.sun + c.nutrients + (balanced ? bonus : 0);
  }, 0);
}

/** What a full bloom needs, counting only the sections that are in use. */
export function monthTarget(d: AppData, date: ISODate) {
  const { m } = parts(date);
  const { caps, balanced, minDays, fullBloomAt } = GROWTH;
  const last = toISO(2027, m, daysInMonth(m));
  const first = toISO(2027, m, 1);
  const from = d.settings.startedOn > first ? d.settings.startedOn : first;
  const days = Math.max(minDays, Math.min(daysInMonth(m), diffDays(from, last) + 1));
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

export const weekAwardId = (monday: ISODate) => `w${isoWeek(monday).week}`;
