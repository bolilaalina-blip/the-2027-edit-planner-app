import { BufferAttribute, BufferGeometry, Color, Float32BufferAttribute, Uint16BufferAttribute } from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { EYE_TONES, HAIR_TONES, SKINS } from '@/data/me';
import type { Me } from '@/lib/model';
import { Clay, type Vec } from './shapes';

/**
 * The figure in the room, about seven heads tall. It stands at 0, 0 with its arms down and looks towards +z; +x is its
 * left. Limbs are one skin with weights on the bones, so elbows, knees and skirts bend softly.
 */
export const BONES = ['hips', 'spine', 'chest', 'neck', 'head', 'armL', 'foreL', 'handL', 'armR', 'foreR', 'handR', 'legL', 'shinL', 'footL', 'legR', 'shinR', 'footR'] as const;
export type Bone = (typeof BONES)[number];
const at = Object.fromEntries(BONES.map((b, i) => [b, i])) as Record<Bone, number>;
export const PARENT: Record<Bone, Bone | null> = { hips: null, spine: 'hips', chest: 'spine', neck: 'chest', head: 'neck', armL: 'chest', foreL: 'armL', handL: 'foreL', armR: 'chest', foreR: 'armR', handR: 'foreR', legL: 'hips', shinL: 'legL', footL: 'shinL', legR: 'hips', shinR: 'legR', footR: 'shinR' };
/** Joint heights. Arms and legs use the same numbers when they reach for something. */
export const Y = { hips: 1.32, spine: 1.5, chest: 1.76, neck: 2.11, head: 2.21, arm: 2.01, fore: 1.62, hand: 1.24, leg: 1.3, shin: 0.69, foot: 0.09 };
const SHOULDER: Record<Me['shape'], number> = { girl: 0.182, neutral: 0.199, boy: 0.226 };
export const jointsOf = (shape: Me['shape']): Record<Bone, Vec> => {
  const s = SHOULDER[shape];
  const side = (k: number) => ({ arm: [k * s, Y.arm, 0], fore: [k * s, Y.fore, 0], hand: [k * s, Y.hand, 0], leg: [k * 0.1, Y.leg, 0], shin: [k * 0.1, Y.shin, 0], foot: [k * 0.1, Y.foot, 0] }) as Record<string, Vec>;
  const [l, r] = [side(1), side(-1)];
  return { hips: [0, Y.hips, 0], spine: [0, Y.spine, 0], chest: [0, Y.chest, 0], neck: [0, Y.neck, -0.01], head: [0, Y.head, 0], armL: l.arm!, foreL: l.fore!, handL: l.hand!, legL: l.leg!, shinL: l.shin!, footL: l.foot!, armR: r.arm!, foreR: r.fore!, handR: r.hand!, legR: r.leg!, shinR: r.shin!, footR: r.foot! };
};

