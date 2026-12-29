import { Color, type BufferGeometry } from 'three';
import { Clay, arch, curve, type Vec } from './shapes';

/**
 * Everything in the room: a quiet Paris bedroom with panelled walls and a herringbone floor. One unit is about 60
 * centimetres; the back corner is at -3, -3 and the reader looks from +x +z.
 */
const P = {
  wall: '#e9dfd3', wall2: '#e3d7ca', mould: '#f3ebe1', trim: '#f6f0e7', base: '#4a2536',
  walnut: '#7d5a45', walnut2: '#6a4a38', dark: '#4b352a', brass: '#b8935a', brass2: '#a07d48',
  linen: '#ece2d4', ivory: '#f5eee4', oat: '#d9c8b4', sand: '#c7b199', plum: '#6b2f49', plum2: '#5a263d', mauve: '#a87f86', rose: '#c79a97', blush: '#dfc0b6',
  olive: '#7c8466', olive2: '#686f54', moss: '#565e45', slate: '#7c8a8d', ink: '#3c2a30', clay: '#a9775c', marble: '#efeae3', soil: '#43332b',
};
const Q = Math.PI / 2;

/** Things without shadows on them: the view outside, the mirror, the lamp shades. */
const light = { sky: new Clay(), mirror: new Clay(), lamp: new Clay() };

/** Darkens a wall gently towards the corner and the floor, as in a real room. */
const plaster = (color: string) => { const a = new Color(color); const b = new Color('#b89f8d'); return (x: number, y: number, z: number, c: Color) => { const near = Math.max(0, 1 - (Math.max(x, z) + 3) / 1.6); const low = Math.max(0, 1 - y / 1.1); c.copy(a).lerp(b, near * near * 0.42 + low * 0.1); }; };

function shell() {
  const c = new Clay();
  c.box(6.46, 0.2, 6.46, P.base, [-0.1, -0.2, -0.1], { r: 0.02 });
  // Herringbone: blocks that lie along both walls and meet in a zigzag
  const [w, n] = [0.2, 5];
  const oak = ['#c8a987', '#c1a07d', '#cfb291', '#bb9a78', '#c5a582', '#cbad8c'];
  const plank = (i: number, j: number, along: boolean) => {
    const [x0, z0] = [Math.max(0, i), Math.max(0, j)];
    const [x1, z1] = [Math.min(30, i + (along ? n : 1)), Math.min(30, j + (along ? 1 : n))];
    if (x1 <= x0 || z1 <= z0) return;
    c.box((x1 - x0) * w - 0.008, 0.06, (z1 - z0) * w - 0.008, oak[Math.abs(i * 7 + j * 13 + (along ? 3 : 0)) % 6]!, [((x0 + x1) / 2) * w - 3, -0.03, ((z0 + z1) / 2) * w - 3], { r: 0 });
  };
  for (let j = -n; j < 30; j++) for (let i = -n; i < 30; i++) { const v = (((i - j) % (2 * n)) + 2 * n) % (2 * n); if (v === 0) plank(i, j, true); if (v === 2 * n - 1) plank(i, j, false); }
  c.box(6, 0.09, 6, '#8d6d52', [0, -0.055, 0], { r: 0 });

  const H = 3.75;
  c.box(6.16, H, 0.14, P.wall2, [-0.07, H / 2 - 0.06, -3.08], { r: 0 }).box(0.14, H, 6.16, P.wall2, [-3.08, H / 2 - 0.06, -0.07], { r: 0 });
  c.sheet(6, H - 0.06, plaster(P.wall), [0, H / 2 - 0.03, -3.005], [0, 0, 0]).sheet(6, H - 0.06, plaster(P.wall2), [-3.005, H / 2 - 0.03, 0], [0, Q, 0]);
  // Skirting, chair rail and cornice, then the moulded frames
  for (const [y, h, d] of [[0.13, 0.26, 0.05], [0.28, 0.035, 0.075], [1.04, 0.05, 0.07], [H - 0.2, 0.05, 0.07], [H - 0.1, 0.12, 0.13]] as const) c.box(6, h, d, P.trim, [0, y, -3 + d / 2], { r: 0.012 }).box(d, h, 6, P.trim, [-3 + d / 2, y, 0], { r: 0.012 });
  c.box(6.2, 0.05, 0.2, P.trim, [-0.08, H - 0.035, -3.06], { r: 0.01 }).box(0.2, 0.05, 6.2, P.trim, [-3.06, H - 0.035, -0.08], { r: 0.01 });
  const frame = (side: 'back' | 'left', at: number, y: number, fw: number, fh: number) => {
    const put = (a: number, b: number, ww: number, hh: number) => side === 'back' ? c.box(ww, hh, 0.025, P.mould, [at + a, y + b, -2.99], { r: 0.008, fine: 1 }) : c.box(0.025, hh, ww, P.mould, [-2.99, y + b, at + a], { r: 0.008, fine: 1 });
    for (const s of [-1, 1]) { put((s * fw) / 2, 0, 0.032, fh + 0.032); put(0, (s * fh) / 2, fw + 0.032, 0.032); }
  };
  for (const at of [-2.05, -0.62, 0.8, 2.22]) { frame('back', at, 0.66, 1.2, 0.5); frame('back', at, 2.28, 1.2, 2.1); }
  for (const at of [-1.15, 0.75, 2.2]) frame('left', at, 0.66, at < 0 ? 1.75 : 1.2, 0.5);
  for (const at of [0.75, 2.2]) frame('left', at, 2.28, 1.2, 2.1);
  return c;
}

