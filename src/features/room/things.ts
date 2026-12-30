import { BufferAttribute, BufferGeometry, Color, Euler, Matrix4, Quaternion, Vector3, type Color as Tone } from 'three';
import type { ThingId } from '@/data/shop';
import type { RoomStyle } from '@/lib/model';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { LOOKS, type Look } from './looks';
import { FINDS } from './finds';
import { MORE } from './more';
import { Clay, type Vec } from './shapes';

/** What coins bring into the room. `lamp` is for the parts that shine by themselves, `sheer` for thin cloth. */
const Q = Math.PI / 2;
export interface Made { solid: BufferGeometry; lamp?: BufferGeometry; sheer?: BufferGeometry }
interface Place { at: Vec; turn: number; /** Takes room on the floor. */ foot?: boolean }
export const PLACE_OF = (id: ThingId, style: RoomStyle): Place => {
  const low = style === 'japanese';
  return ({
    peonies: { at: [1.02, low ? 0.573 : 1.073, -2.72], turn: 0 },
    lanterns: { at: [2.6, 0, 2.62], turn: 0.6 },
    moonlamp: { at: [2.58, 2.83, -2.7], turn: 0.5 },
    pouf: { at: [1.28, 0, 1.92], turn: 0 },
    daisyrug: { at: [0.35, 0, 0.62], turn: 0.3 },
    canopy: { at: [-1.72, 0, -2.42], turn: 0 },
    gramophone: { at: [2.58, 0, -2.08], turn: 0.35 },
    shellchair: { at: [2.12, 0, 0.3], turn: -0.62 },
    cat: { at: [-0.9, 0, 1.36], turn: 0.9 },
    tulips: { at: [1.02, low ? 0.573 : 1.073, -2.72], turn: 0 },
    lavender: { at: [1.02, low ? 0.573 : 1.073, -2.72], turn: 0 },
    butterflies: { at: [-2.4, 0, 1.15], turn: 0 },
    mushroom: { at: [2.58, 2.83, -2.7], turn: 0 },
    neon: { at: [-2.93, 2.78, 2.42], turn: Q },
    discoball: { at: [0.95, 0, 2.84], turn: 0.4 },
    wisteria: { at: [-2.84, 3.36, -1.15], turn: 0 },
    blossoms: { at: [-2.62, 0, 0.2], turn: 0 },
    arclamp: { at: [2.8, 0, -1.5], turn: 0 },
    checkrug: { at: [0.35, 0, 0.62], turn: 0 },
    cloudrug: { at: [0.35, 0, 0.62], turn: 0 },
    bench: { at: [-1.72, 0, 0.22], turn: 0 },
    peacock: { at: [2.12, 0, 0.3], turn: -0.62 },
    heartchair: { at: [2.12, 0, 0.3], turn: -0.62 },
    ginger: { at: [-1.14, low ? 0.6 : 0.76, -1.78], turn: 0.7 },
    dog: { at: [-0.4, 0.02, 1.08], turn: 0.6 },
    sunflowers: { at: [1.02, low ? 0.573 : 1.073, -2.72], turn: 0 },
    cacti: low ? { at: [0.04, 0.573, -2.3], turn: Q } : { at: [-2.86, 1.105, -1.15], turn: 0 }, // paper windows have no sill
    teddy: { at: [-2.3, low ? 0.6 : 0.76, -1.92], turn: 0.55 },
    moonphases: { at: [0.8, 3.5, -2.97], turn: 0 },
    sunmirror: { at: [-2.95, 2.85, 2.42], turn: Q },
    neonmoon: { at: [-2.93, 2.8, 2.42], turn: Q },
    snowglobe: { at: [2.58, 2.83, -2.7], turn: 0.5 },
    houselamp: { at: [2.58, 2.83, -2.7], turn: 0.5 },
    paperstars: { at: [-2.84, 3.36, -1.15], turn: 0 },
    monstera: { at: [-2.62, 0, 0.2], turn: 0 },
    records: { at: [0.9, 0, 2.76], turn: 0.5 },
    pumpkins: { at: [2.52, 0, 2.6], turn: 0.7 },
    trunk: { at: [-1.72, 0, 0.22], turn: 0 },
    strawberry: { at: [1.28, 0, 1.92], turn: 0 },
    gardenrug: { at: [0.35, 0, 0.62], turn: 0 },
    eggchair: { at: [2.12, 0, 0.3], turn: -0.62 },
    telly: { at: [2.56, 0, -2.04], turn: 0.4 },
    telescope: { at: [2.5, 0, -2.0], turn: 0 },
    chandelier: { at: [-1.72, 0, -2.2], turn: 0 },
    goldfish: { at: [2.58, 2.83, -2.7], turn: 0.6 },
    bunny: { at: [-2.4, 0, 2.08], turn: 0.9 },
  } satisfies Record<ThingId, Omit<Place, 'foot'>>)[id];
};
/** The figure walks around these. */
export const FEET: Partial<Record<ThingId, [number, number][]>> = { pouf: [[1.28, 1.92]], cat: [[-0.9, 1.36]], lanterns: [[2.6, 2.62]], dog: [[-0.4, 1.08]], bench: [[-2.2, 0.16], [-1.72, 0.16], [-1.24, 0.16]], discoball: [[0.95, 2.84]], arclamp: [[2.8, -1.5]], strawberry: [[1.28, 1.92]], records: [[0.9, 2.76]], pumpkins: [[2.52, 2.6]], trunk: [[-2.2, 0.16], [-1.72, 0.16], [-1.24, 0.16]], bunny: [[-2.4, 2.08]] };
/** Lights that switch on in the evening: where, and how wide the glow is. */
export const GLOWS: Partial<Record<ThingId, [Vec, number][]>> = { lanterns: [[[2.6, 0.32, 2.62], 1.5]], moonlamp: [[[2.58, 3.0, -2.7], 1.7]], mushroom: [[[2.58, 3.02, -2.7], 1.5]], arclamp: [[[2.2, 1.8, -0.12], 1.7]], neon: [[[-2.8, 2.78, 2.42], 1.1]], neonmoon: [[[-2.8, 2.8, 2.42], 1.1]], houselamp: [[[2.58, 2.98, -2.7], 1.4]], paperstars: [[[-2.7, 2.95, -1.75], 1.1], [[-2.7, 2.95, -0.5], 1.1]], telly: [[[2.6, 0.8, -1.8], 0.8]], chandelier: [[[-1.72, 3.0, -2.2], 2.2]] };

