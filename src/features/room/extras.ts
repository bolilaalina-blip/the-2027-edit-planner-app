import type { Look } from './looks';
import { Clay, arch, type Vec } from './shapes';

/** Things that only some bedrooms have: string lights, a paper lantern, macrame, a gallery wall, big leaves. */
const Q = Math.PI / 2;

/** Branches with small oval leaves. */
export function branch(c: Clay, P: Look, at: Vec, to: Vec, leaves: number, color: string, color2: string, long = 0.13) {
  c.rod(at, to, 0.009, P.dark, 0.004, 5);
  for (let i = 0; i < leaves; i++) { const t = 0.3 + (0.72 * i) / leaves; const s = i % 2 ? 1 : -1; const p = at.map((v, k) => v + (to[k]! - v) * t) as Vec; const a = i * 1.9; c.leaf([p[0] + Math.cos(a) * 0.055, p[1] + 0.03, p[2] + Math.sin(a) * 0.055], [s * 0.5, -a, s * 0.75], long, i % 3 ? color : color2); }
}
/** Blossom on a bare branch. */
export function blossoms(c: Clay, P: Look, at: Vec, to: Vec, n: number, r = 0.035) {
  c.rod(at, to, 0.012, P.dark, 0.005, 6);
  for (let i = 0; i < n; i++) { const t = 0.35 + (0.68 * i) / n; const a = i * 2.2; const p = at.map((v, k) => v + (to[k]! - v) * t) as Vec; const [x, y, z] = [p[0] + Math.cos(a) * 0.05, p[1] + 0.02, p[2] + Math.sin(a) * 0.05]; const [petal, heart] = P.flowers[i % 6]!; for (let k = 0; k < 4; k++) { const b = k * 1.57; c.ball(r, petal, [x + Math.cos(b) * r * 0.75, y, z + Math.sin(b) * r * 0.75], { detail: 1, size: [1, 0.6, 1] }); } c.ball(r * 0.5, heart, [x, y + r * 0.4, z], { detail: 1 }); }
}
/** A plant with big leaves on long stems. */
export function leafy(c: Clay, P: Look, at: Vec, n: number, tall: number, long: number, wide = 0.45) {
  for (let i = 0; i < n; i++) { const a = i * 2.4; const up = tall * (0.62 + ((i * 3) % 5) * 0.1); const out = 0.16 + ((i * 7) % 4) * 0.06; const tip: Vec = [at[0] + Math.cos(a) * out, at[1] + up, at[2] + Math.sin(a) * out]; c.rod(at, tip, 0.012, P.olive2, 0.008, 6); c.leaf([tip[0] + Math.cos(a) * long * 0.25, tip[1] + long * 0.18, tip[2] + Math.sin(a) * long * 0.25], [Math.sin(a) * 0.95, -a, -Math.cos(a) * 0.95], long, i % 3 ? P.olive : P.moss, wide); }
}
/** Leaves that hang down from a pot or a rail. */
export function trailing(c: Clay, P: Look, at: Vec, strands: number, long: number, spread: Vec) {
  for (let s = 0; s < strands; s++) { const u = strands === 1 ? 0 : s / (strands - 1) - 0.5; const len = long * (0.6 + ((s * 5) % 4) * 0.13); const n = Math.round(len / 0.075); for (let i = 0; i < n; i++) c.leaf([at[0] + spread[0] * u + Math.sin(i * 1.3 + s) * 0.022, at[1] - i * 0.075, at[2] + spread[2] * u + Math.cos(i * 1.7 + s) * 0.022], [0.3, i * 1.1 + s, i % 2 ? 0.7 : -0.7], 0.105, (i + s) % 3 ? P.olive : P.moss, 0.6); }
}

