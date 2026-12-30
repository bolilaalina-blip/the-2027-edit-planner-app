import { BufferAttribute, BufferGeometry, Color, Float32BufferAttribute, Uint16BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Me } from '@/lib/model';
import { Clay, type Vec } from './shapes';

/**
 * The body of the figure in the room: long legs, a small waist and a slightly large head, like a fashion doll. It stands at 0, 0 with its arms down and looks towards +z; +x is its
 * left. Limbs are one skin with weights on the bones, so elbows, knees and skirts bend softly.
 */
export const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'] as const;
export type Bone = (typeof BONES)[number];
const at = Object.fromEntries(BONES.map((b, i) => [b, i])) as Record<Bone, number>;
export const PARENT: Record<Bone, Bone | null> = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', armL: 'chest', foreL: 'armL', handL: 'foreL', armR: 'chest', foreR: 'armR', handR: 'foreR', legL: 'hips', shinL: 'legL', footL: 'shinL', legR: 'hips', shinR: 'legR', footR: 'shinR' };
/** Joint heights. Arms and legs use the same numbers when they reach for something. */
export const Y = { hips: 1.32, spine: 1.5, chest: 1.76, neck: 2.11, head: 2.21, arm: 2.01, fore: 1.62, hand: 1.24, leg: 1.3, shin: 0.69, foot: 0.09 };
export const SHOULDER: Record<Me['shape'], number> = { girl: 0.168, neutral: 0.184, boy: 0.211 };
export const jointsOf = (shape: Me['shape']): Record<Bone, Vec> => {
  const s = SHOULDER[shape];
  const side = (k: number) => ({ arm: [k * s, Y.arm, 0], fore: [k * s, Y.fore, 0], hand: [k * s, Y.hand, 0], leg: [k * 0.1, Y.leg, 0], shin: [k * 0.1, Y.shin, 0], foot: [k * 0.1, Y.foot, 0] }) as Record<string, Vec>;
  const [l, r] = [side(1), side(-1)];
  return { hips: [0, Y.hips, 0], spine: [0, Y.spine, 0], chest: [0, Y.chest, 0], neck: [0, Y.neck, -0.01], head: [0, Y.head, 0], armL: l.arm!, foreL: l.fore!, handL: l.hand!, legL: l.leg!, shinL: l.shin!, footL: l.foot!, armR: r.arm!, foreR: r.fore!, handR: r.hand!, legR: r.leg!, shinR: r.shin!, footR: r.foot! };
};

