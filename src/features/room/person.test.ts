import { describe, expect, it } from 'vitest';
import { GLASSES, HAIRS, OUTFITS, SHAPES, type Me } from '@/lib/model';
import { route } from './moves';
import { FEET } from './things';
import { personShape } from './person';

const me: Me = { shape: 'neutral', skin: 3, hair: 'bob', hairColor: 'brown', eyes: 'brown', outfit: 'shirt', glasses: 'none' };

describe('the figure', () => {
  it('is whole in every shape, hairstyle, outfit and pair of glasses', () => {
    const all: Me[] = [...SHAPES.map((shape) => ({ ...me, shape })), ...HAIRS.map((hair) => ({ ...me, hair })), ...OUTFITS.map((outfit) => ({ ...me, outfit })), ...GLASSES.map((glasses) => ({ ...me, glasses }))];
    for (const one of all) {
      const g = personShape(one);
      const [p, w] = [g.getAttribute('position'), g.getAttribute('skinWeight')];
      const what = JSON.stringify(one);
      expect(p.array.every(Number.isFinite), what).toBe(true);
      expect(g.getAttribute('normal').array.every(Number.isFinite), what).toBe(true);
      expect(p.count / 3, what).toBeLessThan(40_000);
      let off = 0;
      for (let i = 0; i < w.count; i++) off = Math.max(off, Math.abs(w.getX(i) + w.getY(i) + w.getZ(i) + w.getW(i) - 1));
      expect(off, what).toBeLessThan(0.001);
    }
  });
});

describe('the way through the room', () => {
  const spots = { rug: [0.4, 0.86], mirror: [-1.72, 2.62], desk: [0.06, -1.62], flowers: [-1.8, 0.82], chair: [1.67, 0.93] } as Record<string, [number, number]>;
  const things: [number, number][] = [[-1.45, 1.35], [0.62, -0.42], [-0.6, 0.36], [2.5, -0.95], [1.62, -1.32], ...Object.values(FEET).flat()];
  for (const [a, from] of Object.entries(spots)) for (const [b, to] of Object.entries(spots)) if (a !== b) it(`leads from the ${a} to the ${b} without crossing the bed, even in a full room`, () => {
    const way = route(from, to, things);
    expect(way[0]).toEqual(from);
    expect(way.at(-1)).toEqual(to);
    way.slice(1).forEach((q, i) => {
      const p = way[i]!;
      for (let k = 0; k <= 1; k += 0.05) {
        const [x, z] = [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
        expect(x < -0.7 && z < 0.02).toBe(false);
        for (const [tx, tz] of things) if (Math.min(Math.hypot(tx - from[0], tz - from[1]), Math.hypot(tx - to[0], tz - to[1])) > 0.9) expect(Math.hypot(x - tx, z - tz)).toBeGreaterThan(0.3);
      }
    });
  });
});