const smooth = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const blend = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`;

type Weights = [Bone, number][];
type Weigh = (x: number, y: number, z: number) => Weights;
type Tint = string | ((x: number, y: number, z: number) => string);
/** Height, half width, half depth, and how far the middle is moved sideways and forward. */
type Ring = [y: number, rx: number, rz: number, cx?: number, cz?: number];

class Body {
  private list: BufferGeometry[] = [];

  private keep(g: BufferGeometry, weigh: Weigh) {
    const p = g.getAttribute('position');
    const index: number[] = [];
    const weight: number[] = [];
    for (let i = 0; i < p.count; i++) {
      const w = weigh(p.getX(i), p.getY(i), p.getZ(i)).filter((x) => x[1] > 0.001).slice(0, 4);
      const sum = w.reduce((n, x) => n + x[1], 0);
      for (let k = 0; k < 4; k++) { index.push(w[k] ? at[w[k]![0]] : 0); weight.push(w[k] ? w[k]![1] / sum : 0); }
    }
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
  fire() { const g = mergeGeometries(this.list)!; for (const x of this.list) x.dispose(); return g; }
}

const trunk: Weigh = (_x, y) => { const s = smooth(1.42, 1.6, y); const c = smooth(1.66, 1.84, y); return [['hips', 1 - s], ['spine', s * (1 - c)], ['chest', c]]; };
const joint = (a: Bone, b: Bone, y: number, soft = 0.07): Weigh => (_x, h) => { const t = smooth(y - soft, y + soft, h); return [[a, t], [b, 1 - t]]; };
const LEFT = [['L', 1], ['R', -1]] as const;
/** Cloth between the legs belongs to both of them. */
const cloth: Weigh = (x, y) => {
  const l = smooth(-0.14, 0.14, x);
  const up = smooth(1.08, 1.34, y);
  const low = (1 - smooth(0.58, 0.8, y)) * 0.92;
  return up > 0.5 ? [['hips', up], ['legL', (1 - up) * l], ['legR', (1 - up) * (1 - l)]] : [...(up > 0 ? [['hips', up]] as Weights : []), ['legL', (1 - up) * l * (1 - low)], ['legR', (1 - up) * (1 - l) * (1 - low)], ...(up > 0 ? [] : [['shinL', l * low], ['shinR', (1 - l) * low]] as Weights)];
};

const TORSO: Record<Me['shape'], Ring[]> = {
  girl: [[2.125, 0.062, 0.062, 0, -0.012], [2.1, 0.078, 0.072, 0, -0.012], [2.075, 0.118, 0.082, 0, -0.01], [2.045, 0.176, 0.092, 0, -0.006], [2.0, 0.194, 0.108], [1.92, 0.192, 0.126, 0, 0.01], [1.84, 0.184, 0.14, 0, 0.018], [1.76, 0.172, 0.13, 0, 0.012], [1.68, 0.157, 0.113, 0, 0.002], [1.59, 0.15, 0.106], [1.5, 0.168, 0.116], [1.41, 0.198, 0.134, 0, -0.008], [1.32, 0.215, 0.148, 0, -0.014], [1.24, 0.207, 0.14, 0, -0.012], [1.17, 0.165, 0.1], [1.13, 0.11, 0.066], [1.1, 0.05, 0.035]],
  neutral: [[2.13, 0.064, 0.064, 0, -0.012], [2.105, 0.082, 0.076, 0, -0.012], [2.08, 0.126, 0.086, 0, -0.01], [2.05, 0.19, 0.097, 0, -0.006], [2.0, 0.21, 0.114], [1.92, 0.206, 0.126, 0, 0.006], [1.84, 0.197, 0.132, 0, 0.01], [1.76, 0.187, 0.126, 0, 0.006], [1.68, 0.177, 0.118], [1.59, 0.17, 0.114], [1.5, 0.177, 0.12], [1.41, 0.194, 0.13, 0, -0.004], [1.32, 0.203, 0.14, 0, -0.01], [1.24, 0.197, 0.134, 0, -0.01], [1.17, 0.165, 0.1], [1.13, 0.11, 0.066], [1.1, 0.05, 0.035]],
  boy: [[2.14, 0.07, 0.07, 0, -0.012], [2.115, 0.092, 0.084, 0, -0.012], [2.09, 0.142, 0.094, 0, -0.01], [2.055, 0.214, 0.106, 0, -0.006], [2.0, 0.237, 0.124], [1.92, 0.232, 0.136, 0, 0.006], [1.84, 0.22, 0.138, 0, 0.008], [1.76, 0.207, 0.132, 0, 0.004], [1.68, 0.194, 0.126], [1.59, 0.185, 0.122], [1.5, 0.184, 0.124], [1.41, 0.188, 0.128], [1.32, 0.193, 0.136, 0, -0.008], [1.24, 0.19, 0.132, 0, -0.008], [1.17, 0.162, 0.1], [1.13, 0.11, 0.066], [1.1, 0.05, 0.035]],
};
const grow = (rings: Ring[], by: number, from = 9, to = 0): Ring[] => rings.filter((r) => r[0] <= from && r[0] >= to).map(([y, a, b, c, d]) => [y, a + by, b + by, c, d]);
const ringAt = (rings: Ring[], y: number): Ring => { const i = Math.max(1, rings.findIndex((r) => r[0] <= y)); const [a, b] = [rings[i - 1]!, rings[i]!]; const t = Math.min(1, Math.max(0, (a[0] - y) / (a[0] - b[0]))); return [y, mix(a[1], b[1], t), mix(a[2], b[2], t), 0, mix(a[4] ?? 0, b[4] ?? 0, t)]; };
/** Cuts a stack of rings at exact heights. */
const slice = (rings: Ring[], top: number, end: number, by = 0): Ring[] => grow([ringAt(rings, top), ...rings.filter((r) => r[0] < top - 0.005 && r[0] > end + 0.005), ringAt(rings, end)], by);

const headOf = (shape: Me['shape']): Ring[] => {
  const jaw = shape === 'boy' ? 1.14 : shape === 'neutral' ? 1.04 : 0.97;
  return [[2.64, 0.05, 0.055, 0, -0.012], [2.622, 0.09, 0.1, 0, -0.014], [2.585, 0.13, 0.145, 0, -0.014], [2.53, 0.156, 0.174, 0, -0.012], [2.46, 0.166, 0.184, 0, -0.008], [2.39, 0.163, 0.179, 0, -0.002], [2.34, 0.153 * Math.sqrt(jaw), 0.168, 0, 0.006], [2.29, 0.133 * jaw, 0.148, 0, 0.02], [2.25, 0.106 * jaw, 0.118, 0, 0.042], [2.222, 0.076 * jaw, 0.084, 0, 0.066], [2.205, 0.04 * jaw, 0.045, 0, 0.09]];
};
const LEG: Ring[] = [[1.27, 0.1, 0.124, 0, -0.004], [1.15, 0.1, 0.114, 0, -0.002], [1.0, 0.09, 0.095], [0.85, 0.076, 0.08], [0.74, 0.064, 0.067, 0, 0.004], [0.67, 0.06, 0.062, 0, 0.002], [0.58, 0.063, 0.068, 0, -0.012], [0.48, 0.061, 0.066, 0, -0.016], [0.36, 0.05, 0.054, 0, -0.01], [0.24, 0.039, 0.043, 0, -0.004], [0.1, 0.035, 0.041], [0.06, 0.035, 0.041]];
const ARM: Ring[] = [[2.068, 0.012, 0.014], [2.062, 0.03, 0.033], [2.048, 0.046, 0.05], [2.02, 0.058, 0.062], [1.97, 0.062, 0.065], [1.9, 0.058, 0.061], [1.82, 0.053, 0.056], [1.7, 0.046, 0.049], [1.62, 0.043, 0.046], [1.52, 0.044, 0.046], [1.4, 0.038, 0.04], [1.24, 0.028, 0.032]];
const move = (rings: Ring[], x: number, by = 0): Ring[] => rings.map(([y, a, b, , d]) => [y, a + by, b + by, x, d]);

interface Top { color: string; sleeve: number; loose?: number; hem: number; neck?: number; cuff?: string }
interface Outfit { top: Top; legs: { color: string; end: number; wide?: number; kind?: 'skirt' }; shoes: { color: string; sole: string; bare?: boolean; tall?: string }; more?: (b: Body, front: (y: number, x?: number) => number) => void }
const OUTFITS: Record<Me['outfit'], Outfit> = {
  shirt: {
    top: { color: '#f3efe8', sleeve: 1.3, loose: 0.022, hem: 1.3, cuff: '#e4ddd2' }, legs: { color: '#5b7089', end: 0.13, wide: 0.012 }, shoes: { color: '#5a3527', sole: '#38231b' },
    more: (b, f) => b.hard('chest', (c) => { for (const s of [-1, 1]) c.box(0.085, 0.034, 0.012, '#ffffff', [s * 0.045, 2.07, f(2.06, 0.04) + 0.014], { r: 0.005, turn: [-0.5, s * 0.5, s * -0.62] }); for (let i = 0; i < 4; i++) c.ball(0.007, '#c9beb0', [0, 2.0 - i * 0.075, f(2.0 - i * 0.075) + 0.024], { detail: 1 }); }),
  },
  knit: {
    top: { color: '#d8c3a8', sleeve: 1.26, loose: 0.036, hem: 1.33, neck: 2.115, cuff: '#c8b093' }, legs: { color: '#f0e8dc', end: 0.085, wide: 0.03 }, shoes: { color: '#efe7dc', sole: '#c7b49c' },
    more: (b) => b.limb([[2.15, 0.068, 0.07, 0, -0.012], [2.12, 0.086, 0.084, 0, -0.012], [2.09, 0.1, 0.09, 0, -0.012]], '#c8b093', () => [['chest', 1]]),
  },
  dress: { top: { color: '#74304c', sleeve: 0, loose: 0.01, hem: 1.45, neck: 1.945 }, legs: { color: '#74304c', end: 0.42, wide: 0.05, kind: 'skirt' }, shoes: { color: '#e3c9b4', sole: '#b79a82' }, more: (b, f) => b.hard('chest', (c) => { for (const s of [-1, 1]) c.rod([s * 0.105, 1.93, f(1.93, 0.105) + 0.01], [s * 0.115, 2.075, 0.035], 0.0075, '#74304c').rod([s * 0.115, 2.075, 0.035], [s * 0.1, 1.94, -0.115], 0.0075, '#74304c'); }) },
  suit: {
    top: { color: '#4a4448', sleeve: 1.27, loose: 0.036, hem: 1.2, neck: 2.085 }, legs: { color: '#4a4448', end: 0.09, wide: 0.022 }, shoes: { color: '#2c2426', sole: '#1d1719' },
    more: (b, f) => b.hard('chest', (c) => { for (let i = 0; i < 7; i++) { const y = 2.06 - i * 0.045; const w = 0.052 - i * 0.0072; c.box(w * 2, 0.05, 0.012, '#f4efe7', [0, y, f(y) + 0.034 + (i ? 0 : -0.012)], { r: 0 }); } for (const s of [-1, 1]) c.box(0.05, 0.33, 0.014, '#3b3539', [s * 0.05, 1.91, f(1.91, 0.05) + 0.044], { r: 0.006, turn: [-0.03, s * 0.28, s * -0.17] }); }).hard('spine', (c) => c.ball(0.011, '#c9a466', [0.012, 1.68, f(1.68) + 0.042], { detail: 1 })),
  },
  skirt: { top: { color: '#2f2a2e', sleeve: 1.27, loose: 0.008, hem: 1.5, neck: 2.12 }, legs: { color: '#a3ad8d', end: 0.4, wide: 0.045, kind: 'skirt' }, shoes: { color: '#3a2826', sole: '#241816', tall: '#3a2826' }, more: (b) => b.limb([[2.19, 0.061, 0.063, 0, -0.004], [2.15, 0.063, 0.065, 0, -0.01], [2.1, 0.09, 0.08, 0, -0.012]], '#2f2a2e', (_x, y) => { const t = smooth(2.1, 2.2, y); return [['neck', t], ['chest', 1 - t]]; }) },
  active: { top: { color: '#7d8c74', sleeve: 1.88, loose: 0.007, hem: 1.55, neck: 2.05 }, legs: { color: '#6a7a63', end: 0.2, wide: 0.004 }, shoes: { color: '#f5f1ea', sole: '#d99a86' } },
  pyjamas: {
    top: { color: '#c79aa0', sleeve: 1.3, loose: 0.03, hem: 1.24, cuff: '#f4e9e2' }, legs: { color: '#c79aa0', end: 0.09, wide: 0.03 }, shoes: { color: '#f4e9e2', sole: '#d9c6b8' },
    more: (b, f) => b.hard('chest', (c) => { for (const s of [-1, 1]) c.box(0.09, 0.04, 0.012, '#f4e9e2', [s * 0.05, 2.045, f(2.045, 0.05) + 0.02], { r: 0.005, turn: [-0.35, s * 0.4, s * -0.72] }); c.box(0.075, 0.075, 0.006, '#bd8d94', [0.095, 1.88, f(1.88, 0.095) + 0.032], { r: 0.003, turn: [0.05, 0.5, 0] }).box(0.075, 0.008, 0.01, '#f4e9e2', [0.095, 1.916, f(1.91, 0.095) + 0.033], { r: 0, turn: [0.05, 0.5, 0] }); }),
  },
  linen: { top: { color: '#e9dfcb', sleeve: 1.76, loose: 0.034, hem: 1.26 }, legs: { color: '#b08a66', end: 0.86, wide: 0.03 }, shoes: { color: '#8a5f42', sole: '#6b4630', bare: true }, more: (b, f) => b.hard('chest', (c) => { for (const s of [-1, 1]) c.box(0.09, 0.036, 0.012, '#f2eadb', [s * 0.05, 2.055, f(2.05, 0.05) + 0.02], { r: 0.005, turn: [-0.4, s * 0.45, s * -0.7] }); }) },
};

function hairOf(b: Body, me: Me, skull: Ring[], skin: string) {
  const [tone] = HAIR_TONES[me.hairColor];
  const times = (k: number) => `#${new Color(tone).multiplyScalar(k).getHexString()}`;
  const [dark, light] = [times(0.66), blend(times(1.25), '#a08a80', 0.09)];
  const strand = (a: number) => { const n = Math.sin(a * 23) * 0.5 + Math.sin(a * 41 + 1) * 0.5; return n > 0 ? blend(tone, light, n) : blend(tone, dark, -n * 0.8); };
  const streaky: Tint = (x, _y, z) => strand(Math.atan2(x, z));
  /** Hair that follows the skull from the crown and then hangs down to `hem`. 0 is the front. */
  const mantle = (hem: (a: number, s: number) => number, out: (a: number, y: number) => number, tint: Tint = streaky, crown = 2.678) => {
    const [wide, dome, fall] = [72, 9, 9];
    const rows: Vec[][] = [];
    const ends = Array.from({ length: wide }, (_, i) => { const a = (i / wide) * Math.PI * 2; const s = a > Math.PI ? a - Math.PI * 2 : a; return hem(Math.abs(s), s); });
    const put = (row: Vec[], i: number, y: number, less = 0, top = false) => {
      const a = (i / wide) * Math.PI * 2;
      const [, rx, rz, , cz = 0] = ringAt(skull, 2.46);
      const dome_ = y > 2.46 ? (1 - Math.min(1, (y - 2.46) / (crown - 2.46)) ** 2.25) ** 0.5 : 1;
      const r = top ? 0.001 : Math.max(0.002, (dome_ / Math.hypot(Math.sin(a) / rx, Math.cos(a) / rz)) + out(a > Math.PI ? Math.PI * 2 - a : a, y) * Math.min(1, dome_ * 1.6) - less);
      row.push([Math.sin(a) * r, y, cz + Math.cos(a) * r]);
    };
    for (let r = 0; r <= dome + fall; r++) {
      const row: Vec[] = [];
      ends.forEach((end, i) => {
        const turn = Math.max(end, 2.46);
        if (r <= dome) put(row, i, turn + (crown - turn) * Math.cos((r / dome) * (Math.PI / 2)), 0, r === 0);
        else put(row, i, turn + (Math.min(end, turn) - turn) * ((r - dome) / fall));
      });
      rows.push(row);
    }
    for (const up of [0, 1]) { const row: Vec[] = []; ends.forEach((end, i) => put(row, i, up ? Math.max(end, 2.34) : end + 0.004, 0.045)); rows.push(row); }
    b.grid(rows.flat(), wide, tint, () => [['head', 1]]);
  };
  const line = (front: number, side: number, back: number, open = 0.62) => (a: number) => mix(mix(front, side, smooth(open, open + 0.24, a)), back, smooth(1.5, 2.2, a));
  /** Hair combed back from the face: the line runs above the ear and down to the neck. */
  const back = (a: number) => mix(mix(2.555, 2.43, smooth(0.45, 1.15, a)), 2.27, smooth(1.55, 2.1, a));
  const parted = (front: number, side: number, rear: number) => { const f = line(front, side, rear); return (a: number, s: number) => f(a) + (a < 0.75 ? 0.03 * Math.cos((s - 0.22) * 4) : 0); };
  /** A soft strand from the top down: t runs from 0 to 1. */
  const lock = (n: number, f: (t: number) => Ring) => b.limb(Array.from({ length: n + 1 }, (_, i) => f(i / n)), (x, _y, z) => strand(x * 11 + z * 7), () => [['head', 1]], 14);
  const thin = (t: number, r: number, end: number) => r * mix(0.25, 1, smooth(0, 0.22, t)) * Math.sqrt(Math.max(0, 1 - Math.max(0, t - end) ** 2 / (1 - end) ** 2)) + 0.003;

  if (me.hair === 'bob') mantle(parted(2.535, 2.225, 2.2), (a, y) => 0.022 + (1 - smooth(2.2, 2.42, y)) * 0.018 * smooth(0.6, 1.2, a));
  if (me.hair === 'long') { mantle(parted(2.535, 2.13, 1.74), (a, y) => 0.02 + (y < 2.2 ? -0.03 * smooth(2.2, 1.9, y) * smooth(1.4, 2, a) : 0)); for (const s of [-1, 1]) lock(14, (t) => [2.47 - t * 0.68, thin(t, 0.032, 0.5), thin(t, 0.052, 0.5), s * (0.16 + Math.sin(t * 3) * 0.014 - t * 0.035), 0.04 + smooth(0.2, 0.75, t) * 0.11]); }
  if (me.hair === 'waves') { mantle(parted(2.54, 2.12, 1.86), (a, y) => 0.034 + 0.016 * Math.sin(y * 34 + a * 2.5) * (1 - smooth(2.42, 2.6, y))); for (const s of [-1, 1]) lock(22, (t) => [2.48 - t * 0.62, thin(t, 0.04, 0.5), thin(t, 0.056, 0.5), s * (0.17 - t * 0.03 + Math.sin(t * 17) * 0.013), 0.04 + smooth(0.2, 0.75, t) * 0.11 + Math.cos(t * 17) * 0.008]); }
  if (me.hair === 'pony') { mantle(back, () => 0.012); b.hard('head', (c) => c.ball(0.05, dark, [0, 2.55, -0.2], { size: [1, 0.9, 1] })); lock(18, (t) => [2.585 - t * 0.66, thin(t, 0.056, 0.45) * mix(0.55, 1, smooth(0, 0.25, t)), thin(t, 0.05, 0.45) * mix(0.7, 1, smooth(0, 0.25, t)), Math.sin(t * 3) * 0.012, -0.225 - Math.sin(Math.min(1, t * 2.2) * 1.57) * 0.05 + smooth(0.4, 1, t) * 0.05]); }
  if (me.hair === 'bun') { mantle(back, () => 0.012); b.hard('head', (c) => { for (let i = 0; i < 4; i++) c.ring(0.062 - i * 0.017, 0.03, i % 2 ? dark : tone, [0, 2.69 + i * 0.019, -0.09 - i * 0.005], [Math.PI / 2 - 0.25, 0, 0]); for (const s of [-1, 1]) c.rod([s * 0.145, 2.46, 0.085], [s * 0.15, 2.3, 0.075], 0.008, tone, 0.003); }); }
  if (me.hair === 'braids') { mantle((a) => back(a) + (a < 0.12 ? 0.012 : 0), () => 0.013); b.hard('head', (c) => { for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { const t = i / 11; for (const k of [-1, 1]) c.ball(0.032 * mix(1, 0.62, t), i % 2 ? tone : light, [s * (0.15 + Math.sin(t * 2) * 0.03) + k * 0.014, 2.3 - i * 0.041, -0.06 + Math.sin(t * 2) * 0.19], { size: [1, 0.85, 0.9], turn: [0, 0, k * 0.6], detail: 1 }); c.ball(0.024, dark, [s * 0.177, 1.81, 0.12], { size: [0.8, 1.6, 0.8] }); } }); }
  const cloud = (n: number, r: number, far: number, low: (a: number) => number, high: number) => b.hard('head', (c) => { for (let i = 0; i < n; i++) { const a = i * 2.39996; const y = mix(high, 2.18, (i + 0.5) / n); const q = Math.abs(Math.atan2(Math.sin(a), Math.cos(a))); if (y < low(q)) continue; const [, rx, rz, , cz = 0] = ringAt(skull, Math.max(2.36, Math.min(2.63, y))); const k = far * (0.9 + ((i * 7) % 5) * 0.05); c.ball(r * (0.85 + ((i * 3) % 4) * 0.11), i % 3 ? tone : i % 2 ? dark : light, [Math.sin(a) * (rx + k), y + (y > 2.6 ? k * 0.7 : 0), cz + Math.cos(a) * (rz + k)], { detail: 1 }); } });
  if (me.hair === 'curls') { const l = line(2.54, 2.2, 2.12, 0.6); mantle(l, () => 0.036, tone); cloud(230, 0.043, 0.042, l, 2.68); }
  if (me.hair === 'afro') { const l = line(2.55, 2.32, 2.24, 0.62); mantle(l, (_a, y) => 0.1 * smooth(2.2, 2.44, y) + 0.02, tone, 2.79); cloud(330, 0.044, 0.105, l, 2.7); }
  if (me.hair === 'pixie') mantle((a, s) => mix(mix(2.505 + 0.04 * Math.sin((s + 0.5) * 2) + 0.012 * Math.sin(s * 17), 2.335 + 0.012 * Math.sin(a * 30), smooth(0.6, 0.95, a)), 2.235, smooth(1.4, 2.1, a)), (a, y) => 0.017 + 0.02 * smooth(2.42, 2.58, y) + 0.005 * Math.sin(a * 14 + y * 60));
  if (me.hair === 'crop') mantle((a, s) => mix(mix(2.54 + 0.008 * Math.sin(s * 19), 2.385, smooth(0.6, 0.95, a)), 2.27, smooth(1.4, 2.1, a)), (a, y) => 0.005 + (0.036 + 0.009 * Math.sin(a * 13 + y * 45)) * smooth(2.46, 2.56, y), (x, y, z) => blend(strand(Math.atan2(x, z)), skin, 0.3 * smooth(2.52, 2.38, y)), 2.71);
  if (me.hair === 'buzz') mantle((a) => mix(mix(2.545, 2.4, smooth(0.6, 0.95, a)), 2.27, smooth(1.4, 2.1, a)), () => 0.004, blend(tone, skin, 0.3), 2.656);
  if (me.hair === 'scarf') {
    // The reader's hair colour also chooses the cloth, softened a little
    const cloth_ = blend(tone, '#c9a0a0', 0.42);
    const fold: Tint = (x, y, z) => blend(cloth_, Math.sin(Math.atan2(x, z) * 9 + y * 22) > 0 ? '#fff1e6' : '#2a171d', 0.09);
    mantle((a) => mix(2.565, 2.1, smooth(0.66, 0.84, a)), (a, y) => 0.02 + 0.012 * Math.sin(y * 24 + a * 3) * 0.6, fold);
    b.limb([[2.262, 0.112, 0.1, 0, 0.012], [2.21, 0.128, 0.128, 0, 0.012], [2.15, 0.136, 0.134, 0, 0.006], [2.09, 0.168, 0.142, 0, 0.004], [2.03, 0.2, 0.152, 0, 0.01], [1.95, 0.196, 0.166, 0, 0.022], [1.9, 0.17, 0.158, 0, 0.03]], fold, (_x, y) => { const t = smooth(2.08, 2.24, y); return [['head', t], ['chest', 1 - t]]; }, 30);
  }
}