function window_() {
  const c = new Clay();
  const [y, z, w, h] = [2.22, -1.15, 1.5, 2.1];
  // The view: a pale morning with rooftops far away
  const [top, low] = [new Color('#b9cbd0'), new Color('#f3e4d2')];
  light.sky.sheet(w, h, (_x, yy, _z, col) => col.copy(low).lerp(top, Math.min(1, Math.max(0, (yy - y + 0.55) / 1.5))), [-2.985, y, z], [0, Q, 0]);
  for (const [a, b, ww, col] of [[-0.55, 0.42, 0.42, '#c9c3bb'], [-0.12, 0.3, 0.46, '#bdb8b2'], [0.34, 0.5, 0.36, '#c5beb6'], [0.66, 0.34, 0.24, '#b7b2ad']] as const) light.sky.box(0.004, b, ww, col, [-2.98, y - h / 2 + b / 2, z + a], { r: 0 }).box(0.005, 0.1, ww + 0.03, '#8f9296', [-2.979, y - h / 2 + b + 0.04, z + a], { r: 0 }).box(0.005, 0.1, 0.05, '#a58f82', [-2.979, y - h / 2 + b + 0.13, z + a + ww * 0.28], { r: 0 });
  for (const s of [-1, 1]) c.box(0.08, h + 0.16, 0.09, P.trim, [-2.95, y, z + s * (w / 2 + 0.03)], { r: 0.012 }).box(0.08, 0.09, w + 0.14, P.trim, [-2.95, y + s * (h / 2 + 0.03), z], { r: 0.012 });
  c.box(0.05, h, 0.09, P.trim, [-2.955, y, z], { r: 0.01 });
  for (const b of [-0.32, 0.36]) c.box(0.035, 0.03, w, P.trim, [-2.96, y + b, z], { r: 0 });
  for (const a of [-w / 4, w / 4]) c.box(0.03, h, 0.022, P.trim, [-2.962, y, z + a], { r: 0 });
  c.box(0.2, 0.05, w + 0.3, P.trim, [-2.88, y - h / 2 - 0.09, z], { r: 0.012 }).rod([-2.92, y - 0.05, z + 0.03], [-2.9, y - 0.2, z + 0.03], 0.012, P.brass);
  // Linen curtains in straight, close folds
  const rail = y + h / 2 + 0.2;
  c.rod([-2.8, rail, z - w / 2 - 0.62], [-2.8, rail, z + w / 2 + 0.62], 0.02, P.brass, 0.02, 10);
  for (const s of [-1, 1]) {
    c.ball(0.045, P.brass, [-2.8, rail, z + s * (w / 2 + 0.64)]);
    for (let i = 0; i < 9; i++) { const a = z + s * (w / 2 + 0.52 - i * 0.068); const deep = i % 2 ? 0.026 : -0.01; c.tube(0.042, 0.05, rail - 0.05, i % 2 ? '#efe6da' : '#e2d6c7', [-2.8 + deep, (rail - 0.05) / 2 + 0.02, a], { sides: 9 }); }
  }
  return c;
}

