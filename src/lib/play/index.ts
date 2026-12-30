import { produce } from 'immer';
import { BADGES, factsOf } from '@/data/badges';
import { CHALLENGES, challengeById } from '@/data/challenges';
import { DECOR, decorById, type Decor } from '@/data/decor';
import { QUESTS, isPossible, questById, type Quest } from '@/data/quests';
import { PLAY } from '@/gamification.config';
import { addDays, diffDays, inYear, monthKey, parts, weekDates, type ISODate } from '../dates';
import { ALL_CARE, award, keysOf, monthDays, type Care, type Source } from '../growth';
import type { AppData, Play, Settings } from '../model';
import { dayStreak, needsEasy, openBook, weakest, type Book } from './book';

export { dayStreak, kindDays, needsEasy, openBook, weakest } from './book';

/** Without the flowers there is nothing to play with, so both switches count. */
export const playOn = (s: Settings) => s.bloom && s.gamification;

/** Experience is worked out from things that are never taken away, so it cannot drop or count twice. */
export function xpOf(d: AppData) {
  const { xp } = PLAY;
  let total = 0;
  for (const k of keysOf(d.garden)) total += xp[k.split(':')[1] as Source] ?? 0;
  total += Object.values(d.play.challenges).filter((c) => c.doneOn).length * xp.challenge;
  for (const g of Object.values(d.garden.grafts)) total += xp[g.kind];
  return total + Object.keys(d.play.badges).length * xp.badge + d.play.golden.length * xp.golden;
}
export const levelFor = (xp: number) => PLAY.levels.reduce((n, l, i) => (xp >= l.from ? i + 1 : n), 1);
export const levelName = (level: number) => PLAY.levels[level - 1]!.name;

/** A steady choice: the same day always gives the same answer. */
export function pick<T>(list: T[], seed: string): T | undefined {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return list[((h ^ (h >>> 13)) >>> 0) % (list.length || 1)];
}

const fits = (b: Book, q: Quest) => isPossible(b, q) && (q.when?.(b) ?? true);

/** One quest for `care`: not a recent one, not already done, and possible today. */
function draw(b: Book, care: keyof Care, not: string[], seed: string, easy = false) {
  const recent = new Set(not);
  for (let i = 1; i <= PLAY.quests.noRepeatDays; i++) b.d.play.quests[addDays(b.today, -i)]?.ids.forEach((id) => recent.add(id));
  const open = QUESTS.filter((q) => (easy ? q.easy : q.care === care) && !not.includes(q.id) && fits(b, q) && !q.done?.(b));
  const fresh = open.filter((q) => !recent.has(q.id));
  return pick(fresh.length ? fresh : open, `${b.today}${care}${seed}`)?.id;
}

export function drawQuests(b: Book, easy: boolean): string[] {
  const weak = weakest(b);
  if (easy) return [draw(b, weak, [], 'easy', true)].filter((x) => x !== undefined);
  const ids: string[] = [];
  for (const care of [weak, ...ALL_CARE.filter((k) => k !== weak)]) {
    const id = draw(b, care, ids, '');
    if (id) ids.push(id);
  }
  return ids;
}

/** Trades one open quest for another of the same kind, once a day. */
export function swapQuest(d: AppData, id: string, today: ISODate) {
  const day = d.play.quests[today];
  const q = questById(id);
  if (!day || !q || day.swaps >= PLAY.quests.swaps || day.done.includes(id)) return;
  const next = draw(openBook(d, today), q.care, day.ids, `swap${id}`, d.garden.easy.includes(today));
  if (!next) return;
  day.ids[day.ids.indexOf(id)] = next;
  day.swaps++;
}

/** Quests that the planner cannot see for itself are ticked by hand. */
export function tickQuest(d: AppData, id: string, today: ISODate, now = Date.now()) {
  const day = d.play.quests[today];
  if (!day?.ids.includes(id) || day.done.includes(id)) return;
  day.done.push(id);
  award(d, { source: 'quest', id: `${questById(id)!.care}-${id}`, date: today }, today, now);
}

const weekSoFar = (monday: ISODate, today: ISODate) => weekDates(monday, 'mon').filter((x) => inYear(x) && x <= today);
export function challengeCount(b: Book, monday: ISODate) {
  const c = challengeById(b.d.play.challenges[monday]?.id ?? '');
  const week = weekSoFar(monday, b.today);
  return c && week.length ? Math.min(c.goal, c.count(b, week)) : 0;
}

/** The decoration this week's challenge brings: the flower of the month first, then the others in order. */
export function nextGift(p: Play, month: number): Decor | undefined {
  const open = DECOR.filter((x) => 'challenge' in x.from && !p.owned.includes(x.id));
  return open.find((x) => x.month === month) ?? open[0];
}