const peony = (c: Clay, [x, y, z]: Vec, r: number, light: string, deep: string) => {
  c.ball(r * 0.62, deep, [x, y, z], { detail: 2 });
  for (const [n, k, up, size, col] of [[7, 0.62, -0.15, 0.62, light], [6, 0.42, 0.22, 0.56, light], [5, 0.2, 0.44, 0.46, deep]] as const) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + up * 4; c.ball(r * size, col, [x + Math.cos(a) * r * k, y + up * r, z + Math.sin(a) * r * k], { size: [0.78, 1, 0.78], detail: 1 }); }
};

/** Ears, a nose and a slow tail. The head and the tail are apart, so they can move. */
export interface Coat { base: string; dark: string; light: string }
const GREY: Coat = { base: '#a19a9c', dark: '#7f787c', light: '#f1eae4' };
const GINGER: Coat = { base: '#cf8a50', dark: '#a9602f', light: '#f8e8d4' };
const furOf = ({ base, dark, light }: Coat) => (x: number, y: number, z: number, c: Tone) => { const n = Math.abs(Math.sin(x * 517 + y * 911 + z * 733) * 43758.5) % 1; c.set(base).lerp(new Color(z > 0.1 && y < 0.3 ? light : dark), z > 0.1 && y < 0.3 ? 0.55 : 0.12 + n * 0.12 + 0.3 * Math.max(0, Math.sin(y * 42)) ** 4); };
export const CAT_HEAD: { sit: Vec; curl: Vec } = { sit: [0, 0.47, 0.09], curl: [0.17, 0.13, 0.13] };
export const CAT_TAIL: Vec = [0.02, 0.05, -0.16];
export function catBody(asleep: boolean, coat = GREY) {
  const [fur, FUR] = [furOf(coat), coat.base];
  const c = new Clay();
  if (asleep) {
    c.ball(0.27, fur, [0, 0.12, 0], { size: [1.12, 0.52, 0.94], detail: 4 }).ball(0.16, fur, [-0.12, 0.14, -0.02], { size: [1, 0.8, 1], detail: 3 });
    let last: Vec | null = null;
    for (let i = 0; i <= 14; i++) { const a = 2.6 + (i / 14) * 2.9; const p: Vec = [Math.cos(a) * 0.29, 0.05, -Math.sin(a) * 0.25]; if (last) c.rod(last, p, 0.043 - i * 0.0012, FUR, 0.042 - i * 0.0012, 9); c.ball(0.042 - i * 0.0012, FUR, p, { detail: 1 }); last = p; }
    return c.fire();
  }
  c.ball(0.19, fur, [0, 0.16, -0.05], { size: [0.98, 0.92, 1.08], detail: 4 }).ball(0.145, fur, [0, 0.29, 0.02], { size: [0.88, 1.25, 0.86], detail: 4 });
  for (const s of [-1, 1]) c.ball(0.1, fur, [s * 0.12, 0.1, 0.0], { size: [0.62, 0.95, 1.2], detail: 3 }).tube(0.036, 0.034, 0.26, fur, [s * 0.052, 0.14, 0.12], { sides: 12 }).ball(0.042, '#f1eae4', [s * 0.052, 0.03, 0.14], { size: [0.95, 0.72, 1.3], detail: 2 }).ball(0.045, '#f1eae4', [s * 0.13, 0.03, 0.1], { size: [0.85, 0.66, 1.4], detail: 2 });
  return c.fire();
}
export function catHead(asleep: boolean, coat = GREY) {
  const [fur, FUR] = [furOf(coat), coat.base];
  const c = new Clay();
  c.ball(0.125, fur, [0, 0.07, 0], { size: [1.08, 0.92, 0.98], detail: 4 }).ball(0.052, '#f1eae4', [0, 0.035, 0.1], { size: [1.15, 0.72, 0.75], detail: 2 }).ball(0.013, '#c98a8a', [0, 0.055, 0.139], { size: [1.2, 0.8, 0.7], detail: 1 });
  for (const s of [-1, 1]) {
    c.tube(0.002, 0.05, 0.095, FUR, [s * 0.075, 0.185, -0.005], { sides: 4, turn: [0, 0.78, -s * 0.24] }).tube(0.002, 0.03, 0.062, '#d9aeb0', [s * 0.074, 0.177, 0.018], { sides: 3, turn: [0.1, 0, -s * 0.24] });
    if (asleep) c.ring(0.021, 0.0045, '#4f484c', [s * 0.05, 0.082, 0.113], [0, s * 0.35, Math.PI], Math.PI);
    else c.ball(0.021, '#c9a24e', [s * 0.05, 0.08, 0.106], { size: [1, 1, 0.5], detail: 2 }).ball(0.013, '#2a2427', [s * 0.051, 0.08, 0.114], { size: [0.62, 1.1, 0.4], detail: 1 }).ball(0.004, '#ffffff', [s * 0.051 + 0.006, 0.088, 0.121], { detail: 0 });
    for (const k of [-1, 0, 1]) c.rod([s * 0.045, 0.036 + k * 0.007, 0.13], [s * 0.15, 0.036 + k * 0.022, 0.115], 0.0013, '#fffaf4', 0.0008, 3);
  }
  return c.fire();
}
export function catTail() { const FUR = GREY.base; const c = new Clay(); let last: Vec = [0, 0, 0]; for (let i = 1; i <= 12; i++) { const t = i / 12; const p: Vec = [Math.sin(t * 2.5) * 0.27, 0.01 + t * t * 0.03, -Math.sin(t * 1.9) * 0.09 + t * 0.12]; c.rod(last, p, 0.037 - t * 0.008, FUR, 0.036 - t * 0.008, 9).ball(0.036 - t * 0.008, i > 10 ? '#7f787c' : FUR, p, { detail: 1 }); last = p; } return c.fire(); }