function bed() {
  const c = new Clay();
  const x = -1.72;
  c.box(1.86, 0.2, 2.8, P.walnut, [x, 0.3, -1.42], { r: 0.02 });
  for (const a of [-0.82, 0.82]) for (const b of [-2.7, -0.12]) c.rod([x + a, 0.22, b], [x + a * 1.02, 0, b], 0.035, P.brass2, 0.022);
  // Upholstered head with vertical channels
  for (let i = 0; i < 9; i++) c.box(0.222, 1.16, 0.16, i % 2 ? '#cbb8a6' : '#d0beac', [x - 0.88 + i * 0.22, 0.86, -2.86], { r: 0.07, fine: 3 });
  c.box(1.8, 0.24, 2.66, P.ivory, [x, 0.52, -1.42], { r: 0.07, fine: 3 });
  // Duvet with a turned edge, pillows, a velvet throw
  c.box(1.96, 0.2, 1.98, P.linen, [x, 0.65, -1.05], { r: 0.085, fine: 3 }).box(1.97, 0.1, 0.42, P.ivory, [x, 0.745, -1.86], { r: 0.045, fine: 3 });
  for (const s of [-1, 1]) c.box(0.8, 0.2, 0.46, P.ivory, [x + s * 0.43, 0.84, -2.5], { r: 0.095, turn: [-0.75, 0, 0], fine: 3 }).box(0.68, 0.18, 0.4, P.oat, [x + s * 0.4, 0.86, -2.28], { r: 0.085, turn: [-0.68, 0, 0], fine: 3 });
  c.box(0.62, 0.16, 0.28, P.plum, [x, 0.86, -2.06], { r: 0.075, turn: [-0.6, 0, 0], fine: 3 });
  c.box(2.0, 0.05, 0.72, P.plum, [x, 0.755, -0.52], { r: 0.022 });
  for (const s of [-1, 1]) c.box(0.035, 0.42, 0.72, P.plum, [x + s * 1.0, 0.56, -0.52], { r: 0.015 });
  for (let i = 0; i < 12; i++) c.box(0.012, 0.07, 0.02, P.mauve, [x + 1.005, 0.32, -0.85 + i * 0.06], { r: 0 });
  for (const b of [-0.72, -0.62]) c.box(2.004, 0.052, 0.012, P.mauve, [x, 0.756, b], { r: 0 });
  // Round bedside table with a pleated lamp
  const [nx, nz] = [-0.42, -2.6];
  c.tube(0.26, 0.26, 0.035, P.marble, [nx, 0.62, nz], { sides: 30 }).tube(0.265, 0.265, 0.014, P.brass, [nx, 0.6, nz], { sides: 30 }).tube(0.02, 0.02, 0.58, P.brass, [nx, 0.31, nz]).tube(0.16, 0.17, 0.025, P.brass, [nx, 0.015, nz], { sides: 26 });
  c.pot([[0, 0], [0.075, 0], [0.09, 0.05], [0.05, 0.14], [0.018, 0.2], [0.018, 0.3]], P.clay, [nx - 0.06, 0.635, nz - 0.05]);
  light.lamp.pot([[0.1, 0.24], [0.21, 0]], '#f4e2c4', [nx - 0.06, 0.88, nz - 0.05], 30);
  c.box(0.2, 0.03, 0.14, P.slate, [nx + 0.08, 0.655, nz + 0.1], { r: 0.006, turn: [0, 0.4, 0] }).box(0.18, 0.026, 0.13, P.ivory, [nx + 0.08, 0.683, nz + 0.1], { r: 0.006, turn: [0, 0.2, 0] });
  return c;
}

/** Branches with small oval leaves. */
function branch(c: Clay, at: Vec, to: Vec, leaves: number, color: string, color2: string, long = 0.13) {
  c.rod(at, to, 0.009, P.dark, 0.004, 5);
  for (let i = 0; i < leaves; i++) { const t = 0.3 + (0.72 * i) / leaves; const s = i % 2 ? 1 : -1; const p = at.map((v, k) => v + (to[k]! - v) * t) as Vec; const a = i * 1.9; c.leaf([p[0] + Math.cos(a) * 0.055, p[1] + 0.03, p[2] + Math.sin(a) * 0.055], [s * 0.5, -a, s * 0.75], long, i % 3 ? color : color2); }
}

