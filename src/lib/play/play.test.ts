import { describe, expect, it } from 'vitest';
import { BADGES } from '@/data/badges';
import { CHALLENGES, challengeById } from '@/data/challenges';
import { DECOR } from '@/data/decor';
import { QUESTS, questById } from '@/data/quests';
import { PLAY } from '@/gamification.config';
import { GROWTH } from '@/growth.config';
import { addDays, weekday, type ISODate } from '../dates';
import { award, care } from '../growth';
import type { AppData } from '../model';
import { active, at, change, dayOf, live, planner, range } from './life';
import { dayStreak, kindDays, levelFor, nextGift, openBook, playOn, settle, swapQuest, tickQuest, xpOf } from './index';

const T = '2027-03-10'; // a Wednesday

describe('pools', () => {
  it('have the promised size, unique ids and light quests for slow days', () => {
    expect([QUESTS.length, CHALLENGES.length]).toEqual([60, 30]);
    expect(BADGES.length).toBeGreaterThanOrEqual(40);
    for (const list of [QUESTS, CHALLENGES, BADGES, DECOR]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length);
    for (const c of ['water', 'sun', 'nutrients']) expect(QUESTS.filter((q) => q.care === c)).toHaveLength(20);
    expect(QUESTS.filter((q) => q.easy).length).toBeGreaterThanOrEqual(10);
  });
  it('unlock everything from something that exists, and only looks', () => {
    for (const x of DECOR) {
      if ('badge' in x.from) expect(BADGES.some((b) => b.id === (x.from as { badge: string }).badge), x.id).toBe(true);
      if ('level' in x.from) expect(x.from.level).toBeLessThanOrEqual(PLAY.levels.length);
    }
  });
});

describe('daily quests', () => {
  it('are three, one per resource, the weakest first, and stay the same all day', () => {
    const d = active(range('2027-03-03', 7)); // checked in, but no tasks or habits
    for (const x of range('2027-03-03', 7)) award(d, { source: 'top', id: 'p', date: x }, x, at(x));
    const s = settle(d, T, at(T));
    const q = s.play.quests[T]!;
    expect(q.ids.map((id) => questById(id)!.care)).toEqual(['sun', 'water', 'nutrients']);
    expect(settle(s, T, at(T, 12))).toBe(s);
  });
  it('do not repeat within a week', () => {
    const { d } = live(0.6, 40);
    for (const date of Object.keys(d.play.quests).slice(7)) for (const id of d.play.quests[date]!.ids) for (let i = 1; i <= PLAY.quests.noRepeatDays; i++) expect(d.play.quests[addDays(date, -i)]!.ids).not.toContain(id);
  });
  it('pay once, however often they are ticked, and only the ones that were drawn', () => {
    let d = settle(planner(), T, at(T));
    const id = d.play.quests[T]!.ids[0]!;
    d = change(d, (x) => { for (let i = 0; i < 5; i++) tickQuest(x, id, T, at(T)); for (const q of QUESTS) if (!x.play.quests[T]!.ids.includes(q.id)) tickQuest(x, q.id, T, at(T)); });
    expect(d.play.quests[T]!.done).toEqual([id]);
    expect(Object.keys(d.garden.awards).filter((k) => k.includes(':quest:'))).toHaveLength(1);
    expect(care(d.garden, T)[questById(id)!.care]).toBe(GROWTH.points.quest);
  });
  it('can be swapped once a day for one of the same kind', () => {
    let d = settle(planner(), T, at(T));
    const [a, b] = d.play.quests[T]!.ids;
    d = change(d, (x) => { swapQuest(x, a!, T); swapQuest(x, b!, T); });
    const now = d.play.quests[T]!.ids;
    expect(now[0]).not.toBe(a);
    expect(questById(now[0]!)!.care).toBe(questById(a!)!.care);
    expect(now[1]).toBe(b);
  });
  it('see for themselves what was done, and stay done after unticking', () => {
    let d = settle(planner(), T, at(T));
    d = change(d, (x) => { x.play.quests[T]!.ids = ['mood', 'topone', 'stampone']; dayOf(x, T).checkIn.mood = 3; });
    d = settle(d, T, at(T));
    expect(d.play.quests[T]!.done).toEqual(['mood']);
    d = settle(change(d, (x) => { delete x.days[T]!.checkIn.mood; }), T, at(T));
    expect(d.play.quests[T]!.done).toEqual(['mood']);
  });
  it('leave hidden sections alone, also when a section is hidden later', () => {
    let d = settle(planner(), T, at(T));
    d = settle(change(d, (x) => { x.play.quests[T]!.ids = ['mood', 'topone', 'stampone']; x.settings.hidden = ['habits', 'wellbeing', 'week', 'month']; }), T, at(T));
    expect(d.play.quests[T]!.ids).toHaveLength(3);
    for (const id of d.play.quests[T]!.ids) expect(questById(id)!.needs).toBeUndefined();
  });
});

