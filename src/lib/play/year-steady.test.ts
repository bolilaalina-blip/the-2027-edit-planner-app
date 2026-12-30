import { afterAll, expect, it, vi } from 'vitest';
import { stageOf } from '../growth';
import { fromBackup, toBackup } from '../storage/backup';
import { settle, xpOf } from './index';
import { at, change, live } from './life';

// Some quests are only offered before noon, so the result must not depend on when the tests run
vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 1, 15) });
afterAll(() => { vi.useRealTimers(); });
const { d, levels } = live(0.75);
const END = '2027-12-31';

it('climbs through all seven levels in the course of the year', () => {
  const first = (l: number) => levels.indexOf(l) + 1;
  if (process.env.SHOW) process.stderr.write(`steady: days to level ${[2, 3, 4, 5, 6, 7].map(first)}, xp ${xpOf(d)}, golden ${d.play.golden.length}, seals ${Object.keys(d.play.badges).length}, owned ${d.play.owned.length}, challenges ${Object.values(d.play.challenges).filter((c) => c.doneOn).length}\n`);
  expect(first(2)).toBeLessThan(7);
  expect(first(7)).toBeGreaterThan(240);
  expect(levels.at(-1)).toBe(7);
  expect(levels.every((l, i) => !i || l >= levels[i - 1]!)).toBe(true);
});
it('gives some golden blooms, but not every month', () => {
  expect(d.play.golden.length).toBeGreaterThanOrEqual(2);
  expect(d.play.golden.length).toBeLessThan(11);
  for (const m of d.play.golden) expect(stageOf(d.garden, m)).toBe(5);
});
it('takes nothing back when entries are deleted', () => {
  const wiped = settle(change(d, (x) => { x.days = {}; x.tasks = []; x.habits = []; }), END, at(END));
  expect(wiped.play.level).toBe(d.play.level);
  expect(wiped.play.badges).toMatchObject(d.play.badges);
  expect(xpOf(wiped)).toBeGreaterThanOrEqual(xpOf(d));
});
it('survives a backup and settles to the same thing', () => {
  const back = fromBackup(toBackup(d, END)).data;
  expect(back).toEqual(d);
  expect(settle(back, END, at(END, 22))).toBe(back);
});