function desk() {
  const c = new Clay();
  const x = 0.8;
  c.box(1.8, 0.045, 0.8, P.walnut, [x, 1.05, -2.52], { r: 0.012 }).box(1.66, 0.15, 0.68, P.walnut2, [x, 0.955, -2.54], { r: 0.01 });
  for (const a of [-0.42, 0.42]) c.box(0.78, 0.11, 0.012, P.walnut, [x + a, 0.955, -2.196], { r: 0.004 }).box(0.16, 0.014, 0.022, P.brass, [x + a, 0.955, -2.18], { r: 0.005 });
  for (const a of [-1, 1]) for (const b of [-2.8, -2.26]) c.rod([x + a * 0.76, 0.9, b], [x + a * 0.82, 0, b + (b < -2.5 ? -0.03 : 0.03)], 0.034, P.walnut2, 0.018, 9).tube(0.02, 0.019, 0.08, P.brass, [x + a * 0.817, 0.04, b + (b < -2.5 ? -0.029 : 0.029)]);
  // Planner, pen, cup, lamp, a vase with an olive branch
  const t = 0.1;
  c.box(0.62, 0.014, 0.42, P.plum, [x - 0.2, 1.08, -2.4], { r: 0.004, turn: [0, t, 0] }).box(0.29, 0.02, 0.39, P.ivory, [x - 0.35, 1.095, -2.385], { r: 0.006, turn: [0, t, 0] }).box(0.29, 0.02, 0.39, '#efe5d6', [x - 0.05, 1.095, -2.415], { r: 0.006, turn: [0, t, 0] });
  for (let i = 0; i < 7; i++) c.box(0.2, 0.002, 0.007, P.sand, [x - 0.35, 1.107, -2.52 + i * 0.045], { r: 0, turn: [0, t, 0] });
  c.box(0.18, 0.002, 0.12, P.blush, [x - 0.05, 1.107, -2.47], { r: 0, turn: [0, t, 0] }).rod([x + 0.02, 1.115, -2.28], [x + 0.2, 1.115, -2.36], 0.009, P.brass);
  c.pot([[0, 0], [0.05, 0], [0.062, 0.02], [0.062, 0.1], [0.054, 0.1], [0.05, 0.085]], P.ivory, [x + 0.42, 1.073, -2.36]).disc(0.05, '#5b3d2d', [x + 0.42, 1.158, -2.36], [-Q, 0, 0]).ring(0.03, 0.008, P.ivory, [x + 0.49, 1.125, -2.36]).tube(0.1, 0.09, 0.01, P.ivory, [x + 0.42, 1.078, -2.36], { sides: 22 });
  c.tube(0.1, 0.105, 0.025, P.brass, [x - 0.7, 1.085, -2.7], { sides: 24 }).rod([x - 0.7, 1.09, -2.7], [x - 0.7, 1.62, -2.7], 0.012, P.brass).rod([x - 0.7, 1.62, -2.7], [x - 0.42, 1.68, -2.6], 0.01, P.brass);
  c.pot([[0.13, 0], [0.12, 0.05], [0.07, 0.1], [0, 0.115]], P.plum, [x - 0.42, 1.6, -2.6]);
  c.pot([[0, 0], [0.07, 0], [0.105, 0.09], [0.07, 0.19], [0.035, 0.25], [0.045, 0.28]], '#d8cbbb', [x + 0.66, 1.073, -2.68]);
  branch(c, [x + 0.66, 1.33, -2.68], [x + 0.46, 1.95, -2.62], 10, P.olive, P.olive2); branch(c, [x + 0.66, 1.33, -2.68], [x + 0.78, 1.8, -2.6], 8, P.olive2, P.olive);
  // Chair, drawn back a little
  const [cx, cz] = [x - 0.16, -1.68];
  c.box(0.56, 0.09, 0.52, P.linen, [cx, 0.64, cz], { r: 0.04, fine: 3 }).box(0.55, 0.04, 0.51, P.walnut, [cx, 0.585, cz], { r: 0.015 });
  for (const s of [-1, 1]) c.rod([cx + s * 0.24, 0.58, cz - 0.21], [cx + s * 0.26, 0, cz - 0.24], 0.024, P.walnut2, 0.015).rod([cx + s * 0.27, 0, cz + 0.27], [cx + s * 0.25, 1.14, cz + 0.27], 0.017, P.walnut2, 0.02);
  c.box(0.56, 0.16, 0.035, P.walnut, [cx, 1.09, cz + 0.27], { r: 0.014 }).box(0.5, 0.03, 0.022, P.walnut2, [cx, 0.86, cz + 0.27], { r: 0.008 });
  return c;
}

