import { BufferGeometry, CanvasTexture, Color, Euler, Matrix4, Shape, SRGBColorSpace, Vector3 } from 'three';
import type { HabitColor, RoomId, RoomStyle } from '@/lib/model';
import { LOOKS } from './looks';
import { Clay, type Vec } from './shapes';

/** What the days leave in the room: a flower for every habit, a candle for every ritual, books, letters. */
const Q = Math.PI / 2;
export const TONES: Record<HabitColor, [string, string]> = { rose: ['#d8899c', '#bd6680'], coral: ['#df8c70', '#c96f53'], amber: ['#e3b062', '#cc9341'], green: ['#a9bd80', '#8aa160'], teal: ['#84b0b0', '#64959a'], plum: ['#9b7cae', '#7d5c93'] };

/** How far a flower has come: a sprout, a bud, half open, open, in full bloom. It only ever goes up. */
export const stageOf = (ticks: number) => (ticks < 1 ? 0 : ticks < 4 ? 1 : ticks < 10 ? 2 : ticks < 25 ? 3 : 4);
const HIGH = [0.2, 0.52, 0.74, 0.94, 1.12];

/** Turns a petal so that it points along `way` and shows its flat side towards `face`. */
const aim = (way: Vector3, face: Vector3): Vec => { const z = face.clone().addScaledVector(way, -face.dot(way)).normalize(); const e = new Euler().setFromRotationMatrix(new Matrix4().makeBasis(new Vector3().crossVectors(way, z), way, z)); return [e.x, e.y, e.z]; };

function bloom(c: Clay, at: Vec, face: Vector3, [light, deep]: [string, string], open: number, size: number) {
  const u = new Vector3(0, 1, 0).cross(face).normalize();
  const v = new Vector3().crossVectors(face, u);
  const heart = new Vector3(...at);
  // Rings of petals, the outer ones lie flat and the inner ones stand
  const rings: [n: number, long: number, wide: number, cup: number, color: string][] = open > 2 ? [[9, 0.19, 0.5, 0.18, light], [7, 0.15, 0.55, 0.62, deep], [5, 0.1, 0.62, 1.0, light]] : open > 1 ? [[8, 0.17, 0.52, 0.42, light], [6, 0.12, 0.6, 0.85, deep]] : [[6, 0.15, 0.6, 0.98, light], [4, 0.11, 0.7, 1.25, deep]];
  rings.forEach(([n, long, wide, cup, color], k) => { for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + k * 0.4; const way = u.clone().multiplyScalar(Math.cos(a) * Math.cos(cup)).addScaledVector(v, Math.sin(a) * Math.cos(cup)).addScaledVector(face, Math.sin(cup)); const p = heart.clone().addScaledVector(way, long * size * 0.56); c.ball((long * size) / 2, color, p.toArray(), { size: [wide, 1, 0.16], turn: aim(way, face), detail: 1 }); } });
  if (open > 1) { const m = heart.clone().addScaledVector(face, 0.03 * size); c.ball(0.032 * size, '#e9c27a', m.toArray(), { detail: 1 }); for (let i = 0; i < 7; i++) c.ball(0.011 * size, '#c08a3e', m.clone().addScaledVector(u, Math.cos(i * 0.9) * 0.03 * size).addScaledVector(v, Math.sin(i * 0.9) * 0.03 * size).addScaledVector(face, 0.02 * size).toArray(), { detail: 0 }); }
}