describe('streaks with mercy', () => {
  const s = (dates: ISODate[], today: ISODate, d?: AppData) => dayStreak(openBook(active(dates, d), today));
  const m = (...n: number[]) => n.map((x) => `2027-03-${String(x).padStart(2, '0')}`);
  it('uses four gentle days a month by itself', () => {
    expect(s(m(1, 2, 4, 5, 7, 8, 10, 12), '2027-03-12')).toMatchObject({ now: 8, best: 8, gentleLeft: 0, missed: m(3, 6, 9, 11) });
    expect(s(m(1, 2, 4, 5, 7, 8, 10, 12, 14), '2027-03-14')).toMatchObject({ now: 1, best: 8, gentleLeft: 0 });
  });
  it('gives the days back when a pause was too long anyway', () => {
    expect(s(m(1, 2, 3), '2027-03-09')).toMatchObject({ now: 0, best: 3, gentleLeft: 4, missed: [] });
    expect(s(m(1, 2, 3, 9), '2027-03-09')).toMatchObject({ now: 1, best: 3, gentleLeft: 4 });
  });
  it('does not break on an open today and starts each month with new gentle days', () => {
    expect(s(m(1, 2), '2027-03-03').now).toBe(2);
    expect(s(['2027-03-27', '2027-04-02', '2027-04-06'], '2027-04-06')).toMatchObject({ now: 3, best: 3, gentleLeft: 0 });
  });
  it('counts the days taken by hand among the same four', () => {
    const paused = () => { const d = planner(); for (const x of m(2, 3)) dayOf(d, x).gentle = true; return d; };
    expect(s(m(1, 4, 7), '2027-03-07', paused())).toMatchObject({ now: 3, best: 3, gentleLeft: 0, missed: m(5, 6) });
    expect(s(m(1, 4, 8), '2027-03-08', paused())).toMatchObject({ now: 1, best: 2 });
  });
  it('pauses the habits on a missed day as well', () => {
    const d = active(m(1, 2, 4));
    expect(Object.keys(kindDays(openBook(d, '2027-03-04'))).filter((x) => kindDays(openBook(d, '2027-03-04'))[x]!.gentle)).toEqual(m(3));
  });
});

describe('Low-energy mode', () => {
  const low = (dates: ISODate[], d = planner()) => change(d, (x) => { for (const y of dates) dayOf(x, y).checkIn = { mood: 2, energy: 4 }; });
  it('starts after three low days in a row and leaves one light quest', () => {
    expect(settle(low(range('2027-03-08', 2)), T, at(T)).garden.easy).toEqual([]);
    const d = settle(low(range('2027-03-08', 3)), T, at(T));
    expect(d.garden.easy).toEqual([T]);
    expect(d.play.quests[T]!.ids).toHaveLength(1);
    expect(questById(d.play.quests[T]!.ids[0]!)!.easy).toBe(true);
  });
  it('carries on the next morning and ends with a better day', () => {
    const d = low(range('2027-03-07', 3));
    expect(settle(d, T, at(T)).garden.easy).toEqual([T]);
    expect(settle(change(d, (x) => { dayOf(x, T).checkIn = { mood: 4, energy: 4 }; }), T, at(T)).garden.easy).toEqual([]);
  });
  it('shortens a list that was already drawn, but keeps what is done', () => {
    let d = settle(low(range('2027-03-08', 2)), T, at(T));
    const id = d.play.quests[T]!.ids[1]!;
    d = change(d, (x) => tickQuest(x, id, T, at(T)));
    d = settle(low([T], d), T, at(T));
    expect(d.play.quests[T]!.ids).toEqual([id]);
  });
});

describe('weekly challenge', () => {
  it('is always possible in the days that are left', () => {
    for (const today of range('2027-01-01', 365)) {
      const c = settle(planner(), today, at(today)).play.challenges;
      const [monday, x] = Object.entries(c)[0]!;
      expect(challengeById(x.id)!.days).toBeLessThanOrEqual(Math.min(7 - weekday(today), 1 + Math.round((Date.UTC(2027, 11, 31) - Date.parse(today)) / 864e5)));
      expect(weekday(monday)).toBe(0);
    }
  });
  it('brings the flower of the month, once, and never two of the same', () => {
    let d = settle(planner(), T, at(T));
    d = change(d, (x) => { x.play.challenges['2027-03-08'] = { id: 'glasses' }; for (const y of range('2027-03-07', 4)) dayOf(x, y).checkIn.water = 6; });
    d = settle(d, T, at(T));
    expect(d.play.challenges['2027-03-08']!.doneOn).toBeUndefined(); // Sunday belongs to the week before
    const S = '2027-03-11';
    d = settle(change(d, (x) => { dayOf(x, S).checkIn.water = 6; }), S, at(S));
    expect(d.play.challenges['2027-03-08']).toEqual({ id: 'glasses', doneOn: S, gift: 'peachdaffodil' });
    expect(nextGift(d.play, 3)!.id).not.toBe('peachdaffodil');
    expect(settle(d, S, at(S, 20))).toBe(d);
  });
});

describe('limits', () => {
  it('count no more than the daily number of entries for experience', () => {
    const d = planner();
    for (let i = 0; i < 40; i++) for (const source of ['top', 'task', 'habit', 'checkin'] as const) award(d, { source, id: `x${i}`, date: T, due: 2 }, T, at(T));
    const { perDay } = GROWTH;
    const { xp } = PLAY;
    expect(xpOf(d)).toBe(perDay.top * xp.top + perDay.task * xp.task + perDay.habit * xp.habit + perDay.checkin * xp.checkin);
    expect(care(d.garden, T).water).toBe(GROWTH.caps.top + GROWTH.caps.task);
  });
  it('rest outside the year and while switched off', () => {
    const d = planner();
    expect(settle(d, '2026-12-24')).toBe(d);
    expect(settle(d, '2028-01-01')).toBe(d);
    for (const o of [{ gamification: false }, { bloom: false }]) { const off = change(d, (x) => Object.assign(x.settings, o)); expect(playOn(off.settings)).toBe(false); expect(settle(off, T)).toBe(off); }
  });
  it('know the level borders', () => {
    expect(PLAY.levels.map((l) => levelFor(l.from))).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(PLAY.levels.slice(1).map((l) => levelFor(l.from - 1))).toEqual([1, 2, 3, 4, 5, 6]);
  });
});
