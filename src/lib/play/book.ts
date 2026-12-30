import { PLAY } from '@/gamification.config';
import { GROWTH } from '@/growth.config';
import { FIRST_DAY, addDays, monthKey, weekDates, type ISODate } from '../dates';
import { careByDay, caresIn, isBalanced, type Care, type Source } from '../growth';
import { emptyDay, emptyMonth, emptyWeek, type AppData, type Day, type Garden } from '../model';

interface Made { source: Source; id: string; readonly hour: number }
const NO_DAY = emptyDay();
const NO_WEEK = emptyWeek();
const NO_MONTH = emptyMonth();
const NO_CARE: Care = { water: 0, sun: 0, nutrients: 0 };
export const written = (s?: string) => (s ?? '').trim().length > 2;

/** The ledger sorted by day. It is read again only after it changed, so typing costs nothing. */
const ledgers = new WeakMap<Garden['awards'], { made: Record<ISODate, Made[]>; cares: Record<ISODate, Care>; active: ISODate[] }>();
function readLedger(g: Garden) {
  let l = ledgers.get(g.awards);
  if (!l) {
    const made: Record<ISODate, Made[]> = {};
    for (const k in g.awards) {
      const [date, source, id] = k.split(':') as [ISODate, Source, string];
      if (source !== 'quest') (made[date] ??= []).push({ source, id, get hour() { return new Date(g.awards[k]!.at).getHours(); } });
    }
    l = { made, cares: careByDay(g, ''), active: Object.keys(made).sort() };
    if (Object.isFrozen(g.awards)) ledgers.set(g.awards, l);
  }
  return l;
}

/** A read-only view of the data with the questions that quests, challenges and seals ask. */
export function openBook(d: AppData, today: ISODate) {
  const { made, cares, active } = readLedger(d.garden);
  const used = caresIn(d);
  const care = (date: ISODate) => cares[date] ?? NO_CARE;
  return {
    d,
    today,
    used,
    care,
    monday: weekDates(today, 'mon')[0]!,
    day: (date: ISODate): Day => d.days[date] ?? NO_DAY,
    week: (monday: ISODate) => d.weeks[monday] ?? NO_WEEK,
    month: (date: ISODate) => d.months[monthKey(date)] ?? NO_MONTH,
    /** Entries that earned something that day, so the anti-exploit limits apply here too. */
    made: (date: ISODate, ...sources: Source[]) => (made[date] ?? []).filter((m) => sources.includes(m.source)),
    balanced: (date: ISODate) => date in cares && isBalanced(d.garden, date, care(date), used),
    /** Days with at least one entry, oldest first. */
    active,
  };
}
export type Book = ReturnType<typeof openBook>;

/**
 * Days in a row. A missed day is a gentle one as long as the month has some left; those taken by hand come
 * out of the same few. A gap that is too long to bridge costs none. Today never breaks a streak.
 */
export function dayStreak(b: Book) {
  const taken: Record<string, number> = {};
  for (const x in b.d.days) if (b.d.days[x]!.gentle) { const m = monthKey(x); taken[m] = (taken[m] ?? 0) + 1; }
  const left = (m: string) => Math.max(0, PLAY.gentlePerMonth - (taken[m] ?? 0));
  /** Missed days that became gentle by themselves. */
  const missed: ISODate[] = [];
  let now = 0;
  let best = 0;
  let previous: ISODate | null = null;
  const bridge = (from: ISODate, to: ISODate) => {
    const gap: ISODate[] = [];
    const need: Record<string, number> = {};
    let n = 0;
    for (let x = from; x < to; x = addDays(x, 1)) {
      if (++n > 40) return false;
      if (!b.day(x).gentle) { const m = monthKey(x); need[m] = (need[m] ?? 0) + 1; gap.push(x); }
    }
    if (Object.entries(need).some(([m, c]) => c > left(m))) return false;
    for (const [m, c] of Object.entries(need)) taken[m] = (taken[m] ?? 0) + c;
    missed.push(...gap);
    return true;
  };
  for (const date of b.active) {
    if (date > b.today) break;
    now = previous === null || bridge(addDays(previous, 1), date) ? now + 1 : 1;
    best = Math.max(best, now);
    previous = date;
  }
  if (previous && previous < b.today && !bridge(addDays(previous, 1), b.today)) now = 0;
  return { now, best, gentleLeft: left(monthKey(b.today)), missed };
}

/** The days as habits see them: a missed day that became gentle pauses them, too. */
export function kindDays(b: Book): AppData['days'] {
  const { missed } = dayStreak(b);
  if (!missed.length) return b.d.days;
  return { ...b.d.days, ...Object.fromEntries(missed.map((x) => [x, { ...b.day(x), gentle: true }])) };
}

/** Three days in a row of low mood or energy, ending today or yesterday when today is still empty. */
export function needsEasy(b: Book) {
  const low = (date: ISODate) => { const c = b.day(date).checkIn; const v = [c.mood, c.energy].filter((x) => x !== undefined); return v.length ? v.some((x) => x! <= PLAY.easy.atMost) : null; };
  const from = low(b.today) === null ? 1 : 0;
  for (let i = from; i < from + PLAY.easy.days; i++) { const x = addDays(b.today, -i); if (x < FIRST_DAY || !low(x)) return false; }
  return true;
}

/** The resource that got the smallest share of its norm over the week before today. */
export function weakest(b: Book, dates = Array.from({ length: PLAY.quests.weakDays }, (_, i) => addDays(b.today, -i - 1))) {
  const { norm } = GROWTH.balanced;
  const share = (k: keyof Care) => dates.reduce((s, x) => s + Math.min(1, b.care(x)[k] / norm[k]), 0);
  return [...b.used].sort((x, y) => share(x) - share(y))[0]!;
}
