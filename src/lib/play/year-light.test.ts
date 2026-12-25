import { expect, it } from 'vitest';
import { xpOf } from './index';
import { live } from './life';

const { d, levels } = live(0.35);
it('reaches a good level at an easy pace', () => {
  if (process.env.SHOW) process.stderr.write(`light: level ${levels.at(-1)}, xp ${xpOf(d)}, seals ${Object.keys(d.play.badges).length}, owned ${d.play.owned.length}, challenges ${Object.values(d.play.challenges).filter((c) => c.doneOn).length}\n`);
  expect(levels.at(-1)).toBeGreaterThanOrEqual(5);
  expect(Object.keys(d.play.badges).length).toBeGreaterThan(12);
  expect(d.play.golden).toEqual([]);
});