function board() {
  const c = new Clay();
  const [x, y] = [0.8, 2.44];
  c.box(1.74, 1.24, 0.045, P.brass, [x, y, -2.96], { r: 0.008 }).box(1.69, 1.19, 0.05, '#cdbca8', [x, y, -2.955], { r: 0.004 });
  const f = -2.924;
  const card = (dx: number, dy: number, w: number, h: number, color: string, border = 0.03) => { if (border) c.box(w + border * 2, h + border * 2, 0.008, P.ivory, [x + dx, y + dy, f], { r: 0 }); c.box(w, h, 0.008, color, [x + dx, y + dy, f + 0.003], { r: 0 }); c.ball(0.014, P.brass, [x + dx, y + dy + h / 2 + border - 0.015, f + 0.012]); };
  const z = f + 0.009;
  // A coast, an archway, a still life, swatches, a card with lines
  card(-0.5, 0.2, 0.5, 0.56, '#cfd6d3'); c.box(0.5, 0.2, 0.004, '#8b9b9c', [x - 0.5, y + 0.02, z], { r: 0 }).disc(0.055, '#ecd9b6', [x - 0.38, y + 0.33, z + 0.001], [0, 0, 0]).disc(0.17, '#6f7b72', [x - 0.6, y + 0.1, z + 0.002], [0, 0, 0], 20, Math.PI);
  card(0.06, 0.24, 0.36, 0.48, '#d9b9a6'); c.box(0.17, 0.2, 0.004, P.ivory, [x + 0.06, y + 0.1, z], { r: 0 }).disc(0.085, P.ivory, [x + 0.06, y + 0.2, z], [0, 0, 0], 20, Math.PI).box(0.1, 0.17, 0.004, P.clay, [x + 0.06, y + 0.085, z + 0.002], { r: 0 }).disc(0.05, P.clay, [x + 0.06, y + 0.17, z + 0.003], [0, 0, 0], 20, Math.PI);
  card(0.54, 0.16, 0.38, 0.62, P.plum); c.box(0.07, 0.16, 0.004, P.blush, [x + 0.54, y - 0.03, z], { r: 0 }).disc(0.055, P.rose, [x + 0.54, y + 0.27, z + 0.001], [0, 0, 0]).disc(0.045, P.ivory, [x + 0.46, y + 0.2, z + 0.001], [0, 0, 0]).disc(0.04, P.mauve, [x + 0.61, y + 0.18, z + 0.001], [0, 0, 0]);
  for (const [a, b] of [[0, 0.27], [-0.08, 0.2], [0.07, 0.18]] as const) c.box(0.007, 0.16, 0.003, P.olive, [x + 0.54 + a / 2, y + (b + 0.05) / 2 - 0.0, z], { r: 0, turn: [0, 0, -a * 2.4] });
  ([P.blush, P.mauve, P.plum, P.olive, P.sand] as const).forEach((col, i) => c.box(0.1, 0.17, 0.008, col, [x - 0.7 + i * 0.105, y - 0.4, f], { r: 0 }));
  card(0.08, -0.33, 0.42, 0.3, P.ivory, 0); for (let i = 0; i < 4; i++) c.box(i === 3 ? 0.16 : 0.28, 0.01, 0.003, i ? P.sand : P.plum, [x + (i === 3 ? 0.02 : 0.08), y - 0.25 - i * 0.05, z], { r: 0 });
  card(0.56, -0.41, 0.3, 0.2, '#b9bfa8', 0.02); c.disc(0.07, P.moss, [x + 0.52, y - 0.51, z], [0, 0, 0], 18, Math.PI).disc(0.05, P.olive, [x + 0.62, y - 0.51, z + 0.001], [0, 0, 0], 18, Math.PI);
  return c;
}