function faceOf(b: Body, me: Me, skull: Ring[], skin: string) {
  const [hair] = HAIR_TONES[me.hairColor];
  const [iris] = EYE_TONES[me.eyes];
  const z = (x: number, y: number) => { const [, rx, rz, , cz = 0] = ringAt(skull, y); return cz + rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)); };
  const deep = me.skin > 5;
  const [lip, shade, brow] = [blend(skin, deep ? '#7a2638' : '#b8485a', me.shape === 'boy' ? 0.3 : 0.52), blend(skin, '#5a2a1e', 0.2), blend(['platinum', 'silver', 'blonde'].includes(me.hairColor) ? blend(hair, '#6b4a35', 0.5) : hair, '#1b1112', 0.25)];
  // The nose grows out of the face, without an edge
  const nose: Vec[] = [];
  for (let row = 0; row <= 26; row++) for (let i = 0; i <= 18; i++) {
    const [x, y] = [(i / 9 - 1) * 0.036, 2.43 - row * 0.0044];
    const d = y - 2.345;
    const tall = d > 0 ? Math.exp(-((d / 0.042) ** 2)) : Math.exp(-((d / 0.0085) ** 2));
    const slim = mix(0.0135, 0.0085, smooth(0.0, 0.05, d));
    const wing = 0.011 * Math.exp(-(((Math.abs(x) - 0.013) / 0.0065) ** 2) - ((y - 2.341) / 0.008) ** 2);
    const rim = Math.max(0, 1 - Math.max(Math.abs(x) / 0.036, Math.abs(y - 2.373) / 0.057) ** 6);
    nose.push([x, y, z(x, y) - 0.0012 + (0.032 * tall * Math.exp(-((x / slim) ** 2)) + wing) * rim]);
  }
  b.grid(nose, 19, skin, () => [['head', 1]], true);
  b.hard('head', (c) => {
    for (const s of [-1, 1]) {
      const [x, y] = [s * 0.064, 2.405];
      const f = z(x, y);
      const turn: Vec = [0, s * 0.36, 0];
      c.ball(0.03, '#fbf6f0', [x, y, f - 0.007], { size: [1.12, 0.84, 0.45], turn });
      c.ball(0.0185, iris, [x - s * 0.001, y + 0.001, f + 0.0025], { size: [1, 1, 0.4], turn }).ball(0.0092, '#140d0d', [x - s * 0.001, y + 0.001, f + 0.0072], { size: [1, 1, 0.4], turn, detail: 1 }).ball(0.0042, '#ffffff', [x + 0.006, y + 0.007, f + 0.0092], { detail: 1 });
      // The upper lid with its lashes, a soft lower lid, the brow
      const lid = (me.shape === 'boy' ? [[-0.031, 0.009], [-0.016, 0.0205], [0.008, 0.0235], [0.027, 0.0155], [0.034, 0.006]] : [[-0.031, 0.009], [-0.016, 0.0205], [0.008, 0.024], [0.028, 0.016], [0.043, 0.0215]]).map(([a, b]): Vec => [x + s * a!, y + b!, z(x + s * a!, y + b!) + 0.0035]);
      const line = me.shape === 'boy' ? [0.0014, 0.0024, 0.0026, 0.002, 0.001] : [0.0016, 0.003, 0.0038, 0.0036, 0.0006];
      [0, 1, 2, 3].forEach((i) => c.rod(lid[i]!, lid[i + 1]!, line[i]!, '#2a191a', line[i + 1]!, 6));
      const arch = [[-0.033, 0.0605], [-0.012, 0.0645], [0.012, 0.0645], [0.037, 0.054]].map(([a, b]): Vec => [x + s * a!, y + b!, z(x + s * a!, y + b!) + 0.001]);
      const thick = me.shape === 'boy' ? 0.0066 : 0.0046;
      [0, 1, 2].forEach((i) => c.rod(arch[i]!, arch[i + 1]!, thick * (1 - i * 0.12), brow, thick * (i === 2 ? 0.45 : 0.88 - i * 0.12), 7));
      c.ball(0.03, skin, [s * 0.162, 2.375, -0.012], { size: [0.42, 1.15, 0.75], turn: [0, s * 0.3, 0] });
    }
    for (const s of [-1, 1]) c.ball(0.0045, shade, [s * 0.0085, 2.3335, z(0, 2.334) + 0.012], { size: [1.3, 0.6, 1], detail: 1 });
    const m = z(0, 2.283);
    c.ball(0.032, lip, [0, 2.289, m - 0.003], { size: [1, 0.24, 0.42] }).ball(0.028, blend(lip, skin, 0.16), [0, 2.277, m - 0.002], { size: [0.95, 0.32, 0.46] });
    // The corners go up a little
    for (const s of [-1, 1]) c.rod([0, 2.2825, m + 0.0112], [s * 0.021, 2.2848, m + 0.0078], 0.0014, blend(lip, '#3a1218', 0.5), 0.0014, 5).rod([s * 0.021, 2.2848, m + 0.0078], [s * 0.041, 2.2945, z(0.041, 2.2945) + 0.002], 0.0015, blend(lip, '#3a1218', 0.4), 0.0009, 5);
    if (me.glasses === 'none') return;
    const frame = { round: '#b18a4e', square: '#2f2426', cat: '#7a2a40' }[me.glasses];
    const g = z(0.066, 2.4) + 0.034;
    for (const s of [-1, 1]) {
      const x = s * 0.068;
      const turn: Vec = [0, s * 0.17, 0];
      if (me.glasses === 'round') c.ring(0.047, 0.0045, frame, [x, 2.402, g], turn);
      else {
        const [w, h] = [0.05, me.glasses === 'cat' ? 0.034 : 0.038];
        const up = me.glasses === 'cat' ? 0.018 : 0;
        const p = (a: number, d: number, extra = 0): Vec => [x + a * w, 2.402 + d * h + extra, g - s * a * w * 0.17];
        const [a, e, i, o] = [p(-s, 1), p(s, 1, up), p(s * 0.82, -1), p(-s * 0.82, -1)];
        c.rod(a, e, 0.0075, frame).rod(e, i, 0.006, frame).rod(i, o, 0.0055, frame).rod(o, a, 0.006, frame);
        for (const q of [a, e, i, o]) c.ball(0.0072, frame, q, { detail: 1 });
      }
      c.rod([s * 0.115, 2.41, g - 0.01], [s * 0.172, 2.405, -0.01], 0.0045, frame);
    }
    c.rod([-0.022, 2.41, g + 0.007], [0.022, 2.41, g + 0.007], 0.0045, frame);
  });
}