function flower(color: HabitColor, stage: number) {
  const c = new Clay();
  const [green, dark] = ['#7f9668', '#66804f'];
  const h = HIGH[stage]!;
  const tip: Vec = [0.05, h, 0.03];
  c.rod([0, 0, 0], tip, 0.015, dark, 0.011, 7);
  for (let i = 0; i < [2, 3, 3, 4, 5][stage]!; i++) { const s = i % 2 ? 1 : -1; const long = stage ? 0.24 : 0.17; c.leaf([0.03, h * (0.16 + i * 0.15) + 0.07, s * long * 0.36], [s * 0.95, i * 0.3, 0], long, i % 2 ? green : dark, 0.36); }
  if (!stage) return c.fire();
  const face = new Vector3(0.62, 0.46, 0.63).normalize();
  if (stage === 1) c.ball(0.062, TONES[color][0], [tip[0], h + 0.05, tip[2]], { size: [0.8, 1.3, 0.8] }).ball(0.05, TONES[color][1], [tip[0] + 0.015, h + 0.062, tip[2] + 0.01], { size: [0.75, 1.3, 0.75] }).ball(0.052, green, [tip[0], h + 0.012, tip[2]], { size: [0.9, 0.75, 0.9], detail: 1 });
  else bloom(c, tip, face, TONES[color], stage - 1, [1, 1.12, 1.26][stage - 2]!);
  if (stage === 4) { const side: Vec = [0.05, h * 0.7, -0.17]; c.rod([0.03, h * 0.42, 0.01], side, 0.01, dark, 0.008, 6); bloom(c, side, new Vector3(0.6, 0.4, 0.2).normalize(), TONES[color], 1, 0.8); }
  return c.fire();
}
const flowers = new Map<string, BufferGeometry>();
export const habitFlower = (color: HabitColor, stage: number) => { const k = color + stage; if (!flowers.has(k)) flowers.set(k, flower(color, stage)); return flowers.get(k)!; };
/** The front row of the flower box. */
export const MOST_FLOWERS = 9;
export const flowerPlace = (i: number, n: number): Vec => [-2.49 + (n > 5 && i % 2 ? -0.11 : 0), 0.79, 1.15 + (n < 2 ? 0 : (i / (n - 1) - 0.5) * Math.min(1.24, (n - 1) * 0.29))];

/** A small round table by the armchair with a candle for every ritual. */
export const TRAY: Vec = [2.7, 0, 1.1];
const TALL = [0.24, 0.15, 0.19, 0.11, 0.21, 0.13];
const candleAt = (i: number, n: number): Vec => { const a = n === 1 ? 0 : (i / n) * Math.PI * 2 + 0.9; const r = n === 1 ? 0 : 0.13; return [Math.cos(a) * r, 0.555 + TALL[i]!, Math.sin(a) * r]; };
export const flameAt = (i: number, n: number): Vec => { const [x, y, z] = candleAt(i, n); return [TRAY[0] + x, y + 0.045, TRAY[2] + z]; };
export const MOST_CANDLES = 6;
export function tray(style: RoomStyle, n: number) {
  const P = LOOKS[style];
  const c = new Clay();
  c.tube(0.23, 0.23, 0.03, P.stone, [0, 0.52, 0], { sides: 30 }).tube(0.235, 0.235, 0.012, P.metal, [0, 0.503, 0], { sides: 30 }).ring(0.222, 0.01, P.metal, [0, 0.54, 0], [Q, 0, 0]);
  for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.4; c.rod([Math.cos(a) * 0.17, 0.5, Math.sin(a) * 0.17], [Math.cos(a) * 0.2, 0, Math.sin(a) * 0.2], 0.013, P.metal, 0.01, 6); }
  for (let i = 0; i < n; i++) { const [x, y, z] = candleAt(i, n); const col = [P.ivory, P.blush, P.ivory, P.soft, P.ivory, P.oat][i]!; c.tube(0.04, 0.042, TALL[i]!, col, [x, y - TALL[i]! / 2, z], { sides: 16 }).tube(0.055, 0.055, 0.01, P.metal, [x, 0.54, z], { sides: 18 }).tube(0.004, 0.004, 0.025, '#4b352a', [x, y + 0.012, z], { sides: 5 }); }
  return c.fire();
}
export const flame = () => new Clay().ball(0.021, (_x, y, _z, col) => col.set(y > 0.01 ? '#ffd98a' : '#fff4d2'), [0, 0, 0], { size: [0.8, 1.9, 0.8], detail: 2 }).fire();