/** Small bulbs in loose swags along both walls. */
const swag = (side: number, s: number, t: number): Vec => { const a = -2.9 + (s + t) * 1.45; const y = 3.4 - Math.sin(t * Math.PI) * 0.26; return side ? [-2.93, y, a] : [a, y, -2.93]; };
export const BULBS: Vec[] = [0, 1].flatMap((side) => [0, 1, 2, 3].flatMap((s) => Array.from({ length: 8 }, (_, i) => swag(side, s, (i + 0.5) / 8))));
export function stringLights(c: Clay, lamp: Clay, P: Look) {
  for (const side of [0, 1]) for (let s = 0; s < 4; s++) {
    const point = (t: number) => swag(side, s, t);
    for (let i = 0; i < 8; i++) { c.rod(point(i / 8), point((i + 1) / 8), 0.006, P.dark, 0.006, 4); const [x, y, z] = point((i + 0.5) / 8); lamp.ball(0.034, '#ffe9b8', [x, y - 0.035, z], { detail: 1 }); }
    c.ball(0.02, P.metal, point(0), { detail: 1 });
  }
}
/** Prints without frames above the bed. */
function snapshots(c: Clay, P: Look) {
  const tones = [P.main, P.blush, P.oat, P.olive, P.soft, P.sand, P.rose, P.linen, P.clay, P.slate, P.main3, P.oat];
  for (let i = 0; i < 12; i++) { const [x, y] = [-2.35 + (i % 6) * 0.29, 2.72 - Math.floor(i / 6) * 0.4]; const turn: Vec = [0, 0, ((i * 5) % 5 - 2) * 0.03]; c.box(0.23, 0.29, 0.008, P.ivory, [x, y, -2.99], { r: 0, turn }).box(0.19, 0.2, 0.008, tones[i]!, [x, y + 0.025, -2.986], { r: 0, turn }).disc(0.05, tones[(i + 5) % 12]!, [x, y + 0.02, -2.98], [0, 0, 0], 12, i % 2 ? Math.PI : Math.PI * 2); }
}
/** Gold frames with dark little paintings. */
function gallery(c: Clay, P: Look) {
  const list: [number, number, number, number, string, string][] = [[-1.72, 2.72, 0.62, 0.8, '#3d2f26', '#a8865a'], [-2.4, 2.86, 0.42, 0.52, '#2f3b36', '#8d9a7a'], [-2.4, 2.24, 0.42, 0.42, '#4a2a26', '#b0705f'], [-1.06, 2.9, 0.4, 0.44, '#33302a', '#c2a878'], [-1.06, 2.32, 0.4, 0.56, '#2c3a40', '#93a0ab'], [-0.5, 2.6, 0.36, 0.46, '#402c22', '#a5803f']];
  list.forEach(([x, y, w, h, ground, mark], i) => {
    c.box(w, h, 0.05, P.metal, [x, y, -2.965], { r: 0.018 }).box(w - 0.05, h - 0.05, 0.05, P.metal2, [x, y, -2.955], { r: 0.008 }).box(w - 0.09, h - 0.09, 0.05, ground, [x, y, -2.95], { r: 0 });
    const f = -2.923;
    if (i % 3 === 0) c.disc(w * 0.13, mark, [x, y + h * 0.1, f], [0, 0, 0], 20).disc(w * 0.27, mark, [x, y - h * 0.27, f], [0, 0, 0], 20, Math.PI);
    else if (i % 3 === 1) c.disc(w * 0.3, mark, [x - w * 0.06, y - h * 0.24, f], [0, 0, 0], 20, Math.PI).disc(w * 0.07, '#e3cfae', [x + w * 0.18, y + h * 0.18, f + 0.001], [0, 0, 0]);
    else { c.box(0.008, h * 0.4, 0.003, mark, [x, y - h * 0.06, f], { r: 0 }); for (let k = 0; k < 5; k++) c.disc(0.032, k % 2 ? mark : '#d9b795', [x + Math.cos(k * 1.26) * 0.05, y + h * 0.15 + Math.sin(k * 1.26) * 0.05, f + 0.001], [0, 0, 0], 12); }
  });
}
/** Knotted cotton on a wooden rod. */
function macrame(c: Clay, P: Look) {
  const [x, y, z] = [-1.72, 3.12, -2.94];
  c.rod([x - 0.62, y, z], [x + 0.62, y, z], 0.022, P.wood).rod([x - 0.5, y, z], [x, y + 0.24, z], 0.006, P.linen).rod([x + 0.5, y, z], [x, y + 0.24, z], 0.006, P.linen);
  for (let i = 0; i <= 26; i++) { const u = i / 13 - 1; const len = 0.24 + (1 - Math.abs(u)) * 0.5; c.rod([x + u * 0.54, y, z + 0.02], [x + u * 0.54, y - len, z + 0.02], 0.013, i % 2 ? '#f3e8d4' : '#e6d6bd', 0.011, 5); }
  for (let row = 0; row < 3; row++) for (let i = 0; i <= 6 - row * 2; i++) { const a = x - 0.42 + row * 0.14 + i * 0.14; const b = y - 0.13 - row * 0.12; for (const s of [-1, 1]) c.rod([a, b, z + 0.04], [a + s * 0.07, b - 0.11, z + 0.04], 0.012, '#f8efdd', 0.012, 5); c.ball(0.02, '#e6d6bd', [a, b, z + 0.045], { detail: 1 }); }
}
/** A lamp over the bed: washi paper on bamboo ribs, or woven rattan. */
function pendant(c: Clay, lamp: Clay, P: Look, paper: boolean) {
  const [x, y, z] = [-1.15, 3.1, -1.55];
  c.rod([x, y + (paper ? 0.36 : 0.3), z], [x, 3.98, z], 0.008, P.dark, 0.008, 5);
  if (paper) { lamp.ball(0.4, '#fff1d3', [x, y, z], { size: [1, 0.88, 1], detail: 3 }); for (let i = -4; i <= 4; i++) { const t = (i / 5) * 1.3; c.ring(Math.cos(t) * 0.402, 0.005, '#d9c29a', [x, y + Math.sin(t) * 0.354, z], [Q, 0, 0]); } c.tube(0.09, 0.09, 0.02, P.dark, [x, y + 0.35, z]); return; }
  lamp.ball(0.09, '#ffe6b0', [x, y - 0.06, z], { detail: 2 });
  for (let i = 0; i < 22; i++) { const a = (i / 22) * Math.PI * 2; const p = (r: number, h: number): Vec => [x + Math.cos(a) * r, y + h, z + Math.sin(a) * r]; c.rod(p(0.07, 0.3), p(0.26, 0.14), 0.011, P.metal, 0.011, 5).rod(p(0.26, 0.14), p(0.4, -0.16), 0.011, P.metal2, 0.011, 5); }
  for (const [r, h] of [[0.08, 0.3], [0.26, 0.14], [0.335, -0.01], [0.4, -0.16]] as const) c.ring(r, 0.016, P.metal, [x, y + h, z], [Q, 0, 0]);
}
/** A tall scroll with one brush circle. */
function scroll(c: Clay, P: Look) {
  const [x, y, z] = [-2.955, 2.3, 0.78];
  c.box(0.012, 1.42, 0.52, P.oat, [x, y, z], { r: 0 }).box(0.014, 1.0, 0.44, P.ivory, [x + 0.003, y + 0.02, z], { r: 0 }).rod([x + 0.01, y - 0.72, z - 0.31], [x + 0.01, y - 0.72, z + 0.31], 0.024, P.dark).rod([x + 0.01, y + 0.72, z - 0.29], [x + 0.01, y + 0.72, z + 0.29], 0.016, P.dark);
  c.ring(0.135, 0.017, P.metal, [x + 0.014, y + 0.16, z], [0, Q, 0], 5.7).box(0.004, 0.09, 0.09, P.clay, [x + 0.012, y - 0.33, z + 0.12], { r: 0 });
  for (let i = 0; i < 3; i++) c.box(0.004, 0.065, 0.035, P.metal, [x + 0.012, y - 0.16 - i * 0.09, z - 0.02], { r: 0, turn: [i * 0.5, 0, 0] });
}