export function personShape(me: Me) {
  const b = new Body();
  const skin = SKINS[me.skin - 1]!;
  const cheek = blend(skin, me.skin > 4 ? '#a8443c' : '#e07a72', me.skin > 4 ? 0.16 : 0.3);
  const wear = OUTFITS[me.outfit];
  const torso = TORSO[me.shape];
  const skull = headOf(me.shape);
  const shoulder = SHOULDER[me.shape];
  const front = (y: number, x = 0) => { const [, rx, rz, , cz = 0] = ringAt(torso, y); return cz + rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2)); };
  const fine = (rings: Ring[]) => rings.flatMap((r, i) => { const n = rings[i + 1]; return n ? [r, ringAt(rings, (r[0] + n[0]) / 2)] : [r]; });

  b.limb(fine(skull), (x, y, z) => blend(skin, cheek, z > 0 ? Math.max(0, 1 - Math.hypot(Math.abs(x) - 0.1, (y - 2.33) * 1.15) / 0.062) : 0), () => [['head', 1]], 40);
  b.limb([[2.3, 0.066, 0.068, 0, -0.012], [2.2, 0.06, 0.063, 0, -0.012], [2.12, 0.066, 0.068, 0, -0.012], [2.07, 0.085, 0.078, 0, -0.01]], skin, (_x, y) => { const [h, n] = [smooth(2.18, 2.28, y), smooth(2.06, 2.14, y)]; return [['head', h], ['neck', n * (1 - h)], ['chest', 1 - n]]; });

  const { top, legs, shoes } = wear;
  const loose = top.loose ?? 0;
  const neck = top.neck ?? 2.1;
  const skirt = legs.kind === 'skirt';
  // Skin above the neckline, cloth below it, and the cloth of the legs from the waist down
  if (neck < 2.1) b.limb(slice(torso, torso[0]![0], neck - 0.05), skin, trunk, 30);
  b.limb(slice(torso, Math.min(neck, torso[0]![0]), top.hem, loose * 0.72).map(([y, a, c, x, z], i, all): Ring => { const t = Math.min(1, i / 2); const soft = i === all.length - 1 && loose > 0.03 ? -0.012 : 0; return [y, a * mix(0.985, 1, t) + soft, c * mix(0.985, 1, t) + soft, x, z]; }), top.color, trunk, 30);
  b.limb(slice(torso, Math.min(1.52, top.hem + 0.06), 1.1, skirt ? 0.012 : 0.008), legs.color, trunk, 30);
  wear.more?.(b, front);
  if (skirt) {
    const wide = legs.wide ?? 0;
    const rings: Ring[] = [];
    for (let y = 1.4; y > legs.end; y -= 0.07) { const [, rx, rz, , cz = 0] = ringAt(torso, Math.max(1.3, y)); const t = (1.4 - y) / (1.4 - legs.end); rings.push([y, rx + 0.015 + wide * t, rz + 0.015 + wide * t * 1.3, 0, cz]); }
    const last = rings.at(-1)!;
    rings.push([legs.end, last[1] + 0.004, last[2] + 0.004, 0, last[4]]);
    const n = 40;
    b.grid([...rings, [legs.end + 0.01, last[1] - 0.02, last[2] - 0.02, 0, last[4]] as Ring, [1.1, 0.16, 0.12] as Ring].flatMap(([y, rx, rz, , cz = 0]) => Array.from({ length: n }, (_, i): Vec => { const a = (i / n) * Math.PI * 2; const fold = 1 + Math.sin(a * 9 + 0.5) * 0.035 * smooth(1.3, legs.end, y); return [Math.sin(a) * rx * fold, y, cz + Math.cos(a) * rz * fold]; })), n, (x, _y, z) => blend(legs.color, Math.sin(Math.atan2(x, z) * 9 + 0.5) > 0 ? '#ffffff' : '#241018', 0.05), cloth);
  }
  for (const [k, s] of LEFT) {
    const knee = joint(`leg${k}`, `shin${k}`, Y.shin);
    const hip: Weigh = (x, y, z) => (y > 1.2 ? [['hips', smooth(1.2, 1.32, y)], [`leg${k}`, 1 - smooth(1.2, 1.32, y)]] : knee(x, y, z));
    if (skirt || legs.end > 0.2) b.limb(move(slice(LEG, skirt ? 1.0 : legs.end + 0.12, 0.1), s * 0.1), shoes.tall ? (_x, y) => (y < 0.42 ? shoes.tall! : skin) : skin, knee);
    else b.limb(move(slice(LEG, 0.24, 0.1), s * 0.1), skin, knee);
    if (!skirt) { const w = legs.wide ?? 0; b.limb(move(slice(LEG, 1.27, legs.end), s * 0.1).map(([y, a, c, x, z]): Ring => { const t = smooth(1.0, 0.5, y) * Math.min(1, w * 40); const r = Math.max(a, mix(a, 0.066, t)); return [y, r + w + 0.006, Math.max(c, r) + w + 0.006, x, (z ?? 0) * (1 - t)]; }), legs.color, hip); }
    // Shoes
    b.hard(`foot${k}`, (c) => {
      c.box(0.086, 0.024, 0.25, shoes.sole, [s * 0.102, 0.013, 0.056], { r: 0.011 });
      if (shoes.bare) { c.box(0.076, 0.05, 0.225, skin, [s * 0.102, 0.05, 0.058], { r: 0.024, fine: 3 }); for (const f of [0.02, 0.115]) c.box(0.092, 0.012, 0.034, shoes.color, [s * 0.102, 0.078, f], { r: 0.004 }); }
      else c.box(0.092, 0.07, 0.268, shoes.color, [s * 0.102, 0.052, 0.058], { r: 0.034, fine: 4 }).ball(0.05, shoes.color, [s * 0.1, 0.082, -0.012], { size: [0.88, 0.8, 1.1] });
      c.ball(0.041, shoes.tall ?? skin, [s * 0.1, 0.105, 0], { size: [0.9, 1, 1.05] });
    });
    // Arms: skin where the sleeve ends
    const elbow = joint(`arm${k}`, `fore${k}`, Y.fore, 0.06);
    const x = s * shoulder;
    b.limb(move(top.sleeve ? slice(ARM, Math.min(2.06, top.sleeve + 0.1), 1.24) : ARM, x), skin, elbow, 14);
    if (top.sleeve) {
      const w = loose * 0.75 + 0.006;
      const cut = slice(ARM, 2.068, top.sleeve).map(([y, a, c]): Ring => { const t = mix(0.12, 1, smooth(2.07, 1.8, y)); return [y - 0.006 * t, a + w * t, c + w * t]; });
      b.limb(move(cut, x), top.color, elbow, 18);
      if (top.cuff) { const [, rx, rz] = cut.at(-1)!; b.limb([[top.sleeve + 0.045, rx + 0.004, rz + 0.004, x], [top.sleeve - 0.004, rx + 0.004, rz + 0.004, x]], top.cuff, elbow, 18); }
    }
    b.hard(`hand${k}`, (c) => { c.ball(0.046, skin, [x, 1.185, 0.004], { size: [0.52, 1.25, 0.86] }).ball(0.04, skin, [x - s * 0.004, 1.122, 0.01], { size: [0.46, 1.15, 0.8] }).ball(0.02, skin, [x - s * 0.012, 1.18, 0.042], { size: [0.75, 1.9, 0.8], turn: [-0.35, 0, 0] }); });
  }
  faceOf(b, me, skull, skin);
  hairOf(b, me, skull, skin);
  return b.fire();
}