/** Falls from a ring under the ceiling and opens towards the reader. */
function veil() {
  const [rows, cols] = [22, 72];
  const pos: number[] = [];
  const col: number[] = [];
  const at = (r: number, i: number): Vec => {
    const t = r / rows;
    const a = -Math.PI + 0.62 + (i / cols) * (Math.PI * 2 - 1.24); // the front stays open
    const k = Math.sin(t * Q) ** 1.5;
    const fold = 1 + Math.sin(i * 1.35) * 0.055 * (0.35 + t);
    const [w, d] = [0.24 + k * 0.84, 0.2 + k * 0.42];
    return [Math.sin(a) * w * fold, 3.52 - t * 3.0, -0.12 - Math.cos(a) * d * fold * (Math.cos(a) > 0 ? 0.55 : 1) + (Math.cos(a) < 0 ? k * 0.55 : 0)];
  };
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) for (const [a, b] of [[0, 0], [1, 0], [0, 1], [0, 1], [1, 0], [1, 1]] as const) { pos.push(...at(r + a, i + b)); const s = 0.86 + 0.14 * Math.sin((i + b) * 1.35); col.push(s, s * 0.985, s * 0.96); }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3));
  g.computeVertexNormals();
  return g;
}

const BUILD: Record<ThingId, (P: Look, lamp: Clay) => Clay | Made> = {
  peonies(P) {
    const c = new Clay();
    c.pot([[0, 0], [0.06, 0], [0.085, 0.07], [0.075, 0.15], [0.055, 0.19], [0.066, 0.215]], P.bed === 'platform' ? '#4c4a46' : '#efe6da', [0, 0, 0]);
    const heads: [number, number, number, number, string, string][] = [[0, 0.43, 0.02, 0.095, '#eec3c6', '#d98f9c'], [-0.15, 0.36, 0.04, 0.085, '#f8e9e2', '#ecc6c0'], [0.15, 0.35, 0.05, 0.088, '#cf7488', '#a94a63'], [0.04, 0.32, 0.13, 0.08, '#f3d3d0', '#dfa3a8'], [-0.06, 0.34, -0.1, 0.08, '#d98f9c', '#b75a72']];
    for (const [x, y, z, r, a, b] of heads) { c.rod([0, 0.18, 0], [x, y - 0.04, z], 0.008, '#6b7f52', 0.007, 5); peony(c, [x, y, z], r, a, b); }
    for (let i = 0; i < 7; i++) c.leaf([Math.cos(i * 0.9) * 0.13, 0.26, Math.sin(i * 0.9) * 0.12], [Math.sin(i * 0.9) * 0.9, 0, -Math.cos(i * 0.9) * 0.9], 0.17, i % 2 ? '#7f9668' : '#66804f', 0.4);
    return c;
  },
  lanterns(P, lamp) {
    const c = new Clay();
    const col = P.metal;
    for (const [x, z, w, h] of [[0, -0.08, 0.27, 0.52], [-0.28, 0.14, 0.22, 0.34], [0.14, 0.24, 0.18, 0.25]] as const) {
      const e = w / 2;
      c.box(w + 0.03, 0.025, w + 0.03, col, [x, 0.013, z], { r: 0.005 }).box(w + 0.03, 0.022, w + 0.03, col, [x, h, z], { r: 0.005 }).add(coneOf(w * 0.72, 0.09), col, { at: [x, h + 0.055, z] }).ring(0.04, 0.007, col, [x, h + 0.13, z], [0, 0.6, 0]);
      for (const a of [-1, 1]) for (const b of [-1, 1]) c.box(0.016, h, 0.016, col, [x + a * e, h / 2, z + b * e], { r: 0 });
      for (const a of [-1, 1]) c.box(0.009, h, 0.009, col, [x + a * e, h / 2, z], { r: 0 }).box(0.009, h, 0.009, col, [x, h / 2, z + a * e], { r: 0 });
      c.tube(w * 0.23, w * 0.24, h * 0.42, '#f6ecdc', [x, 0.03 + h * 0.21, z], { sides: 18 });
      lamp.ball(0.022, '#ffd98a', [x, 0.075 + h * 0.42, z], { size: [0.8, 1.8, 0.8], detail: 1 });
    }
    return c;
  },
  moonlamp(P, lamp) {
    const c = new Clay();
    for (let i = 0; i < 3; i++) { const a = i * 2.09; c.rod([Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12], [Math.cos(a) * 0.05, 0.1, Math.sin(a) * 0.05], 0.011, P.wood, 0.011, 6); }
    c.ring(0.075, 0.011, P.wood, [0, 0.075, 0], [Q, 0, 0]);
    lamp.ball(0.165, (x, y, z, col) => { const n = Math.sin(x * 31 + 2) * Math.sin(y * 27) * Math.sin(z * 29 + 1); col.set('#fff0cf').lerp(new Color('#dfc594'), n > 0.12 ? 0.75 : 0.12); }, [0, 0.235, 0], { detail: 7 });
    return c;
  },
  pouf(P) {
    const c = new Clay();
    const [a, b] = [new Color(P.soft), new Color(P.soft).offsetHSL(0, 0.02, -0.1)];
    c.ball(0.33, (x, _y, z, col) => { col.copy(a).lerp(b, 0.5 + 0.5 * Math.sin(Math.atan2(x, z) * 22)); }, [0, 0.2, 0], { size: [1, 0.62, 1], detail: 9 }).tube(0.06, 0.06, 0.02, P.main, [0, 0.4, 0], { sides: 18 }).tube(0.27, 0.26, 0.03, P.main, [0, 0.016, 0], { sides: 30 });
    return c;
  },
  daisyrug() {
    const c = new Clay();
    for (let i = 0; i < 11; i++) { const a = (i / 11) * Math.PI * 2; c.ball(0.5, (x, _y, z, col) => { col.set('#f8f0e3').lerp(new Color('#e6d8c5'), 0.5 + 0.5 * Math.sin(Math.hypot(x, z) * 60)); }, [Math.cos(a) * 0.82, 0.012 + (i % 2) * 0.004, Math.sin(a) * 0.82], { size: [1.08, 0.055, 0.5], turn: [0, -a, 0], detail: 5 }); }
    c.ball(0.46, (x, _y, z, col) => { col.set('#d3ac74').lerp(new Color('#b98f58'), 0.5 + 0.5 * Math.sin(Math.hypot(x, z) * 70)); }, [0, 0.02, 0], { size: [1, 0.09, 1], detail: 6 });
    return c;
  },
  canopy(P) {
    const c = new Clay();
    c.ring(0.24, 0.02, P.metal, [0, 3.53, -0.12], [Q, 0, 0]).rod([0, 3.53, -0.36], [0, 3.6, -0.55], 0.012, P.metal);
    for (let i = 0; i < 3; i++) c.rod([Math.cos(i * 2.09) * 0.24, 3.53, -0.12 + Math.sin(i * 2.09) * 0.24], [0, 3.69, -0.12], 0.006, P.metal, 0.006, 5);
    return { solid: c.fire(), sheer: veil() };
  },
  gramophone(P) {
    const c = new Clay();
    c.box(0.46, 0.04, 0.42, P.wood, [0, 0.6, 0], { r: 0.012 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) c.rod([a * 0.18, 0.59, b * 0.16], [a * 0.21, 0, b * 0.19], 0.018, P.wood2, 0.012, 7);
    c.box(0.38, 0.13, 0.34, P.wood2, [0, 0.69, 0], { r: 0.014 }).box(0.41, 0.025, 0.37, P.wood, [0, 0.76, 0], { r: 0.008 }).box(0.12, 0.05, 0.006, '#c9a45f', [0, 0.69, 0.172], { r: 0 });
    c.tube(0.15, 0.15, 0.012, '#2a2427', [-0.02, 0.784, 0.01], { sides: 34 }).tube(0.05, 0.05, 0.014, '#a8455a', [-0.02, 0.785, 0.01], { sides: 22 });
    for (const r of [0.08, 0.105, 0.13]) c.ring(r, 0.0016, '#4a4146', [-0.02, 0.791, 0.01], [Q, 0, 0]);
    c.rod([0.19, 0.68, 0.02], [0.25, 0.68, 0.02], 0.009, '#c9a45f').rod([0.25, 0.68, 0.02], [0.25, 0.62, 0.02], 0.009, '#c9a45f').ball(0.018, P.wood, [0.25, 0.61, 0.02], { detail: 1 });
    // The horn, open like a flower
    c.rod([0.13, 0.78, -0.13], [0.13, 0.98, -0.15], 0.02, '#c9a45f', 0.022, 10).rod([0.13, 0.98, -0.15], [0.03, 1.02, -0.05], 0.022, '#c9a45f', 0.03, 10);
    const horn = petalHorn();
    c.add(horn, (x, y, z, col) => { col.set('#d8b56f').lerp(new Color('#a97f3d'), 0.5 + 0.5 * Math.sin(Math.atan2(y - 1.12, x) * 8 + z * 4)); }, { at: [0.03, 1.02, -0.05], turn: [1.0, 0, 0.25], size: [0.84, 0.92, 0.84] });
    return c;
  },
  shellchair(P) {
    const c = new Clay();
    const [a, b] = P.bed === 'channels' ? ['#c98f98', '#b87b87'] : P.bed === 'carved' ? ['#7d8a62', '#6b7852'] : [P.chair[0] === P.main ? P.soft : P.main, P.main2];
    const ribs = 11;
    for (let i = 0; i < ribs; i++) { const t = (i / (ribs - 1) - 0.5) * 2; const lean = t * 1.3; const long = 0.86 - Math.abs(t) ** 3 * 0.24; c.ball(0.5, i % 2 ? b : a, [Math.sin(lean) * long * 0.48, 0.4 + Math.cos(lean) * long * 0.52, -0.33 + Math.abs(t) ** 2 * 0.36 - Math.cos(lean) * 0.07], { size: [0.33, long * 1.06, 0.24], turn: [-0.14, -t * 0.7, -lean], detail: 4 }); }
    c.ball(0.47, a, [0, 0.45, 0.05], { size: [1.06, 0.32, 1], detail: 4 }).tube(0.47, 0.42, 0.14, b, [0, 0.33, 0.02], { sides: 34 }).tube(0.43, 0.43, 0.02, P.metal, [0, 0.255, 0.02], { sides: 34 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) c.rod([x * 0.27, 0.26, z * 0.27], [x * 0.33, 0, z * 0.33], 0.022, P.metal, 0.012);
    c.ball(0.075, '#f3e6d8', [0.02, 0.73, -0.16], { size: [2.1, 1.7, 0.9], turn: [-0.2, 0, 0], detail: 3 });
    return c;
  },
  cat() { return { solid: catBody(false) }; },
  ginger() {
    const head = catHead(true, GINGER);
    head.applyMatrix4(new Matrix4().compose(new Vector3(...CAT_HEAD.curl), new Quaternion().setFromEuler(new Euler(0.5, 0.5, 0)), new Vector3(1, 1, 1)));
    return { solid: mergeGeometries([catBody(true, GINGER), head])! };
  },
  ...MORE,
  ...FINDS,
};
const coneOf = (r: number, h: number) => { const c = new Clay().tube(0.02, r, h, '#fff', [0, 0, 0], { sides: 4, turn: [0, Math.PI / 4, 0] }).fire(); c.deleteAttribute('color'); return c; };
function petalHorn() {
  const [rows, cols] = [16, 48];
  const at = (r: number, i: number): Vec => { const t = r / rows; const a = (i / cols) * Math.PI * 2; const w = 0.03 + 0.045 * t + 0.27 * t ** 3.2; const k = 1 + 0.07 * Math.abs(Math.sin(a * 4)) * t ** 3; return [Math.cos(a) * w * k, t * 0.46 - 0.05 * t ** 6 * (1 - Math.abs(Math.sin(a * 4))), Math.sin(a) * w * k]; };
  const pos: number[] = [];
  // Both sides, so that it can be seen from within
  for (let r = 0; r < rows; r++) for (let i = 0; i < cols; i++) { const q = [at(r, i), at(r + 1, i), at(r, i + 1), at(r + 1, i + 1)] as const; for (const k of [0, 1, 2, 2, 1, 3, 0, 2, 1, 2, 3, 1]) pos.push(...q[k]!); }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.computeVertexNormals();
  return g;
}

const made = new Map<string, Made>();
/** Built once per style and kept. */
export function thing(id: ThingId, style: RoomStyle): Made {
  const k = `${id} ${style}`;
  if (!made.has(k)) { const lamp = new Clay(); const c = BUILD[id](LOOKS[style], lamp); made.set(k, c instanceof Clay ? { solid: c.fire(), ...(!lamp.empty && { lamp: lamp.fire() }) } : c); }
  return made.get(k)!;
}