/** The lamp over the bed is apart, so that another one can take its place. */
export function finish(style: string, c: Clay, lamp: Clay, P: Look, over: { solid: Clay; lamp: Clay }) {
  if (style === 'academia') { gallery(c, P); c.ball(0.17, '#7d8f86', [2.02, 3.04, -2.7], { detail: 3 }).ring(0.2, 0.012, P.metal, [2.02, 3.04, -2.7], [0.3, 0.6, 0]).rod([2.02, 2.72, -2.7], [2.02, 2.87, -2.7], 0.02, P.metal).tube(0.09, 0.11, 0.03, P.wood2, [2.02, 2.66, -2.7]); candles(c, lamp, P); }
  if (style === 'cozy') { stringLights(c, lamp, P); snapshots(c, P); trailing(c, P, [-2.72, 3.4, -2.35], 3, 1.5, [0, 0, 0.3]); trailing(c, P, [-2.72, 3.4, 0.02], 3, 1.25, [0, 0, 0.3]); candles(c, lamp, P); }
  if (style === 'japanese') { pendant(over.solid, over.lamp, P, true); scroll(c, P); }
  if (style === 'boho') { macrame(c, P); pendant(over.solid, over.lamp, P, false); trailing(c, P, [-2.72, 3.38, -2.3], 3, 1.1, [0, 0, 0.3]); hanging(c, P); }
}
function candles(c: Clay, lamp: Clay, P: Look) { for (const [x, z, h] of [[-0.6, -2.42, 0.13], [-0.7, -2.5, 0.2]] as const) { c.tube(0.028, 0.028, h, P.ivory, [x, 0.66 + h / 2, z]).tube(0.045, 0.045, 0.015, P.metal, [x, 0.665, z]); lamp.ball(0.017, '#ffcf73', [x, 0.695 + h, z], { size: [0.8, 1.7, 0.8], detail: 1 }); } }
/** A pot in a cotton hanger by the prints. */
function hanging(c: Clay, P: Look) { const [x, y, z] = [-2.62, 2.75, 1.75]; for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4; c.rod([x, 3.6, z], [x + Math.cos(a) * 0.17, y, z + Math.sin(a) * 0.17], 0.006, P.linen, 0.006, 4); } c.pot([[0, -0.2], [0.09, -0.19], [0.16, -0.06], [0.17, 0.02], [0.14, 0.02]], P.clay, [x, y, z]).disc(0.14, P.soil, [x, y + 0.005, z], [-Q, 0, 0]); leafy(c, P, [x, y, z], 9, 0.24, 0.2, 0.5); trailing(c, P, [x + 0.12, y - 0.02, z], 4, 0.6, [0.1, 0, 0.28]); }

