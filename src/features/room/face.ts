import type { Me } from '@/lib/model';
import { Body, headOf, on, smooth, type Tint } from './body';
import type { Vec } from './shapes';

/** Things that lie on the face for a while. They follow the shape of the head. */
const patch = (shape: Me['shape'], [top, low]: [number, number], wide: (y: number) => number, lift: (x: number, y: number) => number, tint: Tint) => {
  const skull = headOf(shape);
  const [rows, cols] = [20, 26];
  const points: Vec[] = [];
  for (let r = 0; r <= rows; r++) for (let i = 0; i <= cols; i++) {
    const y = top - ((top - low) * r) / rows;
    const x = (i / cols) * 2 * wide(y) - wide(y);
    const rim = 1 - Math.max(Math.abs((i / cols) * 2 - 1), Math.abs((r / rows) * 2 - 1)) ** 8;
    points.push([x, y, on(skull, y, x) - 0.002 + lift(x, y) * rim]);
  }
  return new Body().grid(points, cols + 1, tint, () => [['head', 1]], true);
};

/** A pale clay mask, with two slices of cucumber. */
export function faceCream(shape: Me['shape']) {
  const b = patch(shape, [2.545, 2.236], (y) => 0.138 * Math.sqrt(Math.max(0.02, 1 - ((y - 2.405) / 0.185) ** 2)), (x, y) => 0.012 + 0.024 * Math.exp(-((x / 0.012) ** 2) - ((y - 2.355) / 0.036) ** 2), (x, y) => (Math.hypot(x / 0.04, (y - 2.284) / 0.02) < 1 ? '#c98a8a' : '#d5dfc6'));
  return b.hard('head', (c) => { for (const s of [-1, 1]) { const x = s * 0.067; const f = on(headOf(shape), 2.4, x) + 0.022; const turn: Vec = [Math.PI / 2, 0, -s * 0.36]; c.tube(0.041, 0.041, 0.01, '#7d9b57', [x, 2.402, f], { turn, sides: 22 }).tube(0.036, 0.036, 0.012, '#dfe9bd', [x, 2.402, f], { turn, sides: 22 }); } }).fire();
}

/** Silk over the eyes. */
export function sleepMask(shape: Me['shape']) {
  return patch(shape, [2.452, 2.352], (y) => 0.152 - 0.012 * smooth(2.4, 2.35, y), (x, y) => 0.024 - 0.012 * Math.exp(-((x / 0.02) ** 2)) * smooth(2.39, 2.355, y), (x, y) => (Math.abs(y - 2.402) > 0.043 || Math.abs(x) > 0.146 ? '#e6cfc4' : '#6b2f49')).fire();
}