function shelf() {
  const c = new Clay();
  const [x, z, w, h] = [2.3, -2.72, 1.14, 2.62];
  c.box(w, h - 0.18, 0.02, P.walnut2, [x, h / 2 + 0.09, -2.93], { r: 0 });
  for (const s of [-1, 1]) c.box(0.04, h - 0.14, 0.46, P.walnut, [x + (s * w) / 2, h / 2 + 0.07, z], { r: 0.008 });
  for (const y of [0.18, 0.78, 1.38, 1.98, h]) c.box(w + (y === h ? 0.06 : 0), 0.04, 0.47, P.walnut, [x, y, z], { r: 0.008 });
  for (const a of [-0.5, 0.5]) for (const b of [-0.18, 0.18]) c.rod([x + a, 0.16, z + b], [x + a, 0, z + b], 0.02, P.brass, 0.016);
  const spines = ['#6b2f49', '#d8c9b6', '#8d7a6b', '#a87f86', '#efe6da', '#7c8466', '#4f3b40', '#c7b199', '#a9775c', '#e2d3c4', '#7c8a8d'];
  let n = 0;
  const row = (y: number, from: number, to: number) => { let a = x + from; while (a < x + to - 0.03) { const t = 0.042 + ((n * 7) % 5) * 0.009; const tall = 0.33 + ((n * 5) % 7) * 0.02; const col = spines[(n * 4) % 11]!; const deep = 0.27 + (n % 3) * 0.015; c.box(t, tall, deep, col, [a + t / 2, y + tall / 2, z + 0.06], { r: 0.005, fine: 1 }); if (n % 3) c.box(t * 0.7, 0.012, 0.004, n % 2 ? P.brass : P.sand, [a + t / 2, y + tall * 0.8, z + 0.062 + deep / 2], { r: 0 }); a += t + 0.004; n++; } };
  row(0.2, -0.53, 0.53); row(0.8, -0.53, 0.08); row(1.4, -0.08, 0.53); row(2.0, -0.53, 0.02);
  const stack = (sx: number, y: number, list: string[]) => list.forEach((col, i) => c.box(0.34 - i * 0.03, 0.045, 0.25, col, [sx, y + 0.024 + i * 0.047, z + 0.05], { r: 0.006, turn: [0, i * 0.08, 0] }));
  stack(x + 0.31, 0.8, [P.plum, P.oat, P.slate, P.ivory]); stack(x - 0.32, 1.4, [P.ivory, P.mauve]);
  c.pot([[0, 0], [0.05, 0], [0.085, 0.07], [0.05, 0.15], [0.03, 0.19], [0.038, 0.21]], P.clay, [x + 0.31, 0.99, z + 0.05]);
  c.pot([[0, 0], [0.09, 0], [0.13, 0.06], [0.12, 0.065], [0.08, 0.02]], P.ivory, [x - 0.32, 1.496, z + 0.05]);
  c.ring(0.1, 0.022, P.brass, [x + 0.28, 2.13, z + 0.05], [0, 0.35, 0]).box(0.1, 0.025, 0.08, P.marble, [x + 0.28, 2.012, z + 0.05], { r: 0.005 });
  // On top: a vase of dried grasses and a box
  c.pot([[0, 0], [0.09, 0], [0.13, 0.12], [0.1, 0.24], [0.045, 0.31], [0.055, 0.34]], '#5f4a4a', [x - 0.24, h + 0.02, z + 0.02]);
  for (let i = 0; i < 7; i++) { const a = i * 0.9; const tip: Vec = [x - 0.24 + Math.cos(a) * 0.2, h + 0.72 + (i % 3) * 0.07, z + 0.04 + Math.sin(a) * 0.13]; c.rod([x - 0.24, h + 0.33, z + 0.02], tip, 0.006, P.sand, 0.004, 5).ball(0.085, i % 2 ? '#d9c6ae' : '#cdb79d', tip, { size: [0.34, 1.35, 0.34], turn: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.4] }); }
  c.box(0.36, 0.16, 0.26, P.linen, [x + 0.28, h + 0.1, z + 0.02], { r: 0.01 }).box(0.375, 0.045, 0.275, P.linen, [x + 0.28, h + 0.19, z + 0.02], { r: 0.01 }).box(0.09, 0.03, 0.006, P.brass, [x + 0.28, h + 0.1, z + 0.153], { r: 0 });
  return c;
}

function armchair() {
  const c = new Clay();
  // A velvet tub chair
  c.slab(curve(0.56, 0.4, 0.78), 0.5, P.plum, { at: [0, 0.46, 0], turn: [-Q, 0, 0] }, { soft: 0.035, segments: 26 });
  c.tube(0.5, 0.48, 0.16, P.plum2, [0, 0.34, 0.02], { sides: 32 }).ball(0.44, '#763753', [0, 0.47, 0.05], { size: [1, 0.24, 1], detail: 3 });
  for (const a of [-1, 1]) for (const b of [-1, 1]) c.rod([a * 0.3, 0.27, b * 0.3], [a * 0.36, 0, b * 0.36], 0.024, P.brass, 0.014);
  c.box(0.42, 0.3, 0.13, P.oat, [0.02, 0.7, -0.26], { r: 0.06, turn: [-0.28, 0, 0.06], fine: 3 });
  c.box(0.21, 0.02, 0.5, P.ivory, [0.5, 1.026, 0.1], { r: 0.008, turn: [0, 0.12, 0] }).box(0.02, 0.36, 0.48, P.ivory, [0.6, 0.85, 0.11], { r: 0.008, turn: [0, 0.12, 0] });
  for (let i = 0; i < 9; i++) c.box(0.008, 0.06, 0.012, P.oat, [0.603, 0.645, -0.1 + i * 0.053], { r: 0 });
  return c;
}

