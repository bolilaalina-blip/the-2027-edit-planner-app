import { Color, Euler, Quaternion, Shape, Vector3 } from 'three';
import type { ThingId } from '@/data/shop';
import { blossoms } from './extras';
import type { Look } from './looks';
import { Clay, type Vec } from './shapes';

/** More things from the shop. They are built around 0, 0 like the others. */
const Q = Math.PI / 2;
const TAU = Math.PI * 2;
type Make = (P: Look, lamp: Clay) => Clay;
const mixed = (a: string, b: string, t: number) => `#${new Color(a).lerp(new Color(b), t).getHexString()}`;

const heart = (w: number) => { const s = new Shape(); const k = w / 2; s.moveTo(0, -k * 0.95); s.bezierCurveTo(-k * 0.5, -k * 0.5, -k * 1.12, -k * 0.12, -k, k * 0.42); s.bezierCurveTo(-k * 0.9, k * 0.98, -k * 0.2, k * 1.02, 0, k * 0.46); s.bezierCurveTo(k * 0.2, k * 1.02, k * 0.9, k * 0.98, k, k * 0.42); s.bezierCurveTo(k * 1.12, -k * 0.12, k * 0.5, -k * 0.5, 0, -k * 0.95); return s; };
const tufted = (a: string, b: string, n = 46) => (x: number, _y: number, z: number, c: Color) => { c.set(a).lerp(new Color(b), 0.5 + 0.5 * Math.sin(x * n) * Math.sin(z * n)); };