export const rattanHead = (c: Clay, P: Look, x: number) => {
  // A sunburst: ribs between a small and a big arch
  const [y, z] = [0.62, -2.88];
  for (const [r, thick] of [[0.95, 0.035], [0.9, 0.014], [0.6, 0.018], [0.32, 0.022]] as const) c.ring(r, thick, thick > 0.03 ? P.metal2 : P.metal, [x, y, z], undefined, Math.PI);
  for (let i = 0; i <= 30; i++) { const a = (i / 30) * Math.PI; c.rod([x + Math.cos(a) * 0.32, y + Math.sin(a) * 0.32, z], [x + Math.cos(a) * 0.93, y + Math.sin(a) * 0.93, z], 0.011, i % 2 ? P.metal : P.metal2, 0.011, 5); }
  c.disc(0.32, P.metal, [x, y, z - 0.005], [0, 0, 0], 24, Math.PI);
  for (const s of [-1, 1]) c.rod([x + s * 0.95, 0.05, z], [x + s * 0.95, y + 0.02, z], 0.035, P.metal2);
};
export const carvedHead = (c: Clay, P: Look, x: number) => {
  c.slab(arch(1.86, 1.72), 0.08, P.wood, { at: [x, 0.24, -2.95] }, { segments: 30 }).slab(arch(1.6, 1.5), 0.03, P.wood2, { at: [x, 0.3, -2.86] }, { segments: 30 }).slab(arch(1.46, 1.4), 0.03, P.wood, { at: [x, 0.32, -2.845] }, { segments: 30 });
  for (const s of [-1, 1]) c.tube(0.05, 0.055, 1.5, P.wood2, [x + s * 0.97, 0.75, -2.88]).ball(0.075, P.wood2, [x + s * 0.97, 1.56, -2.88]).tube(0.045, 0.05, 0.8, P.wood2, [x + s * 0.97, 0.4, -0.02]).ball(0.065, P.wood2, [x + s * 0.97, 0.85, -0.02]);
  c.box(1.9, 0.36, 0.07, P.wood, [x, 0.5, -0.02], { r: 0.02 });
};