/** The jar on its marble table. The glass itself is a separate piece. */
function jar() {
  const c = new Clay();
  c.tube(0.42, 0.42, 0.035, P.marble, [0, 0.69, 0], { sides: 36 }).tube(0.425, 0.425, 0.014, P.brass, [0, 0.67, 0], { sides: 36 }).tube(0.022, 0.022, 0.66, P.brass, [0, 0.34, 0]).tube(0.25, 0.26, 0.025, P.brass2, [0, 0.013, 0], { sides: 32 });
  const gold = ['#cfa45c', '#c2954c', '#d9b16c'];
  for (let i = 0; i < 84; i++) { const a = i * 2.4; const r = 0.03 + ((i * 7) % 6) * 0.036; c.tube(0.055, 0.055, 0.014, gold[i % 3]!, [Math.cos(a) * r, 0.728 + Math.floor(i / 12) * 0.03, Math.sin(a) * r], { turn: [Math.sin(i) * 0.22, 0, Math.cos(i * 2) * 0.22], sides: 14 }); }
  c.tube(0.17, 0.17, 0.045, P.brass, [0, 1.335, 0], { sides: 30 }).tube(0.15, 0.17, 0.02, P.brass2, [0, 1.366, 0], { sides: 30 }).ball(0.03, P.brass, [0, 1.395, 0]);
  for (const [a, b, y] of [[0.3, 0.16, 0], [0.31, 0.15, 0.015], [0.29, 0.165, 0.03]] as const) c.tube(0.055, 0.055, 0.014, gold[0]!, [a, 0.716 + y, b], { sides: 16 });
  return c;
}

function planter() {
  const c = new Clay();
  const [x, z] = [-2.62, 1.15];
  // A fluted trough on brass legs
  c.box(0.42, 0.36, 1.5, P.plum2, [x, 0.6, z], { r: 0.02 }).box(0.46, 0.03, 1.54, P.brass, [x, 0.785, z], { r: 0.008 }).box(0.38, 0.012, 1.46, P.soil, [x, 0.798, z], { r: 0 });
  for (let i = 0; i < 28; i++) c.tube(0.024, 0.024, 0.34, P.plum, [x + 0.212, 0.6, z - 0.72 + i * 0.0533], { sides: 8 });
  for (const b of [-0.66, 0.66]) { for (const a of [-0.16, 0.16]) c.rod([x + a, 0.43, z + b], [x + a, 0, z + b], 0.014, P.brass); c.rod([x - 0.16, 0.12, z + b], [x + 0.16, 0.12, z + b], 0.009, P.brass); }
  const tones: [string, string][] = [['#c9a3a0', '#b98c8b'], ['#efe3d4', '#e0cfbc'], ['#7a3a55', '#5f2a42'], ['#dcb9a8', '#cba592'], ['#e8d6c6', '#d6bfac'], ['#a87f86', '#8f6870']];
  for (let i = 0; i < 13; i++) {
    const [a, b] = tones[(i * 5) % 6]!;
    const from: Vec = [x + ((i % 3) - 1) * 0.1, 0.8, z - 0.64 + i * 0.106];
    const tip: Vec = [from[0] + 0.03 + ((i * 3) % 5) * 0.012, 1.18 + ((i * 7) % 5) * 0.085, from[2] + ((i % 4) - 1.5) * 0.05];
    c.rod(from, tip, 0.011, P.olive2, 0.009, 6);
    if (i % 2) { c.ball(0.072, a, [tip[0], tip[1] + 0.05, tip[2]], { size: [0.8, 1.25, 0.8] }); for (let k = 0; k < 3; k++) { const t = k * 2.1; c.ball(0.05, b, [tip[0] + Math.cos(t) * 0.032, tip[1] + 0.045, tip[2] + Math.sin(t) * 0.032], { size: [0.75, 1.5, 0.75] }); } }
    else { c.ball(0.1, a, [tip[0], tip[1] + 0.03, tip[2]], { size: [1, 0.72, 1] }).ring(0.062, 0.018, b, [tip[0], tip[1] + 0.085, tip[2]], [Q, 0, 0]).ring(0.03, 0.014, a, [tip[0], tip[1] + 0.1, tip[2]], [Q, 0, 0]).ball(0.018, b, [tip[0], tip[1] + 0.1, tip[2]], { detail: 1 }); }
    for (const s of [-1, 1]) c.leaf([from[0] + s * 0.05, 0.95 + (i % 3) * 0.05, from[2] + s * 0.03], [0.1, i, s * 0.45], 0.34, i % 2 ? P.olive : P.olive2, 0.26);
  }
  return c;
}