export const MORE = {
  tulips(P) {
    const c = new Clay();
    c.pot([[0, 0], [0.07, 0], [0.078, 0.04], [0.066, 0.12], [0.074, 0.2]], P.bed === 'platform' ? '#a65f42' : '#dfe6e2', [0, 0, 0]);
    const tones = [['#d9596b', '#b93d54'], ['#f3b7b4', '#e69a9c'], ['#fbeee2', '#f0d6c6'], ['#e98a6a', '#d2694c']] as const;
    for (let i = 0; i < 10; i++) {
      const a = i * 2.4; const out = i ? 0.07 + (i % 4) * 0.032 : 0; const up = 0.5 - out * 0.75 + (i % 3) * 0.025;
      const mid: Vec = [Math.cos(a) * out * 0.35, 0.3, Math.sin(a) * out * 0.35]; const tip: Vec = [Math.cos(a) * out * 1.25, up, Math.sin(a) * out * 1.25];
      const [light, deep] = tones[i % 4]!;
      c.rod([0, 0.14, 0], mid, 0.008, '#7f9668', 0.007, 5).rod(mid, tip, 0.007, '#8aa273', 0.006, 5).ball(0.036, deep, [tip[0], tip[1] + 0.035, tip[2]], { size: [0.9, 1.35, 0.9], detail: 2 });
      for (let k = 0; k < 3; k++) { const b = k * 2.09 + i; c.ball(0.032, light, [tip[0] + Math.cos(b) * 0.018, tip[1] + 0.042, tip[2] + Math.sin(b) * 0.018], { size: [0.8, 1.55, 0.8], turn: [Math.sin(b) * 0.16, 0, -Math.cos(b) * 0.16], detail: 1 }); }
    }
    for (let i = 0; i < 6; i++) { const a = i * 1.05; c.leaf([Math.cos(a) * 0.085, 0.29, Math.sin(a) * 0.085], [Math.sin(a) * 0.5, 0, -Math.cos(a) * 0.5], 0.3, i % 2 ? '#8aa273' : '#6f8a5a', 0.17); }
    return c;
  },
  lavender(P) {
    const c = new Clay();
    c.pot([[0, 0], [0.075, 0], [0.095, 0.08], [0.07, 0.16], [0.055, 0.19], [0.07, 0.22]], P.bed === 'platform' ? '#57534d' : '#e9ddca', [0, 0, 0]).ring(0.045, 0.01, P.bed === 'platform' ? '#57534d' : '#e9ddca', [0.1, 0.13, 0], [0, 0, 0]);
    for (let i = 0; i < 24; i++) {
      const a = i * 2.4; const r = 0.018 * Math.sqrt(i) * 1.9; const up = 0.42 + ((i * 7) % 5) * 0.028; const tip: Vec = [Math.cos(a) * r, up, Math.sin(a) * r];
      c.rod([tip[0] * 0.25, 0.18, tip[2] * 0.25], tip, 0.004, '#8d9b74', 0.003, 4);
      for (let k = 0; k < 6; k++) c.ball(0.0145 - k * 0.0012, k % 2 ? '#8f7bb0' : i % 3 ? '#a893c4' : '#7a659d', [tip[0] * (1 + k * 0.05) + Math.cos(k * 2.4) * 0.006, up - 0.035 + k * 0.021, tip[2] * (1 + k * 0.05) + Math.sin(k * 2.4) * 0.006], { detail: 0 });
    }
    for (let i = 0; i < 8; i++) c.leaf([Math.cos(i * 0.8) * 0.07, 0.27, Math.sin(i * 0.8) * 0.07], [Math.sin(i * 0.8) * 0.6, 0, -Math.cos(i * 0.8) * 0.6], 0.16, '#93a07c', 0.12);
    return c;
  },
  butterflies() {
    const c = new Clay();
    // Wings half open, turned to the one who looks
    for (const [x, y, z, turn, roll, k, a, b] of [[0.12, 1.5, 1.05, 0.5, 0.4, 1, '#e8a08c', '#b8503f'], [0.3, 1.98, 0.62, 1.1, -0.5, 0.8, '#f4dfc2', '#d3a566'], [0.0, 2.36, -0.42, 0.5, 0.35, 1.05, '#a9b6d6', '#5f70a6'], [0.62, 1.32, 0.42, 1.0, -0.35, 0.85, '#efc0c6', '#c97f90'], [0.14, 2.32, 0.16, 0.9, 0.6, 0.65, '#f7efe2', '#cdb79d']] as [number, number, number, number, number, number, string, string][]) {
      const face = new Quaternion().setFromEuler(new Euler(-0.5, turn, roll, 'YXZ'));
      const to = (v: Vec, fold = 0): Vec => { const p = new Vector3(...v).multiplyScalar(k).applyAxisAngle(new Vector3(0, 1, 0), fold).applyQuaternion(face); return [x + p.x, y + p.y, z + p.z]; };
      for (const s of [-1, 1]) for (const [far, up, w, h, lean] of [[0.092, 0.048, 0.092, 0.062, 0.5], [0.066, -0.05, 0.062, 0.052, -0.45]] as const) {
        const fold = -s * 0.5; const at = to([s * far, up, 0], fold);
        const e = new Euler().setFromQuaternion(face.clone().multiply(new Quaternion().setFromEuler(new Euler(0, fold, s * lean, 'YXZ'))));
        c.ball(1, (px, py, pz, col) => { const d = Math.hypot(px - at[0], py - at[1], pz - at[2]) / (w * k); col.set(a).lerp(new Color(b), d > 0.68 ? 0.95 : d < 0.25 ? 0.25 : 0); }, at, { size: [w * k, h * k, 0.004], turn: [e.x, e.y, e.z], detail: 4 });
      }
      c.rod(to([0, -0.05, 0]), to([0, 0.05, 0]), 0.009 * k, '#4a3a36', 0.007 * k, 6);
      for (const s of [-1, 1]) c.rod(to([0, 0.05, 0]), to([s * 0.032, 0.11, 0.01]), 0.003 * k, '#4a3a36', 0.002 * k, 4);
    }
    return c;
  },
  mushroom(P, lamp) {
    const c = new Clay();
    c.tube(0.1, 0.105, 0.018, P.metal, [0, 0.009, 0], { sides: 26 });
    lamp.pot([[0.075, 0.018], [0.05, 0.05], [0.04, 0.12], [0.045, 0.2]], '#fff4df', [0, 0, 0], 24);
    lamp.pot([[0.04, 0.185], [0.15, 0.178], [0.2, 0.2], [0.2, 0.225], [0.178, 0.285], [0.13, 0.335], [0.07, 0.36], [0, 0.368]], (x, y, z, col) => { const s = Math.sin(Math.atan2(z, x) * 9 + y * 16); col.set(y < 0.2 ? '#fff1d6' : '#fbdcc0').lerp(new Color('#ee9f8b'), y < 0.19 ? 0 : 0.5 + 0.5 * Math.tanh(s * 2.5)); }, [0, 0, 0], 72);
    return c;
  },
  neon(_P, lamp) {
    const c = new Clay();
    // One line for the flower, one for the stem, like bent glass
    const line = (pts: [number, number][], tone: string) => pts.slice(1).forEach(([x, y], i) => { lamp.rod([pts[i]![0], pts[i]![1], 0.045], [x, y, 0.045], 0.0135, tone, 0.0135, 7).ball(0.0135, tone, [x, y, 0.045], { detail: 1 }); });
    const bend = (a: [number, number], b: [number, number], d: [number, number], e: [number, number]) => Array.from({ length: 11 }, (_, i): [number, number] => { const t = i / 10; const u = 1 - t; return [0, 1].map((k) => u ** 3 * a[k]! + 3 * u * u * t * b[k]! + 3 * u * t * t * d[k]! + t ** 3 * e[k]!) as [number, number]; });
    const pink = '#ff9db2'; const green = '#b7e8b4';
    for (const s of [-1, 1]) {
      line(bend([0, -0.03], [s * 0.2, -0.03], [s * 0.17, 0.14], [s * 0.145, 0.27]), pink);
      line(bend([s * 0.145, 0.27], [s * 0.1, 0.23], [s * 0.075, 0.2], [s * 0.055, 0.17]), pink);
      line(bend([s * 0.055, 0.17], [s * 0.045, 0.22], [s * 0.02, 0.27], [0, 0.295]), pink);
    }
    line([[0, -0.045], [0.004, -0.15], [0, -0.3]], green);
    line(bend([0, -0.27], [0.05, -0.2], [0.12, -0.17], [0.165, -0.09]), green); line(bend([0.165, -0.09], [0.16, -0.19], [0.1, -0.26], [0, -0.29]), green);
    for (const [x, y] of [[-0.12, 0.05], [0.12, 0.05], [0, -0.2]] as const) c.rod([x, y, 0], [x, y, 0.04], 0.006, '#d8d3cf', 0.006, 5);
    return c;
  },
  discoball(P) {
    const c = new Clay();
    const r = 0.23; const tones = ['#f4f1ee', '#cfcad0', '#a9a3ad', '#e9d6cf', '#8d8791', '#ffffff', '#dcb9a0'];
    c.ball(r * 0.965, '#8d8791', [0, r, 0], { detail: 3 });
    for (let k = 1; k < 13; k++) { const lat = (k / 13) * Math.PI; const n = Math.max(4, Math.round(Math.sin(lat) * 25)); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + k * 0.03; const at: Vec = [Math.sin(lat) * Math.sin(a) * r, r + Math.cos(lat) * r, Math.sin(lat) * Math.cos(a) * r]; c.box(0.049, 0.05, 0.012, tones[Math.floor(Math.abs(Math.sin(k * 91.7 + i * 37.3)) * 997) % 7]!, at, { r: 0, turn: turnTo(lat, a) }); } }
    c.tube(0.05, 0.05, 0.04, P.metal, [0, r * 2 + 0.012, 0], { sides: 18 }).ring(0.022, 0.006, P.metal, [0, r * 2 + 0.05, 0]);
    return c;
  },
  wisteria(P) {
    const c = new Clay();
    // z runs along the wall
    let last: Vec = [0.02, 0, -1.02];
    for (let i = 1; i <= 16; i++) { const p: Vec = [0.02 + Math.sin(i * 1.7) * 0.02, Math.sin(i * 0.9) * 0.035, -1.02 + i * 0.1275]; c.rod(last, p, 0.017, P.dark, 0.016, 6); last = p; }
    for (let i = 0; i < 17; i++) {
      const u = i / 16; const z = -1.0 + u * 2.0; const side = Math.abs(u - 0.5) * 2; const long = 0.2 + side ** 1.6 * 0.62 + ((i * 5) % 3) * 0.05; const x = 0.06 + (i % 3) * 0.04; const n = Math.round(long / 0.034);
      for (let k = 0; k < n; k++) { const t = k / n; const wide = 0.05 * Math.sin(Math.min(1, t * 3 + 0.35) * Q) * (1 - t * 0.8); const tone = mixed(i % 3 ? '#cdb4dc' : '#e6cfe4', i % 3 ? '#8d72b5' : '#a88bc6', t); for (let j = 0; j < 3; j++) { const a = j * 2.09 + k * 1.1; c.ball(0.026 * (1 - t * 0.5), tone, [x + Math.cos(a) * wide, -0.05 - k * 0.034, z + Math.sin(a) * wide], { detail: 0 }); } }
    }
    for (let i = 0; i < 30; i++) c.leaf([0.05 + (i % 4) * 0.035, -0.01 + Math.sin(i * 2.3) * 0.05, -1.02 + i * 0.0705], [0.9 * Math.sin(i), i * 1.7, 0.7 * Math.cos(i * 1.3)], 0.17, i % 3 ? '#8aa06c' : '#6d8655', 0.34);
    return c;
  },
  blossoms(P) {
    const c = new Clay();
    const pot = P.bed === 'platform' ? '#4c4a46' : P.bed === 'rattan' ? P.clay : P.bed === 'carved' ? '#3f5248' : '#e8ddd0';
    c.pot([[0, 0], [0.11, 0], [0.165, 0.14], [0.155, 0.32], [0.08, 0.48], [0.065, 0.56], [0.085, 0.6], [0.07, 0.59]], pot, [0, 0, 0], 30);
    const pink = { ...P, dark: '#5d4438', flowers: [['#f3c9cd', '#d98a98'], ['#fbe6e2', '#e8a9ae'], ['#eeb3bb', '#c9707f'], ['#fdf1ec', '#efc3c0'], ['#f3c9cd', '#d98a98'], ['#f7d9d8', '#e09aa2']] as [string, string][] };
    for (const [x, y, z, n] of [[0.04, 1.98, 0.12, 11], [0.24, 1.72, -0.1, 9], [-0.12, 1.78, 0.32, 9], [0.36, 1.42, 0.22, 7], [0.1, 1.5, -0.3, 7]] as const) blossoms(c, pink, [0, 0.52, 0], [x, y, z], n, 0.036);
    return c;
  },
  arclamp(P, lamp) {
    const c = new Clay();
    c.tube(0.16, 0.17, 0.06, P.stone, [0, 0.03, 0], { sides: 30 }).tube(0.03, 0.03, 0.05, P.metal, [0, 0.08, 0]);
    // Up along the wall and over to the chair
    const p = (t: number): Vec => { const a = t * Math.PI * 0.86; return [-0.33 * (1 - Math.cos(a)) * 0.95, 1.5 + Math.sin(a) * 1.3, 0.72 * (1 - Math.cos(a))]; };
    c.rod([0, 0.06, 0], p(0), 0.014, P.metal, 0.014, 8);
    for (let i = 0; i < 18; i++) c.rod(p(i / 18), p((i + 1) / 18), 0.014, P.metal, 0.014, 8);
    const [x, y, z] = p(1);
    c.rod([x, y, z], [x, y - 0.06, z], 0.008, P.metal).pot([[0.21, -0.23], [0.2, -0.17], [0.15, -0.09], [0.06, -0.045], [0, -0.04]], P.metal, [x, y, z], 34);
    lamp.disc(0.195, '#ffeec9', [x, y - 0.2, z], [Q, 0, 0], 30).ball(0.075, '#fff3d6', [x, y - 0.2, z], { detail: 2 });
    return c;
  },
  checkrug(P) {
    const c = new Clay();
    const [w, d, nx, nz] = [2.76, 1.98, 9, 6];
    c.box(w + 0.1, 0.024, d + 0.1, '#f6efe4', [0, 0.012, 0], { r: 0.011 });
    for (let i = 0; i < nx; i++) for (let k = 0; k < nz; k++) if ((i + k) % 2) c.box(w / nx - 0.012, 0.02, d / nz - 0.012, P.rug === 'persian' ? P.main : P.soft, [(i + 0.5 - nx / 2) * (w / nx), 0.021, (k + 0.5 - nz / 2) * (d / nz)], { r: 0.009, fine: 1 });
    return c;
  },
  cloudrug() {
    const c = new Clay();
    const [w, d, n] = [1.16, 0.74, 16];
    c.ball(1, tufted('#f7dcd6', '#eec6c0'), [0, 0.012, 0], { size: [w, 0.028, d], detail: 9 });
    for (let i = 0; i < n; i++) { const a = (i / n) * TAU; c.ball(0.25, tufted('#f7dcd6', '#eec6c0'), [Math.cos(a) * w, 0.011, Math.sin(a) * d], { size: [1, 0.1, 1], detail: 4 }); }
    c.ball(1, tufted('#fdf3ee', '#f6e2db'), [0, 0.022, 0], { size: [w * 0.8, 0.026, d * 0.76], detail: 8 });
    return c;
  },
  bench(P) {
    const c = new Clay();
    const tone = P.bed === 'channels' ? '#a8606f' : P.bed === 'carved' ? '#6d7a50' : P.soft;
    c.box(1.34, 0.2, 0.44, (x, y, z, col) => { col.set(tone).multiplyScalar(1 - 0.2 * Math.abs(Math.sin(x * 14)) ** 12 - (y > 0.44 ? 0 : 0.08) + z * 0.05); }, [0, 0.4, 0], { r: 0.085, fine: 6 }).box(1.26, 0.05, 0.4, P.metal, [0, 0.29, 0], { r: 0.01 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) c.rod([a * 0.54, 0.29, b * 0.14], [a * 0.58, 0, b * 0.17], 0.02, P.metal, 0.012, 9);
    // A folded blanket and something to read
    c.box(0.36, 0.05, 0.4, P.ivory, [-0.38, 0.52, 0.0], { r: 0.022, fine: 3 }).box(0.35, 0.05, 0.39, P.linen, [-0.38, 0.565, 0], { r: 0.022, fine: 3 });
    for (let i = 0; i < 9; i++) c.rod([-0.53 + i * 0.038, 0.53, 0.2], [-0.53 + i * 0.038, 0.44, 0.228], 0.005, P.ivory, 0.003, 4);
    c.box(0.26, 0.014, 0.33, P.main2, [0.36, 0.508, 0], { r: 0.003, turn: [0, 0.3, 0] }).box(0.25, 0.014, 0.32, P.blush, [0.36, 0.523, 0], { r: 0.003, turn: [0, 0.12, 0] }).box(0.12, 0.002, 0.14, P.ivory, [0.36, 0.531, -0.02], { r: 0, turn: [0, 0.12, 0] });
    return c;
  },
  peacock(P) {
    const c = new Clay();
    const [a, b] = P.wood === '#6d412b' ? ['#b98a55', '#9c7040'] : ['#d6b27c', '#bd9560'];
    const [y, z] = [1.14, -0.36];
    // The fan: a wide round back, woven in rays
    c.ring(0.6, 0.032, b, [0, y, z], [-0.1, 0, 0]).ring(0.47, 0.014, a, [0, y, z], [-0.1, 0, 0]).ring(0.3, 0.014, a, [0, y, z], [-0.1, 0, 0]).ring(0.13, 0.02, b, [0, y, z], [-0.1, 0, 0]);
    c.disc(0.6, mixed(a, '#f0ddb8', 0.5), [0, y, z - 0.012], [-0.1, 0, 0], 40);
    for (let i = 0; i < 40; i++) { const t = (i / 40) * TAU; const [s, k] = [Math.sin(t), Math.cos(t)]; c.rod([s * 0.13, y + k * 0.13, z - k * 0.013 + 0.004], [s * 0.6, y + k * 0.6, z - k * 0.06 + 0.004], 0.008, i % 2 ? a : b, 0.008, 5); }
    for (let i = 0; i < 20; i++) { const t = (i / 20) * TAU; c.ring(0.055, 0.007, a, [Math.sin(t) * 0.385, y + Math.cos(t) * 0.385, z - Math.cos(t) * 0.038 + 0.014], [-0.1, 0, 0]); }
    // Seat, arms and an hourglass foot
    c.tube(0.45, 0.42, 0.07, b, [0, 0.42, 0.02], { sides: 32 }).ball(0.41, P.bed === 'rattan' ? P.ivory : P.soft, [0, 0.47, 0.03], { size: [1, 0.24, 1], detail: 4 });
    for (const s of [-1, 1]) { let last: Vec = [s * 0.56, 1.06, -0.32]; for (let i = 1; i <= 7; i++) { const t = i / 7; const p: Vec = [s * (0.56 - 0.13 * t ** 3), 1.06 - 0.24 * t - 0.34 * t ** 6, -0.32 + 0.6 * Math.sin(t * Q)]; c.rod(last, p, 0.026, b, 0.026, 7).ball(0.026, b, p, { detail: 1 }); last = p; } for (let i = 0; i < 4; i++) c.rod([s * 0.53, 0.94 - i * 0.03, -0.18 + i * 0.13], [s * 0.42, 0.44, -0.12 + i * 0.1], 0.009, a, 0.009, 5); }
    for (let i = 0; i < 30; i++) { const t = (i / 30) * TAU; const [s, k] = [Math.sin(t), Math.cos(t)]; c.rod([s * 0.4, 0.4, k * 0.4 + 0.02], [s * 0.25, 0.2, k * 0.25 + 0.02], 0.009, i % 2 ? a : b, 0.009, 4).rod([s * 0.25, 0.2, k * 0.25 + 0.02], [s * 0.37, 0.02, k * 0.37 + 0.02], 0.009, i % 2 ? a : b, 0.009, 4); }
    c.ring(0.25, 0.018, b, [0, 0.2, 0.02], [Q, 0, 0]).ring(0.37, 0.022, b, [0, 0.022, 0.02], [Q, 0, 0]).box(0.38, 0.32, 0.12, P.main, [0.02, 0.76, -0.24], { r: 0.058, turn: [-0.24, 0, 0.05], fine: 3 });
    return c;
  },
  heartchair(P) {
    const c = new Clay();
    const [a, b] = P.bed === 'platform' ? ['#a8513c', '#8d402e'] : P.bed === 'rattan' ? ['#c8684c', '#aa5139'] : ['#a8324a', '#87233a'];
    c.slab(heart(1.08), 0.1, (x, y, _z, col) => { col.set(b).lerp(new Color(a), 0.45 + 0.5 * Math.cos(x * 3.2) * Math.min(1, Math.max(0, y - 0.3))); }, { at: [0, 0.92, -0.42], turn: [-0.13, 0, 0] }, { soft: 0.07, segments: 26 });
    c.slab(heart(0.72), 0.02, a, { at: [0, 0.94, -0.3], turn: [-0.13, 0, 0] }, { soft: 0.045, segments: 22 });
    c.ball(0.47, a, [0, 0.45, 0.06], { size: [1.04, 0.34, 0.98], detail: 5 }).tube(0.47, 0.43, 0.14, b, [0, 0.35, 0.04], { sides: 36 }).tube(0.435, 0.435, 0.02, P.metal, [0, 0.27, 0.04], { sides: 36 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) c.rod([x * 0.28, 0.27, z * 0.27 + 0.03], [x * 0.34, 0, z * 0.33 + 0.03], 0.022, P.metal, 0.012);
    return c;
  },
  dog(P) {
    const c = new Clay();
    const wool = ['#fbf6ee', '#f3eadd', '#fffdf8', '#ece0d0'];
    /** A ball of curls. */
    const curls = ([x, y, z]: Vec, r: number, n: number, k: number, size: Vec = [1, 1, 1]) => { c.ball(r * 0.93, wool[1]!, [x, y, z], { size, detail: 3 }); for (let i = 0; i < n; i++) { const h = 1 - (2 * (i + 0.5)) / n; const a = i * 2.4; const w = Math.sqrt(1 - h * h); c.ball(k, wool[i % 4]!, [x + Math.cos(a) * w * r * size[0] * 0.95, y + h * r * size[1] * 0.95, z + Math.sin(a) * w * r * size[2] * 0.95], { detail: 1 }); } };
    curls([0, 0.19, -0.05], 0.17, 40, 0.045, [1, 1, 1.1]); curls([0, 0.31, 0.04], 0.125, 26, 0.04, [1, 1.1, 0.95]);
    for (const s of [-1, 1]) { c.tube(0.04, 0.036, 0.26, wool[0]!, [s * 0.068, 0.14, 0.13], { sides: 12 }); curls([s * 0.068, 0.045, 0.145], 0.044, 10, 0.02, [1, 0.8, 1.25]); curls([s * 0.15, 0.06, 0.04], 0.055, 10, 0.024, [0.9, 0.8, 1.4]); }
    curls([0, 0.53, 0.07], 0.135, 34, 0.043, [1.05, 1, 0.95]); curls([0, 0.485, 0.18], 0.06, 12, 0.022, [1.1, 0.8, 0.9]);
    for (const s of [-1, 1]) { curls([s * 0.155, 0.5, 0.05], 0.058, 12, 0.03, [0.7, 1.45, 0.9]); c.ball(0.017, '#2a2024', [s * 0.052, 0.548, 0.207], { detail: 2 }).ball(0.005, '#ffffff', [s * 0.052 + 0.006, 0.555, 0.222], { detail: 0 }); }
    c.ball(0.02, '#2a2024', [0, 0.505, 0.243], { size: [1.25, 0.9, 0.8], detail: 2 }).ball(0.02, '#d98a92', [0, 0.45, 0.225], { size: [0.8, 0.4, 0.9], detail: 1 });
    c.ring(0.092, 0.012, P.bed === 'platform' ? P.main : '#a8324a', [0, 0.405, 0.055], [Q + 0.15, 0, 0]).ball(0.016, '#c9a45f', [0, 0.385, 0.155], { detail: 1 });
    curls([0.02, 0.3, -0.25], 0.045, 10, 0.026);
    return c;
  },
} satisfies Partial<Record<ThingId, Make>>;
/** Turns a flat tile outwards on a ball. */
function turnTo(lat: number, a: number): Vec {
  const e = new Euler().setFromQuaternion(new Quaternion().setFromEuler(new Euler(lat - Q, a, 0, 'YXZ')));
  return [e.x, e.y, e.z];
}
