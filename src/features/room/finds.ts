import { BufferGeometry, Color, Euler, Quaternion, Shape, Vector3 } from 'three';
import type { ThingId } from '@/data/shop';
import type { Look } from './looks';
import { Clay, type Vec } from './shapes';

/** The third shelf of the shop. Built around 0, 0 like the others. */
const Q = Math.PI / 2;
const TAU = Math.PI * 2;
interface Made { solid: BufferGeometry; lamp?: BufferGeometry; sheer?: BufferGeometry }
type Make = (P: Look, lamp: Clay) => Clay | Made;

const star = (r: number, inner = 0.45, points = 5) => { const s = new Shape(); for (let i = 0; i < points * 2; i++) { const a = (i / (points * 2)) * TAU + Q; const k = i % 2 ? r * inner : r; if (i) s.lineTo(Math.cos(a) * k, Math.sin(a) * k); else s.moveTo(Math.cos(a) * k, Math.sin(a) * k); } s.closePath(); return s; };
const pick = (P: Look, by: Partial<Record<Look['bed'], string>>, other: string) => by[P.bed] ?? other;
/** A soft change of colour from one height to another. */
const rise = (a: string, b: string, from: number, to: number) => (_x: number, y: number, _z: number, c: Color) => { c.set(a).lerp(new Color(b), Math.min(1, Math.max(0, (y - from) / (to - from)))); };

