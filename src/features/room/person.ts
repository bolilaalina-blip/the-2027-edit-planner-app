import { EYE_TONES, HAIR_TONES, SKINS } from '@/data/me';
import type { Me } from '@/lib/model';
import { Color } from 'three';
import { ARM, Body, LEFT, LEG, SHOULDER, TORSO, Y, blend, headOf, joint, mix, move, ringAt, slice, smooth, trunk, type Bone, type Ring, type Tint } from './body';
import { dress } from './clothes';
import type { Vec } from './shapes';

export { BONES, PARENT, Y, jointsOf, type Bone } from './body';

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
  // Curls lie evenly over a dome, and below its middle hang straight down
  const cloud = (n: number, r: number, [rx, up, rz]: [number, number, number], low: (a: number) => number) => b.hard('head', (c) => { for (let i = 0; i < n; i++) { const a = i * 2.39996; const v = 1 - ((i + 0.5) / n) * 1.95; const y = 2.44 + v * up; if (y < low(Math.abs(Math.atan2(Math.sin(a), Math.cos(a))))) continue; const k = (v > 0 ? Math.sqrt(1 - v * v) : 1 + v * 0.1) * (0.97 + ((i * 7) % 5) * 0.015); c.ball(r * (0.85 + ((i * 3) % 4) * 0.11), i % 3 ? tone : i % 2 ? dark : light, [Math.sin(a) * rx * k, y, Math.cos(a) * rz * k - 0.012], { detail: 1 }); } });
  if (me.hair === 'curls') { const l = line(2.54, 2.2, 2.12, 0.6); mantle(l, () => 0.036, tone); cloud(210, 0.046, [0.2, 0.27, 0.215], l); }
  if (me.hair === 'afro') { const l = line(2.55, 2.32, 2.24, 0.62); mantle(l, (_a, y) => 0.075 * smooth(2.2, 2.44, y) + 0.02, tone, 2.765); cloud(255, 0.053, [0.262, 0.32, 0.272], l); }
  if (me.hair === 'pixie') mantle((a, s) => mix(mix(2.505 + 0.04 * Math.sin((s + 0.5) * 2) + 0.012 * Math.sin(s * 17), 2.335 + 0.012 * Math.sin(a * 30), smooth(0.6, 0.95, a)), 2.235, smooth(1.4, 2.1, a)), (a, y) => 0.017 + 0.02 * smooth(2.42, 2.58, y) + 0.005 * Math.sin(a * 14 + y * 60));
  if (me.hair === 'crop') mantle((a, s) => mix(mix(2.54 + 0.008 * Math.sin(s * 19), 2.385, smooth(0.6, 0.95, a)), 2.27, smooth(1.4, 2.1, a)), (a, y) => 0.005 + (0.024 + 0.007 * Math.sin(a * 13 + y * 45)) * smooth(2.46, 2.56, y), (x, y, z) => blend(strand(Math.atan2(x, z)), skin, 0.3 * smooth(2.52, 2.38, y)), 2.71);
  if (me.hair === 'buzz') mantle((a) => mix(mix(2.545, 2.4, smooth(0.6, 0.95, a)), 2.27, smooth(1.4, 2.1, a)), () => 0.004, blend(tone, skin, 0.3), 2.656);
  if (me.hair === 'scarf') {
    // One piece of cloth from the crown to the shoulders with an oval left open for the face. The reader's hair colour chooses it.
    const silk = blend(tone, '#c9a0a0', 0.3);
    const [light, dark, edge] = [blend(silk, '#fff3e8', 0.3), blend(silk, '#2a171d', 0.26), blend(silk, '#fff6ec', 0.72)];
    const fold: Tint = (x, y, z) => { const n = Math.sin(Math.atan2(x, z + 0.02) * 5 + y * 26); return n > 0 ? blend(silk, light, n * 0.55) : blend(silk, dark, -n * 0.5); };
    const hang = (_x: number, y: number): [Bone, number][] => { const t = smooth(2.1, 2.25, y); return [['head', t], ['chest', 1 - t]]; };
    const veil: Ring[] = [[2.69, 0.004, 0.004, 0, -0.012], [2.688, 0.036, 0.04, 0, -0.012], [2.678, 0.072, 0.08, 0, -0.012], [2.65, 0.112, 0.125, 0, -0.012], [2.6, 0.143, 0.16, 0, -0.012], [2.53, 0.17, 0.189, 0, -0.012], [2.46, 0.18, 0.2, 0, -0.008], [2.39, 0.179, 0.197, 0, -0.003], [2.34, 0.171, 0.187, 0, 0.004], [2.29, 0.156, 0.172, 0, 0.014], [2.25, 0.139, 0.156, 0, 0.024], [2.21, 0.122, 0.143, 0, 0.028], [2.16, 0.118, 0.132, 0, 0.018], [2.11, 0.145, 0.134, 0, 0.008], [2.06, 0.19, 0.143, 0, 0.004], [2.0, 0.212, 0.158, 0, 0.008], [1.93, 0.21, 0.17, 0, 0.016], [1.84, 0.2, 0.17, 0, 0.018]];
    const face = (top: number, end: number, wide: number) => (y: number) => wide * Math.sqrt(Math.max(0, 1 - ((y - (top + end) / 2) / ((top - end) / 2)) ** 2));
    const wave = (a: number, y: number) => 0.035 * Math.sin(y * 48 + Math.cos(a) * 3 + a * 2) * smooth(2.24, 2.12, y);
    b.wrap({ rings: veil.map(([y, a, c, x, z]): Ring => [y - 0.004, Math.max(0.002, a - 0.007), Math.max(0.002, c - 0.007), x, z]), neck: 2.66, hem: 2.24, tint: dark, weigh: hang, gap: face(2.556, 2.2, 0.8), sides: 26, rows: 20, thick: 0.004 });
    b.wrap({ rings: veil, neck: 2.69, hem: 2.03, tint: fold, weigh: hang, gap: face(2.578, 2.212, 0.86), fold: wave, sides: 40, rows: 38, thick: 0.007 });
    // The loose end goes across to one shoulder
    const over = veil.map(([y, a, c, x, z]): Ring => [y, a + 0.014, c + 0.016, x, z]);
    const [from, to] = [(a: number) => 2.12 + 0.05 * Math.sin(a), (a: number) => 1.96 - 0.075 * Math.sin(a) - 0.03 * Math.cos(a)];
    b.wrap({ rings: over, neck: from, hem: to, tint: fold, weigh: hang, fold: (a, y) => 0.03 * Math.sin(y * 60 + a * 3), sides: 56, rows: 14, thick: 0.008 });
    b.wrap({ rings: over.map(([y, a, c, x, z]): Ring => [y, a + 0.005, c + 0.005, x, z]), neck: (a) => to(a) + 0.02, hem: (a) => to(a) + 0.006, tint: edge, weigh: hang, fold: (a, y) => 0.03 * Math.sin(y * 60 + a * 3), sides: 56, rows: 2, thick: 0.004 });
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
    const d = y - 2.343;
    const tall = d > 0 ? Math.exp(-((d / 0.042) ** 2)) : Math.exp(-((d / 0.0085) ** 2));
    const slim = mix(0.0115, 0.0075, smooth(0.0, 0.05, d));
    const wing = 0.007 * Math.exp(-(((Math.abs(x) - 0.0115) / 0.0065) ** 2) - ((y - 2.341) / 0.008) ** 2);
    const rim = Math.max(0, 1 - Math.max(Math.abs(x) / 0.036, Math.abs(y - 2.373) / 0.057) ** 6);
    nose.push([x, y, z(x, y) - 0.0012 + (0.026 * tall * Math.exp(-((x / slim) ** 2)) + wing) * rim]);
  }
  b.grid(nose, 19, skin, () => [['head', 1]], true);
  b.hard('head', (c) => {
    for (const s of [-1, 1]) {
      const [x, y] = [s * 0.067, 2.4];
      const f = z(x, y);
      const turn: Vec = [0, s * 0.36, 0];
      c.ball(0.036, '#fbf6f0', [x, y, f - 0.0085], { size: [1.1, 0.86, 0.45], turn, detail: 3 });
      c.ball(0.0245, iris, [x - s * 0.001, y + 0.001, f + 0.0022], { size: [1, 1, 0.4], turn }).ball(0.0125, '#140d0d', [x - s * 0.001, y + 0.001, f + 0.0082], { size: [1, 1, 0.4], turn, detail: 1 }).ball(0.0058, '#ffffff', [x + 0.0085, y + 0.0095, f + 0.0108], { detail: 1 }).ball(0.0028, '#ffffff', [x - 0.008, y - 0.008, f + 0.011], { detail: 1 });
      // The upper lid with its lashes, a soft lower lid, the brow
      const lid = (me.shape === 'boy' ? [[-0.037, 0.009], [-0.02, 0.0245], [0.008, 0.0295], [0.032, 0.019], [0.041, 0.007]] : [[-0.037, 0.009], [-0.02, 0.0245], [0.008, 0.03], [0.033, 0.0205], [0.054, 0.0285]]).map(([a, b]): Vec => [x + s * a!, y + b!, z(x + s * a!, y + b!) + 0.0035]);
      const line = me.shape === 'boy' ? [0.0014, 0.0026, 0.003, 0.0022, 0.001] : [0.0016, 0.0036, 0.0048, 0.0046, 0.0006];
      [0, 1, 2, 3].forEach((i) => c.rod(lid[i]!, lid[i + 1]!, line[i]!, '#2a191a', line[i + 1]!, 6));
      const arch = [[-0.034, 0.066], [-0.012, 0.0715], [0.014, 0.071], [0.041, 0.058]].map(([a, b]): Vec => [x + s * a!, y + b!, z(x + s * a!, y + b!) + 0.001]);
      const thick = me.shape === 'boy' ? 0.0058 : 0.0038;
      [0, 1, 2].forEach((i) => c.rod(arch[i]!, arch[i + 1]!, thick * (1 - i * 0.12), brow, thick * (i === 2 ? 0.45 : 0.88 - i * 0.12), 7));
      if (me.hair !== 'scarf') c.ball(0.03, skin, [s * 0.162, 2.375, -0.012], { size: [0.42, 1.15, 0.75], turn: [0, s * 0.3, 0] });
    }
    for (const s of [-1, 1]) c.ball(0.0034, shade, [s * 0.0072, 2.3335, z(0, 2.334) + 0.0095], { size: [1.3, 0.6, 1], detail: 1 });
    const m = z(0, 2.283);
    c.ball(0.032, lip, [0, 2.289, m - 0.003], { size: [0.94, 0.29, 0.44] }).ball(0.028, blend(lip, skin, 0.16), [0, 2.277, m - 0.002], { size: [0.9, 0.4, 0.5] });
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
  const torso = TORSO[me.shape];
  const skull = headOf(me.shape);
  const fine = (rings: Ring[]) => rings.flatMap((r, i) => { const n = rings[i + 1]; return n ? [r, ringAt(rings, (r[0] + n[0]) / 2)] : [r]; });

  b.limb(fine(skull), (x, y, z) => blend(skin, cheek, z > 0 ? Math.max(0, 1 - Math.hypot(Math.abs(x) - 0.1, (y - 2.33) * 1.15) / 0.062) : 0), () => [['head', 1]], 40);
  b.limb([[2.3, 0.056, 0.058, 0, -0.012], [2.2, 0.049, 0.052, 0, -0.012], [2.12, 0.0505, 0.0535, 0, -0.012], [2.07, 0.056, 0.058, 0, -0.01]], skin, (_x, y) => { const [h, n] = [smooth(2.18, 2.28, y), smooth(2.06, 2.14, y)]; return [['head', h], ['neck', n * (1 - h)], ['chest', 1 - n]]; }, 30);
  // What the clothes leave open
  const { arms, legs, chest } = dress(b, me, torso, skin);
  if (chest) b.limb(slice(torso, torso[0]![0], chest), skin, trunk, 30);
  for (const [k, s] of LEFT) {
    const x = s * SHOULDER[me.shape];
    b.limb(move(slice(ARM, Math.min(ARM[0]![0], arms), 1.24), x), skin, joint(`arm${k}`, `fore${k}`, Y.fore, 0.06), 14);
    b.limb(move(slice(LEG, legs, 0.07), s * 0.1), skin, joint(`leg${k}`, `shin${k}`, Y.shin));
    b.hard(`hand${k}`, (c) => { c.ball(0.038, skin, [x, 1.19, 0.004], { size: [0.5, 1.3, 0.86] }).ball(0.032, skin, [x - s * 0.004, 1.13, 0.01], { size: [0.46, 1.35, 0.8] }).ball(0.016, skin, [x - s * 0.011, 1.185, 0.036], { size: [0.75, 2, 0.8], turn: [-0.35, 0, 0] }); });
  }
  faceOf(b, me, skull, skin);
  hairOf(b, me, skull, skin);
  return b.fire();
}