/** Finished books, in their own colours, on the two shelves that wait for them. */
export const MOST_BOOKS = 44;
export type BookTone = HabitColor;
const SPINE: Record<BookTone, string> = { rose: '#a65468', coral: '#b5694f', amber: '#bd9450', green: '#6d8463', teal: '#5b7d86', plum: '#6b5576' };
function bookPlace(i: number, n: number) {
  const each = Math.min(0.058, 1.2 / Math.max(n, 1));
  const inRow = Math.floor(0.6 / each);
  const top = i >= inRow;
  return { x: 2.3 + (top ? -0.08 + (i - inRow) * each : -0.53 + i * each) + each / 2, y: top ? 1.4 : 0.8, wide: each - 0.004 };
}
function spine(c: Clay, tone: BookTone, i: number, n: number, x: number, y: number, z: number) {
  const { wide } = bookPlace(i, n);
  const [tall, deep] = [0.36 + ((i * 5) % 7) * 0.017, 0.29 + (i % 3) * 0.012];
  c.box(wide, tall, deep, SPINE[tone], [x, y + tall / 2, z], { r: 0.005, fine: 1 }).box(wide * 0.92, tall - 0.02, deep - 0.02, '#f3eadb', [x, y + tall / 2 + 0.004, z - 0.006], { r: 0 });
  for (const k of i % 2 ? [0.82] : [0.86, 0.8, 0.16]) c.box(wide * 0.8, 0.01, 0.004, '#e6c98f', [x, y + tall * k, z + deep / 2 + 0.001], { r: 0 });
}
export function booksOn(list: BookTone[], n = list.length) {
  const c = new Clay();
  list.forEach((tone, i) => { const p = bookPlace(i, n); spine(c, tone, i, n, p.x, p.y, -2.66); });
  return list.length ? c.fire() : new BufferGeometry();
}
/** The last book on its own, around 0, so it can glide to its place. */
export function newBook(tone: BookTone, i: number, n: number) { const c = new Clay(); spine(c, tone, i, n, 0, 0, 0); const p = bookPlace(i, n); return { shape: c.fire(), at: [p.x, p.y, -2.66] as Vec }; }

export function envelope(style: RoomStyle) {
  const c = new Clay();
  const [w, h] = [0.56, 0.38];
  c.box(w, h, 0.016, '#fdf6ea', [0, h / 2, 0], { r: 0.004 });
  const flap = new Shape();
  flap.moveTo(-w / 2 + 0.004, h - 0.004); flap.lineTo(w / 2 - 0.004, h - 0.004); flap.lineTo(0.03, h * 0.45); flap.lineTo(-0.03, h * 0.45); flap.closePath();
  c.slab(flap, 0.004, '#f3e4d0', { at: [0, 0, 0.008] });
  for (const s of [-1, 1]) c.rod([s * (w / 2 - 0.006), h - 0.006, 0.013], [s * 0.03, h * 0.45, 0.014], 0.0035, '#cfb493', 0.0035, 5).rod([s * (w / 2 - 0.006), 0.008, 0.009], [s * 0.1, h * 0.42, 0.009], 0.003, '#dcc6a8', 0.003, 5);
  const seal = style === 'japanese' ? '#a65f42' : style === 'cozy' || style === 'boho' ? '#a8472f' : '#8c1d3b';
  c.tube(0.058, 0.062, 0.018, seal, [0, h * 0.47, 0.02], { turn: [Q, 0, 0], sides: 20 });
  for (let i = 0; i < 5; i++) c.ball(0.014, new Color(seal).offsetHSL(0, 0, 0.12).getStyle(), [Math.cos(i * 1.257 + 0.3) * 0.02, h * 0.47 + Math.sin(i * 1.257 + 0.3) * 0.02, 0.031], { size: [1, 1, 0.4], detail: 1 });
  return c.fire();
}

/** Where a corner of the home that is all done shines in the room. */
export const SHINE: Record<RoomId, Vec[]> = {
  living: [[1.72, 1.12, 0.5], [2.3, 1.36, 0.0], [0.9, 0.3, 0.9]],
  kitchen: [[0.3, 1.45, -2.2], [1.05, 1.36, -2.15], [1.52, 1.62, -2.35]],
  bedroom: [[-1.2, 1.14, -0.6], [-2.1, 1.22, -1.4], [-1.0, 1.3, -1.9]],
  bathroom: [[-2.7, 2.14, 2.2], [-2.7, 1.34, 2.72], [-2.7, 0.8, 2.1]],
  other: [[1.9, 2.95, -2.4], [2.76, 1.95, -2.4], [1.84, 1.1, -2.4]],
};

/** Two small pictures drawn on the spot: a soft glow and a star with four points. */
function light(star: boolean) {
  const el = document.createElement('canvas');
  el.width = el.height = 64;
  const g = el.getContext('2d')!;
  const soft = (r: number, strong: number) => { const f = g.createRadialGradient(32, 32, 0, 32, 32, r); f.addColorStop(0, `rgba(255,255,255,${strong})`); f.addColorStop(0.35, `rgba(255,255,255,${strong * 0.32})`); f.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = f; g.fillRect(0, 0, 64, 64); };
  soft(star ? 17 : 32, star ? 0.9 : 0.75);
  if (star) { g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; const r = i % 2 ? 4 : 31; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.fill(); }
  const t = new CanvasTexture(el);
  t.colorSpace = SRGBColorSpace;
  return t;
}
export const lights = () => ({ glow: light(false), star: light(true) });