export const FINDS = {
  sunflowers(P) {
    const c = new Clay();
    c.pot([[0, 0], [0.08, 0], [0.092, 0.05], [0.085, 0.16], [0.06, 0.2], [0.068, 0.23]], pick(P, { platform: '#4f5f5a', carved: '#7a8f86' }, '#c9d6d2'), [0, 0, 0]);
    for (const [x, y, z, turn, tip, r] of [[0.02, 0.5, 0.07, 0.7, -0.35, 0.105], [-0.13, 0.42, 0.05, 0.1, -0.2, 0.09], [0.14, 0.4, 0.02, 1.2, -0.2, 0.09], [-0.03, 0.6, -0.06, 0.6, -0.7, 0.085], [0.05, 0.35, 0.15, 0.8, 0, 0.075]] as const) {
      const face = new Quaternion().setFromEuler(new Euler(tip, turn, 0, 'YXZ'));
      const to = (v: Vec): Vec => { const p = new Vector3(...v).applyQuaternion(face); return [x + p.x, y + p.y, z + p.z]; };
      const e = new Euler().setFromQuaternion(face);
      c.rod([0, 0.15, 0], [x, y, z], 0.011, '#7c9358', 0.009, 6);
      for (let i = 0; i < 26; i++) { const a = (i / 13) * TAU + (i > 12 ? 0.24 : 0); const k = i > 12 ? 0.82 : 1; const q = new Euler().setFromQuaternion(face.clone().multiply(new Quaternion().setFromEuler(new Euler(0, 0, a - Q)))); c.ball(r * 0.42, i > 12 ? '#f3bf3f' : '#e2a02c', to([Math.cos(a) * r * k, Math.sin(a) * r * k, i > 12 ? 0.012 : 0]), { size: [0.36, 1, 0.12], turn: [q.x, q.y, q.z], detail: 1 }); }
      c.ball(r * 0.62, (px, py, pz, col) => { col.set(Math.hypot(px - x, py - y, pz - z) < r * 0.36 ? '#6d4a2a' : '#432b1c'); }, to([0, 0, 0.012]), { size: [1, 1, 0.4], turn: [e.x, e.y, e.z], detail: 3 });
    }
    for (const [a, h] of [[0.4, 0.3], [2.2, 0.27], [3.9, 0.3], [5.3, 0.26]] as const) c.leaf([Math.cos(a) * 0.12, h, Math.sin(a) * 0.12], [Math.sin(a) * 1.0, 0, -Math.cos(a) * 1.0], 0.19, '#7c9358', 0.55);
    return c;
  },
  cacti(P) {
    const c = new Clay();
    const pots = [P.clay, P.ivory, P.main];
    // Three in a row along the sill
    [-0.24, 0, 0.23].forEach((z, i) => c.pot([[0, 0], [0.048, 0], [0.064, 0.085], [0.07, 0.085], [0.07, 0.105], [0.055, 0.1]], pots[i]!, [0, 0, z], 18).disc(0.056, '#5a4030', [0, 0.095, z], [-Q, 0, 0]));
    const ribs = (z: number, a: string, b: string, n: number) => (x: number, _y: number, pz: number, col: Color) => { col.set(a).lerp(new Color(b), 0.5 + 0.5 * Math.cos(Math.atan2(x, pz - z) * n)); };
    c.ball(0.062, ribs(-0.24, '#5c7a52', '#86a274', 9), [0, 0.2, -0.24], { size: [0.8, 1.9, 0.8], detail: 4 }).ball(0.03, '#7b9a6c', [0.012, 0.21, -0.18], { size: [0.8, 1.5, 0.8], detail: 2 }).ball(0.02, '#e88f9f', [0, 0.32, -0.24], { detail: 1 });
    c.ball(0.07, ribs(0, '#4f7560', '#8fb09b', 10), [0, 0.145, 0], { size: [1, 0.85, 1], detail: 4 });
    for (let i = 0; i < 5; i++) c.ball(0.016, '#f3c5bd', [Math.cos(i * 1.26) * 0.02, 0.205, Math.sin(i * 1.26) * 0.02], { size: [0.7, 1.2, 0.7], detail: 1 });
    for (let k = 0; k < 3; k++) for (let i = 0; i < 7 - k; i++) { const a = (i / (7 - k)) * TAU + k * 0.4; c.leaf([Math.cos(a) * (0.06 - k * 0.018), 0.125 + k * 0.022, 0.23 + Math.sin(a) * (0.06 - k * 0.018)], [Math.sin(a) * (1.1 - k * 0.35), 0, -Math.cos(a) * (1.1 - k * 0.35)], 0.095 - k * 0.012, k % 2 ? '#a9bf9d' : '#8aa886', 0.5); }
    return c;
  },
  teddy() {
    const c = new Clay();
    const wool = (x: number, y: number, z: number, col: Color) => { const n = Math.abs(Math.sin(x * 517 + y * 911 + z * 733) * 43758.5) % 1; col.set('#b98a5e').lerp(new Color('#8f6440'), n * 0.45); };
    const pale = '#ecd5b4';
    c.ball(0.15, wool, [0, 0.15, 0], { size: [0.95, 1.05, 0.88], detail: 4 }).ball(0.1, pale, [0, 0.15, 0.05], { size: [0.95, 1.05, 0.9], detail: 3 }).ball(0.125, wool, [0, 0.37, 0.02], { size: [1.05, 0.95, 0.95], detail: 4 }).ball(0.055, pale, [0, 0.34, 0.125], { size: [1.1, 0.85, 0.8], detail: 3 });
    for (const s of [-1, 1]) {
      c.ball(0.05, wool, [s * 0.1, 0.475, 0.01], { size: [1, 1, 0.6], detail: 3 }).ball(0.03, pale, [s * 0.1, 0.475, 0.032], { size: [1, 1, 0.5], detail: 2 });
      c.ball(0.06, wool, [s * 0.155, 0.2, 0.06], { size: [0.8, 1.45, 0.85], turn: [-0.5, 0, s * 0.5], detail: 3 }).ball(0.068, wool, [s * 0.1, 0.055, 0.15], { size: [0.9, 0.85, 1.5], turn: [0, s * 0.35, 0], detail: 3 }).ball(0.042, pale, [s * 0.133, 0.06, 0.24], { size: [1, 1, 0.4], turn: [0, s * 0.35, 0], detail: 2 });
      c.ball(0.0135, '#2a2024', [s * 0.048, 0.395, 0.13], { detail: 2 });
      c.ball(0.04, '#a8324a', [s * 0.042, 0.268, 0.115], { size: [1.15, 0.75, 0.4], turn: [0, 0, s * 0.25], detail: 2 });
    }
    c.ball(0.018, '#2a2024', [0, 0.36, 0.168], { size: [1.3, 0.85, 0.7], detail: 2 }).ball(0.016, '#87233a', [0, 0.268, 0.13], { detail: 1 }).ring(0.085, 0.012, '#a8324a', [0, 0.268, 0.02], [Q, 0, 0]);
    return c;
  },
  moonphases(P) {
    const c = new Clay();
    // From new to full and back, on one thread
    const w = 2.1; const at = (t: number): Vec => [(t - 0.5) * w, -0.13 * Math.sin(t * Math.PI), 0.02];
    for (let i = 0; i < 16; i++) c.rod(at(i / 16), at((i + 1) / 16), 0.004, P.metal, 0.004, 4);
    const moon = (r: number, k: number, side: number) => { const s = new Shape(); s.absarc(0, 0, r, -Q, Q, false); const n = 14; for (let i = 1; i <= n; i++) { const a = Q - (i / n) * Math.PI; s.lineTo(Math.cos(a) * r * k, Math.sin(a) * r); } if (side < 0) return new Shape(s.getPoints(16).map((p) => p.set(-p.x, p.y)).reverse()); return s; };
    [0.72, 0.1, -0.5, -1, -0.5, 0.1, 0.72].forEach((k, i) => { const [x, y] = at((i + 0.75) / 7.5); const r = i === 3 ? 0.115 : 0.09; c.rod([x, y, 0.02], [x, y - 0.06, 0.02], 0.003, P.metal, 0.003, 4).slab(moon(r, k, i < 3 ? 1 : -1), 0.012, i === 3 ? '#e8c98c' : '#d6ae68', { at: [x, y - 0.06 - r, 0.012] }, { soft: 0.004 }); });
    for (const x of [-w / 2, w / 2]) c.ball(0.018, P.metal, [x, 0, 0.02], { detail: 1 });
    for (let i = 0; i < 6; i++) { const [x, y] = at((i + 1.25) / 7.5); c.rod([x, y, 0.02], [x, y - 0.13, 0.02], 0.003, P.metal, 0.003, 4).slab(star(0.026), 0.006, '#e8c98c', { at: [x, y - 0.155, 0.016] }); }
    return c;
  },
  sunmirror(P) {
    const c = new Clay();
    c.disc(0.155, (x, y, _z, col) => { col.set('#e9eef0').lerp(new Color('#b9c6cf'), 0.5 + (y - x) * 2.6); }, [0, 0, 0.045], [0, 0, 0], 40).ring(0.165, 0.018, P.metal, [0, 0, 0.04]).tube(0.17, 0.17, 0.02, P.metal2, [0, 0, 0.02], { turn: [Q, 0, 0], sides: 40 });
    for (let i = 0; i < 48; i++) { const a = (i / 48) * TAU; const far = i % 2 ? 0.25 : i % 4 ? 0.3 : 0.35; c.rod([Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0.028], [Math.cos(a) * far, Math.sin(a) * far, 0.02], 0.0085, i % 2 ? P.metal2 : P.metal, 0.003, 5); if (i % 4 === 0) c.ball(0.012, P.metal, [Math.cos(a) * far, Math.sin(a) * far, 0.02], { detail: 1 }); }
    return c;
  },
  neonmoon(_P, lamp) {
    const c = new Clay();
    const line = (pts: [number, number][], tone: string, r = 0.0135) => pts.slice(1).forEach(([x, y], i) => { lamp.rod([pts[i]![0], pts[i]![1], 0.045], [x, y, 0.045], r, tone, r, 7).ball(r, tone, [x, y, 0.045], { detail: 1 }); });
    const [r, horn, tilt, gold, pink] = [0.26, 0.92, 0.42, '#ffe2a0', '#ffb3c4'];
    const lean = ([x, y]: [number, number]): [number, number] => [x * Math.cos(tilt) - y * Math.sin(tilt), x * Math.sin(tilt) + y * Math.cos(tilt)];
    line(Array.from({ length: 27 }, (_, i) => { const a = horn + (i / 26) * (TAU - 2 * horn); return lean([Math.cos(a) * r, Math.sin(a) * r]); }), gold);
    line(Array.from({ length: 21 }, (_, i) => { const t = (i / 20) * Math.PI; return lean([Math.cos(horn) * r - Math.sin(t) * 0.265, Math.cos(t) * Math.sin(horn) * r]); }), gold);
    const pts = star(0.075).getPoints(); line([...pts, pts[0]!].map((v) => [v.x + 0.08, v.y + 0.03]), pink, 0.009);
    const small = star(0.04).getPoints(); line([...small, small[0]!].map((v) => [v.x + 0.22, v.y - 0.08]), pink, 0.007);
    for (const [x, y] of [[-0.21, 0.15], [-0.12, -0.23]] as const) c.rod([x, y, 0], [x, y, 0.04], 0.006, '#d8d3cf', 0.006, 5);
    return c;
  },
  snowglobe(P) {
    const [c, glass] = [new Clay(), new Clay()];
    c.pot([[0, 0], [0.135, 0], [0.135, 0.03], [0.115, 0.05], [0.115, 0.075], [0.09, 0.09], [0, 0.09]], P.wood, [0, 0, 0], 32).ring(0.117, 0.008, P.metal, [0, 0.055, 0], [Q, 0, 0]);
    c.ball(0.12, '#fbf8f4', [0, 0.105, 0], { size: [1, 0.3, 1], detail: 3 });
    for (const [x, z, k] of [[-0.05, -0.02, 1], [0.0, -0.065, 0.78]] as const) for (let i = 0; i < 4; i++) c.tube(0.003, (0.05 - i * 0.01) * k, 0.055 * k, i % 2 ? '#5d7d66' : '#4d6d58', [x, 0.155 + i * 0.032 * k, z], { sides: 10 });
    c.box(0.07, 0.055, 0.06, '#a8324a', [0.045, 0.16, 0.025], { r: 0.003 }).box(0.055, 0.012, 0.08, '#fbf8f4', [0.026, 0.2, 0.025], { r: 0.003, turn: [0, 0, 0.7] }).box(0.055, 0.012, 0.08, '#fbf8f4', [0.064, 0.2, 0.025], { r: 0.003, turn: [0, 0, -0.7] }).box(0.018, 0.022, 0.002, '#ffe2a0', [0.045, 0.16, 0.056], { r: 0 });
    for (let i = 0; i < 26; i++) { const a = i * 2.4; const h = ((i * 7) % 13) / 13; const r = 0.12 * Math.sqrt(1 - (h - 0.4) ** 2) * (((i * 5) % 7) / 8 + 0.12); c.ball(0.0052, '#ffffff', [Math.cos(a) * r, 0.17 + h * 0.13, Math.sin(a) * r], { detail: 0 }); }
    glass.ball(0.15, '#e6f1f5', [0, 0.215, 0], { detail: 5 });
    return { solid: c.fire(), sheer: glass.fire() };
  },
  houselamp(P, lamp) {
    const c = new Clay();
    c.box(0.34, 0.018, 0.24, P.wood, [0, 0.009, 0], { r: 0.005 });
    lamp.box(0.26, 0.22, 0.18, rise('#fff0cf', '#fbdba6', 0.03, 0.24), [0, 0.128, 0], { r: 0 });
    const roof = '#b5604f';
    for (const s of [-1, 1]) c.box(0.036 + 0.175, 0.014, 0.23, roof, [s * 0.075, 0.3, 0], { r: 0.003, turn: [0, 0, -s * 0.82] });
    const gable = new Shape(); gable.moveTo(-0.13, 0); gable.lineTo(0.13, 0); gable.lineTo(0, 0.135); gable.closePath();
    c.slab(gable, 0.176, '#f3e3c8', { at: [0, 0.236, -0.088] });
    const front = 0.092;
    for (const [x, y, w, h] of [[-0.075, 0.17, 0.05, 0.062], [0.075, 0.17, 0.05, 0.062], [-0.075, 0.075, 0.05, 0.06], [0.075, 0.075, 0.05, 0.06]] as const) { for (const s of [-1, 1]) c.box(0.006, h, 0.006, roof, [x + (s * w) / 2, y, front], { r: 0 }).box(w + 0.006, 0.006, 0.006, roof, [x, y + (s * h) / 2, front], { r: 0 }); c.box(0.004, h, 0.006, roof, [x, y, front], { r: 0 }); }
    c.box(0.055, 0.1, 0.008, '#6d7a50', [0, 0.07, front], { r: 0.003 }).ball(0.005, P.metal, [0.016, 0.07, front + 0.006], { detail: 0 }).box(0.035, 0.09, 0.035, '#f3e3c8', [0.08, 0.36, -0.02], { r: 0.003 }).disc(0.022, '#ffe9b8', [0, 0.29, 0.09], [0, 0, 0], 16);
    return c;
  },
  paperstars(P, lamp) {
    const c = new Clay();
    [[-0.98, 0.62, 0.155], [-0.68, 0.3, 0.12], [-0.36, 0.5, 0.105], [-0.05, 0.24, 0.135], [0.27, 0.46, 0.1], [0.6, 0.26, 0.125], [0.95, 0.68, 0.15]].forEach(([z, long, r], i) => {
      const at: Vec = [0.1, -long!, z!];
      c.rod([0.04, 0.02, z!], [0.1, -long! + r!, z!], 0.0035, P.metal, 0.0035, 4);
      // Each star has a raised middle on both sides, like folded paper
      for (const side of [-1, 1]) for (let k = 0; k < 10; k++) {
        const [a, b] = [k, k + 1].map((j) => { const t = (j / 10) * TAU + Q; const far = j % 2 ? r! * 0.46 : r!; return [0, Math.sin(t) * far, Math.cos(t) * far] as Vec; });
        const g = new BufferGeometry().setFromPoints((side > 0 ? [[side * r! * 0.3, 0, 0], b!, a!] : [[side * r! * 0.3, 0, 0], a!, b!]).map((v) => new Vector3(...(v as Vec))));
        g.computeVertexNormals();
        lamp.add(g, k % 2 ? (i % 2 ? '#ffe6b8' : '#fff3dc') : i % 2 ? '#fbd494' : '#fbe2b6', { at });
      }
    });
    return c;
  },
  monstera(P) {
    const c = new Clay();
    c.pot([[0, 0.12], [0.13, 0.12], [0.17, 0.22], [0.18, 0.42], [0.165, 0.42], [0.15, 0.38]], pick(P, { platform: '#4c4a46', rattan: P.clay, carved: '#3f5248' }, '#ece2d4'), [0, 0, 0], 30).disc(0.155, '#4a3527', [0, 0.39, 0], [-Q, 0, 0]);
    for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.4; c.rod([Math.cos(a) * 0.13, 0.2, Math.sin(a) * 0.13], [Math.cos(a) * 0.17, 0, Math.sin(a) * 0.17], 0.015, P.wood2, 0.011); }
    // A heart with deep cuts at both sides
    const leaf = (k: number) => { const s = new Shape(); const side: [number, number][] = [[0.1, -0.06], [0.24, 0.0], [0.33, 0.12], [0.2, 0.16], [0.36, 0.22], [0.35, 0.33], [0.18, 0.31], [0.32, 0.41], [0.27, 0.52], [0.13, 0.44], [0.19, 0.6], [0.1, 0.66], [0, 0.74]]; s.moveTo(0, 0); for (const [x, y] of side) s.lineTo(x * k, y * k); for (const [x, y] of [...side].reverse().slice(1)) s.lineTo(-x * k, y * k); s.closePath(); return s; };
    for (const [a, h, out, k, tone] of [[0.6, 1.62, 0.3, 0.72, 0], [1.9, 1.3, 0.34, 0.62, 1], [-0.7, 1.28, 0.4, 0.66, 1], [0.7, 1.02, 0.46, 0.6, 0], [2.7, 1.72, 0.2, 0.56, 1], [-0.1, 0.8, 0.42, 0.5, 0], [1.5, 0.82, 0.4, 0.5, 0]] as const) {
      const foot: Vec = [Math.sin(a) * out * 0.6, h, Math.cos(a) * out * 0.6];
      c.rod([0, 0.36, 0], [foot[0] * 0.4, 0.36 + (h - 0.36) * 0.55, foot[2] * 0.4], 0.014, '#6d8a58', 0.012, 6).rod([foot[0] * 0.4, 0.36 + (h - 0.36) * 0.55, foot[2] * 0.4], foot, 0.012, '#6d8a58', 0.009, 6);
      const turn = new Euler().setFromQuaternion(new Quaternion().setFromEuler(new Euler(2.05 + Math.sin(a * 3) * 0.2, 0.785 + (a - 0.785) * 0.45, Math.sin(a * 5) * 0.3, 'YXZ')));
      const [low, high] = tone ? ['#6f955e', '#8fb077'] : ['#547c4c', '#75a065'];
      c.slab(leaf(k), 0.004, rise(high!, low!, h - 0.35, h + 0.05), { at: foot, turn: [turn.x, turn.y, turn.z] }, { soft: 0.005, segments: 4 });
      const tip = new Vector3(0, 0.7 * k, -0.008).applyEuler(turn); const base = new Vector3(0, 0, -0.008).applyEuler(turn); c.rod([foot[0] + base.x, foot[1] + base.y, foot[2] + base.z], [foot[0] + tip.x, foot[1] + tip.y, foot[2] + tip.z], 0.006, '#b7cf9d', 0.003, 5);
    }
    return c;
  },
  records(P) {
    const c = new Clay();
    for (const z of [-0.17, 0.17]) for (let i = 0; i < 3; i++) c.box(0.5, 0.075, 0.016, i % 2 ? P.wood2 : P.wood, [0, 0.055 + i * 0.09, z], { r: 0.004 });
    for (const x of [-0.245, 0.245]) for (let i = 0; i < 3; i++) c.box(0.016, 0.075, 0.33, i % 2 ? P.wood : P.wood2, [x, 0.055 + i * 0.09, 0], { r: 0.004 });
    c.box(0.48, 0.016, 0.33, P.wood2, [0, 0.02, 0], { r: 0 });
    const tones = ['#a8324a', '#e9d3b4', '#3f5a62', '#d98f5c', '#6d7a50', '#f3eadb', '#57364f', '#c9a45f', '#8fa9b5', '#d9a3ab', '#33292a'];
    tones.forEach((t, i) => c.box(0.4, 0.4, 0.013, t, [0.005 * (i % 3), 0.235 + (i % 4) * 0.012, 0.13 - i * 0.026], { r: 0.002, turn: [-0.14, 0, 0] }));
    c.disc(0.1, '#f3eadb', [0.0, 0.25, 0.158], [-0.14, 0, 0], 26).disc(0.055, '#d98f5c', [0.0, 0.252, 0.16], [-0.14, 0, 0], 22);
    // One is out of its sleeve and leans on the box
    const lean = -0.32; const at: Vec = [0.17, 0.165, 0.265];
    c.tube(0.165, 0.165, 0.008, '#241f22', at, { turn: [Q + lean, 0, 0], sides: 40 }).tube(0.055, 0.055, 0.011, '#c4566a', at, { turn: [Q + lean, 0, 0], sides: 26 }).tube(0.007, 0.007, 0.013, '#f3eadb', at, { turn: [Q + lean, 0, 0], sides: 10 });
    for (const r of [0.085, 0.11, 0.135]) c.ring(r, 0.0022, '#544a50', [at[0], at[1] + 0.0015, at[2] + 0.0045], [lean, 0, 0]);
    return c;
  },
  pumpkins() {
    const c = new Clay();
    for (const [x, z, r, a, b, flat] of [[0, -0.1, 0.25, '#d9824a', '#b4602f', 0.74], [-0.31, 0.12, 0.17, '#f1e4cf', '#d6c1a0', 0.7], [0.24, 0.2, 0.145, '#9fae8b', '#7a8c69', 0.78]] as const) {
      const n = 10;
      for (let i = 0; i < n; i++) { const t = (i / n) * TAU; c.ball(r * 0.52, rise(b, a, 0, r * 1.1), [x + Math.sin(t) * r * 0.52, r * flat, z + Math.cos(t) * r * 0.52], { size: [0.62, flat * 1.9, 1.0], turn: [0, t, 0], detail: 3 }); }
      c.rod([x, r * flat * 1.75, z], [x + 0.02, r * flat * 1.98 + 0.02, z], 0.024, '#7d7a4b', 0.017, 7).rod([x + 0.02, r * flat * 1.98 + 0.02, z], [x + 0.06, r * flat * 2 + 0.05, z + 0.01], 0.017, '#8f8a57', 0.014, 7);
    }
    for (const [x, z, a] of [[-0.12, 0.24, 0.4], [0.04, 0.29, 1.7], [0.4, -0.04, 2.6]] as const) c.ball(0.075, a > 1 && a < 2 ? '#c4714a' : '#d9a35c', [x, 0.012, z], { size: [0.55, 0.1, 1], turn: [0, a, 0], detail: 2 });
    return c;
  },
  trunk(P) {
    const c = new Clay();
    const skin = pick(P, { carved: '#6a4630', platform: '#5d5145', rattan: '#a0633f' }, '#96705a');
    const [w, h, d] = [1.16, 0.42, 0.42];
    c.box(w, h * 0.66, d, skin, [0, h * 0.33 + 0.04, 0], { r: 0.018 }).box(w + 0.012, h * 0.34, d + 0.012, skin, [0, h * 0.83 + 0.052, 0], { r: 0.04, fine: 3 }).box(w + 0.018, 0.016, d + 0.018, P.metal, [0, h * 0.66 + 0.046, 0], { r: 0.003 });
    for (const x of [-0.36, 0.36]) c.box(0.06, h + 0.032, d + 0.026, P.wood2, [x, h / 2 + 0.046, 0], { r: 0.012 }).box(0.05, 0.08, 0.02, P.metal, [x, h * 0.66 + 0.04, d / 2 + 0.018], { r: 0.006 });
    c.box(0.1, 0.1, 0.022, P.metal, [0, h * 0.66 + 0.03, d / 2 + 0.01], { r: 0.008 });
    for (const x of [-1, 1]) for (const z of [-1, 1]) for (const y of [0.06, h + 0.03]) c.ball(0.034, P.metal, [x * (w / 2 - 0.012), y, z * (d / 2 - 0.012)], { detail: 2 });
    for (const s of [-1, 1]) c.ring(0.06, 0.012, P.wood2, [s * (w / 2 + 0.01), 0.27, 0], [0, Q, 0], Math.PI);
    // A straw hat and a map of somewhere
    const top = h + 0.066;
    c.tube(0.21, 0.215, 0.012, '#e2c791', [-0.3, top + 0.008, 0], { sides: 32 }).ball(0.115, '#e8d09d', [-0.3, top + 0.012, 0], { size: [1, 0.75, 1], detail: 3 }).ring(0.114, 0.013, P.main, [-0.3, top + 0.03, 0], [Q, 0, 0]);
    c.box(0.34, 0.006, 0.25, '#f0e2c6', [0.26, top + 0.006, 0], { r: 0, turn: [0, 0.2, 0] }).box(0.12, 0.002, 0.09, '#a9bfb2', [0.2, top + 0.011, -0.02], { r: 0, turn: [0, 0.2, 0] }).box(0.09, 0.002, 0.07, '#d9b795', [0.33, top + 0.011, 0.03], { r: 0, turn: [0, 0.2, 0] });
    return c;
  },
  strawberry() {
    const c = new Clay();
    const at = (a: number, y: number): Vec => { const t = (y - 0.24) / 0.23; const r = 0.4 * Math.sqrt(Math.max(0, 1 - t * t)) * (1 + 0.1 * t); return [Math.sin(a) * r, y, Math.cos(a) * r]; };
    c.pot([[0, 0.012], ...Array.from({ length: 15 }, (_, i): [number, number] => { const y = 0.015 + (i / 14) * 0.45; return [at(Q, y)[0], y]; }), [0, 0.468]], rise('#b3273c', '#d8475a', 0.05, 0.42), [0, 0, 0], 40);
    for (let k = 0; k < 5; k++) { const y = 0.08 + k * 0.075; const n = 12 - Math.abs(k - 2); for (let i = 0; i < n; i++) { const [x, yy, z] = at(((i + (k % 2) / 2) / n) * TAU, y); c.ball(0.013, '#f6d79a', [x, yy, z], { size: [1, 1.5, 1], detail: 1 }); } }
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; c.ball(0.13, i % 2 ? '#7d9a5e' : '#66854b', [Math.sin(a) * 0.13, 0.468, Math.cos(a) * 0.13], { size: [0.42, 0.1, 1], turn: [0.16, a, 0], detail: 2 }); }
    c.rod([0, 0.46, 0], [0.02, 0.54, 0.01], 0.026, '#7d9a5e', 0.018, 8);
    return c;
  },
  gardenrug(P) {
    const c = new Clay();
    const [w, d] = [1.42, 1.0];
    const ground = pick(P, { carved: '#e9dcc2', platform: '#eee6d3' }, '#f7efe2'); const line = pick(P, { carved: '#5b6a48', platform: '#7f8a63', rattan: '#b06a48' }, '#8fa27e');
    c.ball(1, line, [0, 0.01, 0], { size: [w, 0.02, d], detail: 9 }).ball(1, ground, [0, 0.014, 0], { size: [w - 0.05, 0.024, d - 0.05], detail: 9 }).ball(1, line, [0, 0.016, 0], { size: [w * 0.62, 0.026, d * 0.56], detail: 8 }).ball(1, ground, [0, 0.018, 0], { size: [w * 0.62 - 0.025, 0.029, d * 0.56 - 0.025], detail: 8 });
    const flower = (x: number, z: number, r: number, tone: string, heart: string, y: number) => { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; c.ball(r * 0.55, tone, [x + Math.cos(a) * r * 0.55, y, z + Math.sin(a) * r * 0.55], { size: [1, 0.1, 0.72], turn: [0, -a, 0], detail: 1 }); } c.ball(r * 0.3, heart, [x, y + 0.004, z], { size: [1, 0.28, 1], detail: 1 }); };
    const tones = [['#d98a97', '#8a3453'], ['#e9b77a', '#a8603a'], ['#a8455a', '#f3cf8a'], ['#b9a0d0', '#6c4f99']];
    for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU; const [x, z] = [Math.cos(a) * w * 0.79, Math.sin(a) * d * 0.76]; const [t, h] = tones[i % 4]!; flower(x, z, i % 2 ? 0.075 : 0.105, t!, h!, 0.036); for (const s of [-1, 1]) { const b = a + s * 0.14; c.ball(0.06, line, [Math.cos(b) * w * 0.8, 0.034, Math.sin(b) * d * 0.77], { size: [1, 0.08, 0.42], turn: [0, -b + s * 0.9, 0], detail: 1 }); } }
    flower(0, 0, 0.19, '#d98a97', '#8a3453', 0.046); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.39; c.ball(0.09, line, [Math.cos(a) * 0.27, 0.045, Math.sin(a) * 0.27], { size: [1, 0.07, 0.4], turn: [0, -a, 0], detail: 1 }); }
    return c;
  },
  eggchair(P) {
    const c = new Clay();
    const [a, b] = P.wood === '#6d412b' ? ['#b98a55', '#9c7040'] : ['#d9b983', '#c29a66'];
    // An egg woven from cane, open to the front
    const ry = 0.86; const [y0, rx] = [1.12, 0.56];
    const at = (u: number, v: number): Vec => { const h = Math.cos(v); const r = Math.sin(v) * rx * (1 - h * 0.1); return [Math.sin(u) * r, y0 + h * ry, Math.cos(u) * r]; };
    const wide = (v: number) => 0.98 * Math.sin(v) ** 0.7; // how far the opening reaches at this height
    const n = 15;
    for (let i = 0; i <= n; i++) { let last: Vec | null = null; for (let k = 0; k <= 16; k++) { const v = 0.1 + (k / 16) * 2.62; const from = wide(v); const p = at(from + (i / n) * (TAU - 2 * from), v); const edge = i === 0 || i === n; if (last) c.rod(last, p, edge ? 0.021 : 0.009, i % 2 || edge ? b : a, edge ? 0.021 : 0.009, 5); last = p; } }
    for (let k = 1; k < 15; k++) { const v = 0.1 + (k / 15) * 2.62; const from = wide(v); let last: Vec | null = null; for (let i = 0; i <= 20; i++) { const p = at(from + (i / 20) * (TAU - 2 * from), v); if (last) c.rod(last, p, 0.008, k % 2 ? a : b, 0.008, 4); last = p; } }
    // The stand comes round from behind
    let last: Vec = [0, 0.04, -0.74]; for (let i = 1; i <= 14; i++) { const t = i / 14; const p: Vec = [0, 0.04 + 2.16 * Math.sin(t * Q), -0.74 + 0.74 * t ** 3.2]; c.rod(last, p, 0.026, P.dark, 0.026, 8).ball(0.026, P.dark, p, { detail: 1 }); last = p; }
    c.rod([0, 2.2, 0], [0, y0 + ry - 0.02, 0], 0.012, P.metal).ring(0.5, 0.024, P.dark, [0, 0.03, -0.24], [Q, 0, 0]);
    c.ball(0.44, P.bed === 'rattan' ? P.ivory : P.soft, [0, 0.47, 0.02], { size: [1, 0.3, 0.98], detail: 4 }).box(0.42, 0.34, 0.13, P.ivory, [-0.02, 0.76, -0.24], { r: 0.062, turn: [-0.24, 0, 0], fine: 3 }).box(0.28, 0.24, 0.11, P.main, [0.14, 0.7, -0.1], { r: 0.052, turn: [-0.3, -0.3, 0.12], fine: 3 });
    return c;
  },
  telly(P, lamp) {
    const c = new Clay();
    const shell = pick(P, { carved: '#6a4630', platform: '#4c4a46', rattan: '#c8684c' }, '#a85d69');
    for (const a of [-1, 1]) for (const b of [-1, 1]) c.rod([a * 0.22, 0.52, b * 0.12], [a * 0.27, 0, b * 0.17], 0.02, P.wood2, 0.012, 8);
    c.box(0.62, 0.03, 0.4, P.wood, [0, 0.53, 0], { r: 0.01 }).box(0.6, 0.46, 0.36, shell, [0, 0.785, 0], { r: 0.07, fine: 4 }).box(0.42, 0.34, 0.02, '#f0e2cd', [-0.06, 0.785, 0.18], { r: 0.05, fine: 3 });
    lamp.box(0.36, 0.28, 0.02, (x, y, _z, col) => { col.set(y > 0.79 ? '#f7cfae' : '#f3a88f').lerp(new Color('#fbe9c8'), Math.max(0, 1 - Math.hypot(x + 0.06, y - 0.79) * 9)); if (y < 0.745 + Math.sin((x + 0.06) * 14) * 0.018) col.set('#8d9fc0'); }, [-0.06, 0.785, 0.188], { r: 0.045, fine: 8 });
    for (const y of [0.9, 0.81]) c.tube(0.03, 0.03, 0.03, P.metal, [0.222, y, 0.185], { turn: [Q, 0, 0], sides: 18 }).box(0.006, 0.045, 0.006, P.dark, [0.222, y, 0.202], { r: 0 });
    for (let i = 0; i < 5; i++) c.box(0.07, 0.007, 0.006, '#f0e2cd', [0.222, 0.735 - i * 0.021, 0.182], { r: 0 });
    c.ball(0.045, P.metal, [0, 1.02, 0], { size: [1.4, 0.5, 1], detail: 2 }); for (const s of [-1, 1]) c.rod([0, 1.03, 0], [s * 0.2, 1.36, -0.03], 0.007, P.metal, 0.005, 5).ball(0.014, P.metal, [s * 0.2, 1.36, -0.03], { detail: 1 });
    return c;
  },
  telescope(P) {
    const c = new Clay();
    const body = pick(P, { carved: '#33473f', platform: '#3d3b3a', rattan: '#7f4a34' }, '#4a3346');
    const hub: Vec = [0, 1.12, 0];
    for (let i = 0; i < 3; i++) { const a = i * 2.09 + 0.35; const [s, k] = [Math.sin(a), Math.cos(a)]; c.rod([s * 0.03, 1.08, k * 0.03], [s * 0.32, 0.02, k * 0.32], 0.026, P.wood, 0.016, 8).rod([s * 0.19, 0.5, k * 0.19], [0, 0.56, 0], 0.008, P.metal, 0.008, 5).ball(0.022, P.metal, [s * 0.32, 0.02, k * 0.32], { detail: 1 }); }
    c.tube(0.05, 0.06, 0.09, P.metal, hub, { sides: 18 });
    // The tube looks up, towards the window
    const way = new Vector3(-0.78, 0.55, 0.3).normalize(); const p = (t: number): Vec => [way.x * t, 1.24 + way.y * t, way.z * t];
    c.rod(p(-0.38), p(0.42), 0.062, body, 0.078, 24).rod(p(0.38), p(0.58), 0.088, P.metal, 0.09, 26).rod(p(0.5785), p(0.582), 0.078, '#a9c0cf', 0.078, 24).rod(p(-0.42), p(-0.36), 0.068, P.metal, 0.068, 22).rod(p(-0.56), p(-0.42), 0.032, P.metal, 0.036, 16).rod(p(-0.6), p(-0.55), 0.044, P.dark, 0.036, 16).rod(p(-0.03), p(0.03), 0.082, P.metal, 0.082, 24);
    const up = new Vector3(0, 0.115, 0); const f = (t: number): Vec => { const [x, y, z] = p(t); return [x + up.x, y + up.y, z + up.z]; }; c.rod(f(-0.34), f(-0.08), 0.017, P.metal, 0.021, 12).rod(f(-0.2), p(-0.2), 0.008, P.metal);
    return c;
  },
  chandelier(P, lamp) {
    const c = new Clay();
    const y = 2.86;
    c.rod([0, 3.66, 0], [0, y + 0.3, 0], 0.008, P.metal, 0.008, 6).tube(0.05, 0.02, 0.05, P.metal, [0, 3.64, 0], { sides: 18 }).pot([[0, -0.12], [0.03, -0.09], [0.055, -0.02], [0.03, 0.05], [0.02, 0.18], [0.045, 0.25], [0.012, 0.32]], P.metal, [0, y, 0], 20);
    const glass = ['#f4efe9', '#dfe6ea', '#f3dcd3']; const n = 8;
    const drop = ([x, py, z]: Vec, k: number, tone: string) => c.ball(0.017 * k, tone, [x, py, z], { size: [0.8, 1.7, 0.8], detail: 1 });
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU; const [s, k] = [Math.sin(a), Math.cos(a)]; const q = (r: number, h: number): Vec => [s * r, y + h, k * r];
      const arm = [q(0.03, 0), q(0.14, -0.08), q(0.26, -0.07), q(0.34, 0.03)]; arm.slice(1).forEach((p, j) => c.rod(arm[j]!, p, 0.01, P.metal, 0.01, 7).ball(0.011, P.metal, p, { detail: 1 }));
      c.tube(0.036, 0.02, 0.018, P.metal, q(0.34, 0.04), { sides: 14 }).tube(0.013, 0.013, 0.075, '#fbf4e6', q(0.34, 0.086), { sides: 10 });
      lamp.ball(0.017, '#ffe7ae', q(0.34, 0.15), { size: [0.8, 1.7, 0.8], detail: 2 });
      drop(q(0.34, -0.03), 1.1, glass[0]!); drop(q(0.26, -0.13), 0.9, glass[1]!);
      // Strings of glass from the top to the arms and from arm to arm
      for (let j = 1; j < 8; j++) { const t = j / 8; c.ball(0.0095, glass[j % 3]!, q(0.03 + 0.31 * t, 0.25 - 0.22 * t - Math.sin(t * Math.PI) * 0.09), { detail: 0 }); const b = a + t * (TAU / n); c.ball(0.0085, glass[(j + 1) % 3]!, [Math.sin(b) * 0.335, y + 0.02 - Math.sin(t * Math.PI) * 0.065, Math.cos(b) * 0.335], { detail: 0 }); }
    }
    c.ball(0.032, glass[1]!, [0, y - 0.165, 0], { size: [1, 1.4, 1], detail: 1 });
    return c;
  },
  goldfish(P) {
    const [c, glass] = [new Clay(), new Clay()];
    c.tube(0.13, 0.135, 0.018, P.wood, [0, 0.009, 0], { sides: 28 });
    c.ball(0.125, '#e7d6b8', [0, 0.05, 0], { size: [1, 0.26, 1], detail: 3 }); for (let i = 0; i < 12; i++) c.ball(0.014, ['#c9a98a', '#f3e6d0', '#a99a90'][i % 3]!, [Math.cos(i * 2.4) * 0.028 * Math.sqrt(i), 0.082, Math.sin(i * 2.4) * 0.028 * Math.sqrt(i)], { size: [1, 0.7, 1], detail: 1 });
    for (const [x, z, h] of [[-0.06, -0.03, 0.15], [-0.04, -0.055, 0.11], [-0.075, 0.0, 0.1]] as const) for (let i = 0; i < 5; i++) c.leaf([x + (i % 2 ? 0.012 : -0.012), 0.08 + (i / 5) * h + 0.02, z], [0, 0, i % 2 ? -0.6 : 0.6], 0.045, i % 2 ? '#6f9a72' : '#5b8562', 0.3);
    for (const [x, y, z, k, s] of [[0.03, 0.18, 0.045, 1, 1], [-0.005, 0.24, -0.02, 0.72, -1]] as const) { c.ball(0.034 * k, (_x, py, _z, col) => { col.set(py < y - 0.01 ? '#f8c07a' : '#e8743a'); }, [x, y, z], { size: [1.45, 0.92, 0.7], detail: 3 }); for (const t of [-0.55, 0.55]) c.ball(0.028 * k, '#f0955a', [x - s * 0.068 * k, y + t * 0.024 * k, z], { size: [1.15, 0.5, 0.16], turn: [0, 0, -s * t], detail: 2 }); c.ball(0.02 * k, '#f0955a', [x - s * 0.005, y + 0.034 * k, z], { size: [1.1, 0.7, 0.16], detail: 1 }).ball(0.0052 * k, '#2a2024', [x + s * 0.034 * k, y + 0.007 * k, z + 0.019 * k], { detail: 1 }); }
    glass.ball(0.165, (_x, y, _z, col) => { col.set(y > 0.27 ? '#f2f7f8' : '#c5e0e6'); }, [0, 0.165, 0], { size: [1, 0.92, 1], detail: 5 }); c.ring(0.085, 0.007, '#e6f0f2', [0, 0.302, 0], [Q, 0, 0]);
    return { solid: c.fire(), sheer: glass.fire() };
  },
  bunny() {
    const c = new Clay();
    const fur = (x: number, y: number, z: number, col: Color) => { const n = Math.abs(Math.sin(x * 517 + y * 911 + z * 733) * 43758.5) % 1; col.set('#d9c3ab').lerp(new Color('#b79a7e'), n * 0.3 + (y > 0.2 && z < 0.05 ? 0.25 : 0)); };
    const pale = '#f8efe4';
    c.ball(0.17, fur, [0, 0.165, -0.07], { size: [0.95, 0.98, 1.2], detail: 4 }).ball(0.115, fur, [0, 0.2, 0.08], { size: [0.95, 1.05, 0.9], detail: 4 }).ball(0.075, pale, [0, 0.17, 0.135], { size: [0.95, 1.15, 0.7], detail: 3 }).ball(0.062, pale, [0, 0.15, -0.28], { detail: 2 });
    c.ball(0.108, fur, [0, 0.345, 0.12], { size: [0.94, 0.95, 1.08], detail: 4 }).ball(0.045, pale, [0, 0.318, 0.21], { size: [1.15, 0.85, 0.75], detail: 3 }).ball(0.011, '#d98a92', [0, 0.337, 0.243], { size: [1.3, 0.8, 0.7], detail: 1 });
    for (const s of [-1, 1]) {
      c.ball(0.046, fur, [s * 0.048, 0.535, 0.055], { size: [0.8, 2.9, 0.42], turn: [-0.2, 0, -s * 0.13], detail: 3 }).ball(0.03, '#eab9b2', [s * 0.049, 0.53, 0.072], { size: [0.75, 3.2, 0.3], turn: [-0.2, 0, -s * 0.13], detail: 2 });
      c.ball(0.017, '#2a2024', [s * 0.078, 0.365, 0.175], { size: [0.7, 1.1, 1], detail: 2 }).ball(0.0045, '#ffffff', [s * 0.088, 0.373, 0.184], { detail: 0 });
      c.ball(0.1, fur, [s * 0.115, 0.1, -0.05], { size: [0.6, 1, 1.25], detail: 3 }).ball(0.045, pale, [s * 0.11, 0.032, 0.08], { size: [0.85, 0.66, 1.9], detail: 2 }).ball(0.036, pale, [s * 0.045, 0.05, 0.155], { size: [0.85, 1.35, 0.95], detail: 2 });
      for (const t of [-1, 1]) c.rod([s * 0.035, 0.322 + t * 0.005, 0.225], [s * 0.125, 0.325 + t * 0.022, 0.235], 0.0013, '#fffaf4', 0.0008, 3);
    }
    return c;
  },
} satisfies Partial<Record<ThingId, Make>>;