function rest() {
  const c = new Clay();
  // Wool rug with a fine lattice and fringes
  const [rx, rz, rw, rd] = [0.35, 0.62, 3.0, 2.05];
  c.box(rw, 0.03, rd, '#ebe1d3', [rx, 0.016, rz], { r: 0.01 });
  for (const s of [-1, 1]) c.box(rw - 0.2, 0.002, 0.018, P.mauve, [rx, 0.032, rz + s * (rd / 2 - 0.1)], { r: 0 }).box(0.018, 0.002, rd - 0.2, P.mauve, [rx + s * (rw / 2 - 0.1), 0.032, rz], { r: 0 });
  const half = (rd - 0.36) / 2;
  for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) { const long = half * 2; c.box(Math.hypot(long * 0.42, long), 0.002, 0.012, '#c9b39d', [rx + i * 0.36, 0.0325, rz], { r: 0, turn: [0, s * Math.atan2(1, 0.42), 0] }); }
  for (let i = 0; i < 34; i++) for (const s of [-1, 1]) c.box(0.09, 0.008, 0.014, '#ddd0bf', [rx + s * (rw / 2 + 0.04), 0.008, rz - rd / 2 + 0.05 + i * 0.059], { r: 0 });
  // Mat, half rolled, with a block and a strap
  c.box(1.6, 0.018, 0.6, '#9b8791', [-0.35, 0.01, 2.52], { r: 0.004 }).tube(0.075, 0.075, 0.6, '#8d7883', [0.48, 0.076, 2.52], { turn: [Q, 0, 0], sides: 22 }).tube(0.045, 0.045, 0.604, '#a8959e', [0.48, 0.076, 2.52], { turn: [Q, 0, 0], sides: 18 }).tube(0.02, 0.02, 0.608, '#8d7883', [0.48, 0.076, 2.52], { turn: [Q, 0, 0] });
  c.box(0.3, 0.12, 0.18, P.sand, [-0.98, 0.08, 2.4], { r: 0.015, turn: [0, 0.25, 0] });
  // Tall arched mirror
  c.slab(arch(0.98, 2.3), 0.045, P.brass, { at: [-2.86, 0.01, 2.42], turn: [0, Q, 0] }, { segments: 30 });
  const [m1, m2] = [new Color('#cfd3cf'), new Color('#eee6da')];
  light.mirror.slab(arch(0.92, 2.24), 0.004, (_x, y, z, col) => col.copy(m1).lerp(m2, Math.min(1, Math.max(0, (y + (z - 2) * 0.9) / 2.6))), { at: [-2.813, 0.04, 2.42], turn: [0, Q, 0] }, { segments: 30 });
  // Two prints: line drawings of stems on ivory paper
  for (const [dz, dy, w, h, col] of [[0.52, 2.32, 0.5, 0.72, P.plum], [1.02, 2.32, 0.5, 0.72, P.olive2]] as const) {
    c.box(0.03, h, w, P.walnut2, [-2.965, dy, dz], { r: 0.006 }).box(0.01, h - 0.05, w - 0.05, P.ivory, [-2.95, dy, dz], { r: 0 });
    const f = -2.943;
    c.box(0.003, 0.36, 0.009, col, [f, dy - 0.06, dz], { r: 0 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) c.ball(0.055, col, [f, dy - 0.12 + i * 0.075, dz + s * 0.052], { size: [0.04, 0.38, 1], turn: [-s * 0.7, 0, 0], detail: 1 });
    c.disc(0.05, col === P.plum ? P.rose : P.sand, [f + 0.002, dy + 0.18, dz], [0, Q, 0]);
  }
  // Olive tree in a stone pot
  const [px, pz] = [1.42, 2.6];
  c.pot([[0, 0], [0.15, 0], [0.2, 0.12], [0.19, 0.27], [0.165, 0.3], [0.15, 0.27]], '#cfc2b3', [px, 0, pz]).disc(0.155, P.soil, [px, 0.27, pz], [-Q, 0, 0]);
  c.rod([px, 0.26, pz], [px + 0.03, 0.72, pz], 0.022, P.dark, 0.015);
  for (let i = 0; i < 8; i++) { const a = i * 0.79; branch(c, [px + 0.03, 0.6 + (i % 3) * 0.05, pz], [px + 0.03 + Math.cos(a) * 0.3, 0.98 + (i % 3) * 0.13, pz + Math.sin(a) * 0.3], 9, i % 2 ? P.olive : '#8b9376', P.moss, 0.12); }
  // Magazines by the chair
  ([P.slate, P.ivory, P.mauve] as const).forEach((col, i) => c.box(0.4, 0.025, 0.3, col, [1.36, 0.045 + i * 0.026, -0.12], { r: 0.004, turn: [0, 0.3 + i * 0.16, 0] }));
  return c;
}

const PIECES = { shell, window: window_, bed, desk, board, shelf, armchair, jar, planter, rest };
export type Piece = keyof typeof PIECES;

const make = () => {
  const solid = Object.fromEntries(Object.entries(PIECES).map(([k, f]) => [k, f().fire()])) as Record<Piece, BufferGeometry>;
  return { solid, light: { sky: light.sky.fire(), mirror: light.mirror.fire(), lamp: light.lamp.fire() } };
};
let made: ReturnType<typeof make> | undefined;
/** Built once and kept, so coming back to Today is instant. */
export const furniture = () => (made ??= make());