export const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const blend = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`;

export type Weights = [Bone, number][];
export type Weigh = (x: number, y: number, z: number) => Weights;
export type Tint = string | ((x: number, y: number, z: number) => string);
/** Height, half width, half depth, and how far the middle is moved sideways and forward. */
export type Ring = [y: number, rx: number, rz: number, cx?: number, cz?: number];

type Edge = number | ((a: number) => number);
export interface Wrap { rings: Ring[]; neck: Edge; hem: Edge; tint: Tint; weigh: Weigh; gap?: (y: number) => number; fold?: (a: number, y: number) => number; thick?: number; sides?: number; rows?: number }
/** How far forward the front of a stack of rings is at this place. */
export const on = (rings: Ring[], y: number, x = 0) => { const [, rx, rz, , cz = 0] = ringAt(rings, y); return cz + rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)); };

export class Body {
  private list: BufferGeometry[] = [];

  private keep(g: BufferGeometry, weigh: Weigh) {
    const p = g.getAttribute('position');
    const heads: number[] = [];
    const index: number[] = [];
    const weight: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const w = weigh(p.getX(i), p.getY(i), p.getZ(i)).filter((x) => x[1] > 0.001).slice(0, 4);
      const sum = w.reduce((n, x) => n + x[1], 0);
      heads.push((w.find((x) => x[0] === 'head')?.[1] ?? 0) / sum);
      for (let k = 0; k < 4; k++) { index.push(w[k] ? at[w[k]![0]] : 0); weight.push(w[k] ? w[k]![1] / sum : 0); }
    }
    // Everything on the head is a little larger than life, seen from the top of the neck
    heads.forEach((k, i) => { if (k) { const by = 1 + 0.15 * k; p.setXYZ(i, p.getX(i) * by, 2.2 + (p.getY(i) - 2.2) * by, p.getZ(i) * by); } });
    g.setAttribute('skinIndex', new Uint16BufferAttribute(index, 4));
    g.setAttribute('skinWeight', new Float32BufferAttribute(weight, 4));
    this.list.push(g);
  }
  /** Things that do not bend. */
  hard(bone: Bone, make: (c: Clay) => void) { const c = new Clay(); make(c); this.keep(c.fire(), () => [[bone, 1]]); return this; }
  /** A grid of points, `wide` of them around, closed into a tube unless it is a flat patch. */
  grid(points: Vec[], wide: number, tint: Tint, weigh: Weigh, flat = false) {
    const rows = points.length / wide;
    const index: number[] = [];
    for (let r = 0; r < rows - 1; r++) for (let i = 0; i < wide - (flat ? 1 : 0); i++) { const [a, b, c, d] = [r * wide + i, r * wide + ((i + 1) % wide), (r + 1) * wide + i, (r + 1) * wide + ((i + 1) % wide)]; index.push(a, c, b, b, c, d); }
    const g = new BufferGeometry();
    g.setAttribute('position', new Float32BufferAttribute(points.flat(), 3));
    g.setIndex(index);
    g.computeVertexNormals();
    const colors = new Float32Array(points.length * 3);
    const c = new Color();
    points.forEach((p, i) => c.set(typeof tint === 'string' ? tint : tint(...p)).toArray(colors, i * 3));
    g.setAttribute('color', new BufferAttribute(colors, 3));
    this.keep(g.toNonIndexed(), weigh);
    g.dispose();
    return this;
  }
  /** Rings from the top down. The ends are closed. */
  limb(rings: Ring[], tint: Tint, weigh: Weigh, sides = 18) {
    const all = [[rings[0]![0], 0.001, 0.001, rings[0]![3], rings[0]![4]] as Ring, ...rings, [rings.at(-1)![0], 0.001, 0.001, rings.at(-1)![3], rings.at(-1)![4]] as Ring];
    return this.grid(all.flatMap(([y, rx, rz, cx = 0, cz = 0]) => Array.from({ length: sides }, (_, i): Vec => { const a = (i / sides) * Math.PI * 2; return [cx + Math.sin(a) * rx, y, cz + Math.cos(a) * rz]; })), sides, tint, weigh);
  }
  /**
   * A piece of clothing around the trunk. `neck` and `hem` are heights that may change with the direction (0 is the front),
   * so a deep V and a dipped hem are both easy. With `gap` it stays open in front, and then it has a lining.
   */
  wrap({ rings, neck, hem, tint, weigh, gap, fold, thick = 0.012, sides = 44, rows = 20 }: Wrap) {
    const y = (v: Edge, a: number) => (typeof v === 'number' ? v : v(a));
    const put = (u: number, t: number, less: number): Vec => {
      const flat = (u > 0.5 ? u - 1 : u) * Math.PI * 2;
      const h = y(neck, flat) + (y(hem, flat) - y(neck, flat)) * t;
      const g = gap?.(h) ?? 0;
      const a = g + u * (Math.PI * 2 - g * 2);
      const [, rx, rz, , cz = 0] = ringAt(rings, h);
      const k = 1 + (fold?.(a, h) ?? 0);
      return [Math.sin(a) * (rx * k - less), h, cz + Math.cos(a) * (rz * k - less)];
    };
    const all: Vec[] = [];
    if (gap) {
      const us = Array.from({ length: sides + 1 }, (_, i) => i / sides);
      const row = (t: number, a: number, c: number) => { for (const u of us) all.push(put(u, t, a)); for (const u of [...us].reverse()) all.push(put(u, t, c)); };
      row(0, thick / 2, thick / 2);
      for (let r = 0; r <= rows; r++) row(r / rows, 0, thick);
      row(1, thick / 2, thick / 2);
      return this.grid(all, us.length * 2, tint, weigh);
    }
    const row = (t: number, less: number) => { for (let i = 0; i < sides; i++) all.push(put(i / sides, t, less)); };
    row(0.04, thick * 1.8); row(0, thick);
    for (let r = 0; r <= rows; r++) row(r / rows, 0);
    row(1, thick); row(0.95, thick * 1.8);
    return this.grid(all, sides, tint, weigh);
  }
  /** A flat piece lying on a garment: lapels, collars, pockets. Every row is a height and where it starts and ends. */
  patch(rings: Ring[], side: number, line: [y: number, from: number, to: number][], tint: Tint, weigh: Weigh, lift = 0.012) {
    const rows = 12;
    const lifts = [0, 1, 1.1, 1, 0];
    const cols = [0, 0.06, 0.5, 0.94, 1];
    const all: Vec[] = [];
    for (let r = 0; r <= rows; r++) {
      const p = (r / rows) * (line.length - 1);
      const [i, t] = [Math.min(line.length - 2, Math.floor(p)), p - Math.min(line.length - 2, Math.floor(p))];
      const [h, a, c] = [0, 1, 2].map((k) => mix(line[i]![k]!, line[i + 1]![k]!, t)) as [number, number, number];
      const row = cols.map((k, n): Vec => { const x = side * mix(a, c, k); return [x, h, on(rings, h, x) + lift * lifts[n]! * (r === 0 || r === rows ? 0.2 : 1)]; });
      all.push(...(side > 0 ? row : row.reverse()));
    }
    return this.grid(all, cols.length, tint, weigh, true);
  }
  fire() { const g = mergeGeometries(this.list)!; for (const x of this.list) x.dispose(); return g; }
}

export const trunk: Weigh = (_x, y) => { const s = smooth(1.42, 1.6, y); const c = smooth(1.66, 1.84, y); return [['hips', 1 - s], ['spine', s * (1 - c)], ['chest', c]]; };
export const joint = (a: Bone, b: Bone, y: number, soft = 0.07): Weigh => (_x, h) => { const t = smooth(y - soft, y + soft, h); return [[a, t], [b, 1 - t]]; };
export const LEFT = [['L', 1], ['R', -1]] as const;
/** Cloth between the legs belongs to both of them. */
export const cloth: Weigh = (x, y) => {
  const l = smooth(-0.14, 0.14, x);
  const up = smooth(1.08, 1.34, y);
  const low = (1 - smooth(0.58, 0.8, y)) * 0.92;
  return up > 0.5 ? [['hips', up], ['legL', (1 - up) * l], ['legR', (1 - up) * (1 - l)]] : [...(up > 0 ? [['hips', up]] as Weights : []), ['legL', (1 - up) * l * (1 - low)], ['legR', (1 - up) * (1 - l) * (1 - low)], ...(up > 0 ? [] : [['shinL', l * low], ['shinR', (1 - l) * low]] as Weights)];
};

export const TORSO: Record<Me['shape'], Ring[]> = {
  girl: [[2.125, 0.05, 0.051, 0, -0.012], [2.1, 0.064, 0.061, 0, -0.012], [2.08, 0.108, 0.07, 0, -0.01], [2.055, 0.164, 0.076, 0, -0.006], [2.03, 0.176, 0.087, 0, -0.003], [2.0, 0.176, 0.098], [1.92, 0.174, 0.117, 0, 0.01], [1.84, 0.167, 0.13, 0, 0.018], [1.76, 0.153, 0.118, 0, 0.011], [1.68, 0.136, 0.099], [1.59, 0.126, 0.091], [1.5, 0.142, 0.101], [1.41, 0.174, 0.121, 0, -0.008], [1.32, 0.192, 0.135, 0, -0.014], [1.24, 0.182, 0.122, 0, -0.012], [1.18, 0.14, 0.085], [1.14, 0.09, 0.05], [1.12, 0.05, 0.03]],
  neutral: [[2.13, 0.054, 0.055, 0, -0.012], [2.105, 0.07, 0.066, 0, -0.012], [2.084, 0.118, 0.075, 0, -0.01], [2.057, 0.18, 0.081, 0, -0.006], [2.03, 0.192, 0.092, 0, -0.003], [2.0, 0.192, 0.103], [1.92, 0.188, 0.117, 0, 0.006], [1.84, 0.179, 0.122, 0, 0.01], [1.76, 0.167, 0.115, 0, 0.006], [1.68, 0.154, 0.105], [1.59, 0.146, 0.1], [1.5, 0.154, 0.106], [1.41, 0.172, 0.118, 0, -0.004], [1.32, 0.183, 0.129, 0, -0.01], [1.24, 0.175, 0.119, 0, -0.01], [1.18, 0.14, 0.085], [1.14, 0.09, 0.05], [1.12, 0.05, 0.03]],
  boy: [[2.14, 0.061, 0.062, 0, -0.012], [2.115, 0.08, 0.075, 0, -0.012], [2.092, 0.134, 0.084, 0, -0.01], [2.062, 0.206, 0.09, 0, -0.006], [2.03, 0.22, 0.102, 0, -0.003], [2.0, 0.22, 0.114], [1.92, 0.214, 0.127, 0, 0.006], [1.84, 0.202, 0.128, 0, 0.008], [1.76, 0.188, 0.121, 0, 0.004], [1.68, 0.173, 0.114], [1.59, 0.163, 0.109], [1.5, 0.162, 0.111], [1.41, 0.168, 0.117], [1.32, 0.175, 0.125, 0, -0.008], [1.24, 0.17, 0.117, 0, -0.008], [1.18, 0.138, 0.085], [1.14, 0.09, 0.05], [1.12, 0.05, 0.03]],
};
export const grow = (rings: Ring[], by: number, from = 9, to = 0): Ring[] => rings.filter((r) => r[0] <= from && r[0] >= to).map(([y, a, b, c, d]) => [y, a + by, b + by, c, d]);
export const ringAt = (rings: Ring[], y: number): Ring => { const i = Math.max(1, rings.findIndex((r) => r[0] <= y)); const [a, b] = [rings[i - 1]!, rings[i]!]; const t = Math.min(1, Math.max(0, (a[0] - y) / (a[0] - b[0]))); return [y, mix(a[1], b[1], t), mix(a[2], b[2], t), 0, mix(a[4] ?? 0, b[4] ?? 0, t)]; };
/** Cuts a stack of rings at exact heights. */
export const slice = (rings: Ring[], top: number, end: number, by = 0): Ring[] => grow([ringAt(rings, top), ...rings.filter((r) => r[0] < top - 0.005 && r[0] > end + 0.005), ringAt(rings, end)], by);

export const headOf = (shape: Me['shape']): Ring[] => {
  const jaw = shape === 'boy' ? 1.08 : shape === 'neutral' ? 0.97 : 0.9;
  return [[2.64, 0.05, 0.055, 0, -0.012], [2.622, 0.09, 0.1, 0, -0.014], [2.585, 0.13, 0.145, 0, -0.014], [2.53, 0.156, 0.174, 0, -0.012], [2.46, 0.166, 0.184, 0, -0.008], [2.39, 0.163, 0.179, 0, -0.002], [2.34, 0.153 * Math.sqrt(jaw), 0.168, 0, 0.006], [2.29, 0.133 * jaw, 0.148, 0, 0.02], [2.25, 0.106 * jaw, 0.118, 0, 0.042], [2.222, 0.076 * jaw, 0.084, 0, 0.066], [2.205, 0.04 * jaw, 0.045, 0, 0.09]];
};
export const LEG: Ring[] = [[1.36, 0.07, 0.092, 0, -0.012], [1.27, 0.09, 0.121, 0, -0.008], [1.15, 0.088, 0.103, 0, -0.003], [1.0, 0.077, 0.084], [0.85, 0.064, 0.069], [0.74, 0.053, 0.057, 0, 0.004], [0.67, 0.049, 0.053, 0, 0.002], [0.58, 0.052, 0.058, 0, -0.012], [0.48, 0.051, 0.057, 0, -0.016], [0.36, 0.041, 0.046, 0, -0.01], [0.24, 0.031, 0.036, 0, -0.004], [0.1, 0.028, 0.034], [0.06, 0.028, 0.034]];
export const ARM: Ring[] = [[2.056, 0.012, 0.014], [2.05, 0.027, 0.03], [2.036, 0.04, 0.044], [2.01, 0.049, 0.053], [1.97, 0.052, 0.055], [1.9, 0.048, 0.051], [1.82, 0.044, 0.047], [1.7, 0.038, 0.041], [1.62, 0.035, 0.039], [1.52, 0.036, 0.039], [1.4, 0.031, 0.034], [1.24, 0.023, 0.027]];
export const move = (rings: Ring[], x: number, by = 0): Ring[] => rings.map(([y, a, b, , d]) => [y, a + by, b + by, x, d]);