function drawChallenge(b: Book) {
  const left = weekDates(b.today, 'mon').filter((x) => inYear(x) && x >= b.today).length;
  const recent = Object.entries(b.d.play.challenges).filter(([k]) => diffDays(k, b.monday) <= PLAY.challengeRestWeeks * 7).map(([, c]) => c.id);
  const week = weekSoFar(b.monday, b.today);
  const open = CHALLENGES.filter((c) => c.days <= left && (c.when?.(b) ?? true) && c.count(b, week) < c.goal);
  const fresh = open.filter((c) => !recent.includes(c.id));
  return pick(fresh.length ? fresh : open, `week${b.monday}`)?.id;
}

function step(data: AppData, today: ISODate, now: number): AppData {
  const b = openBook(data, today);
  return produce(data, (d) => {
    const easy = needsEasy(b);
    if (easy && !d.garden.easy.includes(today)) {
      d.garden.easy.push(today);
      const q = d.play.quests[today];
      if (q) q.ids = [...q.done, ...(q.done.length ? [] : drawQuests(b, true))];
    }

    const quests = (d.play.quests[today] ??= { ids: drawQuests(b, easy), done: [], swaps: 0 });
    for (const id of [...quests.ids]) {
      if (quests.done.includes(id)) continue;
      const q = questById(id);
      if (q?.done?.(b)) tickQuest(d, id, today, now);
      // Its section was hidden after it was drawn.
      else if (!q || !isPossible(b, q)) {
        const other = draw(b, q?.care ?? 'water', quests.ids, 'instead', easy);
        quests.ids = quests.ids.flatMap((x) => (x === id ? (other ? [other] : []) : [x]));
      }
    }

    if (!d.play.challenges[b.monday]) { const id = drawChallenge(b); if (id) d.play.challenges[b.monday] = { id }; }
    for (const monday of [b.monday, addDays(b.monday, -7)]) {
      const c = d.play.challenges[monday];
      const goal = c && challengeById(c.id)?.goal;
      if (!c || c.doneOn || !goal || diffDays(addDays(monday, 6), today) > PLAY.graceDays || challengeCount(b, monday) < goal) continue;
      c.doneOn = today;
      const gift = nextGift(d.play, parts(today).m);
      if (gift) { c.gift = gift.id; d.play.owned.push(gift.id); }
    }

    for (const m of new Set([monthKey(today), monthKey(addDays(today, -PLAY.graceDays))])) {
      if (d.garden.stages[m] !== 5 || d.play.golden.includes(m)) continue;
      const balanced = b.active.filter((x) => x.startsWith(m) && b.balanced(x)).length;
      if (balanced >= monthDays(data, `${m}-01`) * PLAY.goldenShare) d.play.golden.push(m);
    }

    d.play.bestStreak = Math.max(d.play.bestStreak, dayStreak(b).best);
    const facts = factsOf(b);
    for (const x of BADGES) if (!d.play.badges[x.id] && x.count(facts) >= x.goal) d.play.badges[x.id] = today;
    d.play.level = Math.max(d.play.level, levelFor(xpOf(d)));
    for (const x of DECOR) {
      if (d.play.owned.includes(x.id)) continue;
      if (('level' in x.from && d.play.level >= x.from.level) || ('badge' in x.from && d.play.badges[x.from.badge])) d.play.owned.push(x.id);
    }
  });
}

/**
 * Brings the garden up to date after any change: draws the day's quests, sees what was fulfilled and
 * hands out what follows from it. Running it again changes nothing.
 */
export function settle(data: AppData, today: ISODate, now = Date.now()): AppData {
  if (!playOn(data.settings) || !inYear(today)) return data;
  let d = data;
  for (let i = 0; i < 6; i++) { const next = step(d, today, now); if (next === d) break; d = next; }
  return d;
}

/** What a month shows: its rare flower and pot when they are owned, and the golden finish. */
export function lookOf(p: Play, month: string) {
  const own = (id: string | undefined) => (id && p.owned.includes(id) ? decorById(id) : undefined);
  return { flower: own(p.wear.flowers[month]), pot: own(p.wear.pots[month])?.id, golden: p.golden.includes(month) };
}

/** Grafts on a month's flower: up to three branches, and one petal for a finished goal. */
export function graftsOf(g: AppData['garden'], month: string) {
  const here = Object.values(g.grafts).filter((x) => x.month === month);
  return { branches: Math.min(PLAY.graftsShown, here.filter((x) => x.kind === 'milestone').length), petal: here.some((x) => x.kind === 'goal') };
}
