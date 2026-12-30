import { CircleGeometry, Color, BufferGeometry } from 'three';
import type { RoomStyle } from '@/lib/model';
import { blossoms, branch, carvedHead, finish, leafy, rattanHead, trailing } from './extras';
import { LOOKS, type Look } from './looks';
import { Clay, arch, curve, type Vec } from './shapes';

/**
 * Everything in the room, in five styles. One unit is about 60 centimetres; the back corner is at -3, -3 and the reader
 * looks from +x +z.
 */
const Q = Math.PI / 2;

/** What a piece needs to be built: the look, and the things without shadows on them (mirror, lamp shades). */
export interface Kit { P: Look; light: { mirror: Clay; lamp: Clay } }

/** Darkens a wall gently towards the corner and the floor, as in a real room. */
const plaster = (color: string, dark: string) => { const a = new Color(color); const b = new Color(dark); return (x: number, y: number, z: number, c: Color) => { const near = Math.max(0, 1 - (Math.max(x, z) + 3) / 1.6); const low = Math.max(0, 1 - y / 1.1); c.copy(a).lerp(b, near * near * 0.42 + low * 0.1); }; };

function shell({ P }: Kit) {
  const c = new Clay();
  c.box(6.46, 0.2, 6.46, P.base, [-0.1, -0.2, -0.1], { r: 0.02 });
  const oak = P.floor;
  if (P.floorKind === 'herringbone') {
    // Blocks that lie along both walls and meet in a zigzag
    const [w, n] = [0.2, 5];
    const plank = (i: number, j: number, along: boolean) => {
      const [x0, z0] = [Math.max(0, i), Math.max(0, j)];
      const [x1, z1] = [Math.min(30, i + (along ? n : 1)), Math.min(30, j + (along ? 1 : n))];
      if (x1 <= x0 || z1 <= z0) return;
      c.box((x1 - x0) * w - 0.008, 0.06, (z1 - z0) * w - 0.008, oak[Math.abs(i * 7 + j * 13 + (along ? 3 : 0)) % 6]!, [((x0 + x1) / 2) * w - 3, -0.03, ((z0 + z1) / 2) * w - 3], { r: 0 });
    };
    for (let j = -n; j < 30; j++) for (let i = -n; i < 30; i++) { const v = (((i - j) % (2 * n)) + 2 * n) % (2 * n); if (v === 0) plank(i, j, true); if (v === 2 * n - 1) plank(i, j, false); }
  } else if (P.floorKind === 'planks') {
    for (let i = 0; i < 20; i++) { const cut = [-1.4, 0.7, -0.3, 1.6, -2][i % 5]!; for (const [a, b] of [[-3, cut], [cut, 3]] as const) c.box(b - a - 0.01, 0.06, 0.29, oak[(i * 3 + (a > -3 ? 1 : 0)) % 4]!, [(a + b) / 2, -0.03, -2.85 + i * 0.3], { r: 0 }); }
  } else {
    // Tatami: straw mats with a woven edge along the long sides
    for (const [x, z, along] of [[-2, -2.5, 1], [0, -2.5, 1], [2, -2.5, 1], [-2, -1.5, 1], [0, -1.5, 1], [2, -1.5, 1], [-2.5, 0, 0], [-1.5, 0, 0], [0, -0.5, 1], [0, 0.5, 1], [1.5, 0, 0], [2.5, 0, 0], [-2, 1.5, 1], [0, 1.5, 1], [2, 1.5, 1], [-2, 2.5, 1], [0, 2.5, 1], [2, 2.5, 1]] as const) {
      const [w, d] = along ? [2, 1] : [1, 2];
      c.box(w - 0.006, 0.06, d - 0.006, oak[Math.abs(Math.round(x * 3 + z * 5)) % 4]!, [x, -0.03, z], { r: 0 });
      for (const e of [-1, 1]) c.box(along ? 1.99 : 0.05, 0.004, along ? 0.05 : 1.99, P.gap, [x + (along ? 0 : e * 0.473), 0.001, z + (along ? e * 0.473 : 0)], { r: 0 });
    }
  }
  c.box(6, 0.09, 6, P.gap, [0, -0.055, 0], { r: 0 });

  const H = 3.75;
  c.box(6.16, H, 0.14, P.wall2, [-0.07, H / 2 - 0.06, -3.08], { r: 0 }).box(0.14, H, 6.16, P.wall2, [-3.08, H / 2 - 0.06, -0.07], { r: 0 });
  c.sheet(6, H - 0.06, plaster(P.wall, P.shadow), [0, H / 2 - 0.03, -3.005], [0, 0, 0]).sheet(6, H - 0.06, plaster(P.wall2, P.shadow), [-3.005, H / 2 - 0.03, 0], [0, Q, 0]);
  // Skirting, chair rail and cornice, then the moulded frames
  const rails: readonly (readonly [number, number, number])[] = P.wallKind === 'panels' ? [[0.13, 0.26, 0.05], [0.28, 0.035, 0.075], [1.04, 0.05, 0.07], [H - 0.2, 0.05, 0.07], [H - 0.1, 0.12, 0.13]] : P.wallKind === 'posts' ? [[0.05, 0.1, 0.04], [2.92, 0.07, 0.05], [H - 0.08, 0.1, 0.07]] : [[0.09, 0.18, 0.045], [H - 0.09, 0.07, 0.06]];
  for (const [y, h, d] of rails) c.box(6, h, d, P.trim, [0, y, -3 + d / 2], { r: 0.012 }).box(d, h, 6, P.trim, [-3 + d / 2, y, 0], { r: 0.012 });
  c.box(6.2, 0.05, 0.2, P.trim, [-0.08, H - 0.035, -3.06], { r: 0.01 }).box(0.2, 0.05, 6.2, P.trim, [-3.06, H - 0.035, -0.08], { r: 0.01 });
  const frame = (side: 'back' | 'left', at: number, y: number, fw: number, fh: number) => {
    const put = (a: number, b: number, ww: number, hh: number) => side === 'back' ? c.box(ww, hh, 0.025, P.mould, [at + a, y + b, -2.99], { r: 0.008, fine: 1 }) : c.box(0.025, hh, ww, P.mould, [-2.99, y + b, at + a], { r: 0.008, fine: 1 });
    for (const s of [-1, 1]) { put((s * fw) / 2, 0, 0.032, fh + 0.032); put(0, (s * fh) / 2, fw + 0.032, 0.032); }
  };
  if (P.wallKind === 'panels') {
    for (const at of [-2.05, -0.62, 0.8, 2.22]) { frame('back', at, 0.66, 1.2, 0.5); frame('back', at, 2.28, 1.2, 2.1); }
    for (const at of [-1.15, 0.75, 2.2]) frame('left', at, 0.66, at < 0 ? 1.75 : 1.2, 0.5);
    for (const at of [0.75, 2.2]) frame('left', at, 2.28, 1.2, 2.1);
  }
  if (P.wallKind === 'posts') for (const at of [-2.96, -0.62, 1.68, 2.96]) { c.box(0.09, H - 0.1, 0.06, P.trim, [at, H / 2 - 0.05, -2.97], { r: 0.008 }); if (at !== -0.62) c.box(0.06, H - 0.1, 0.09, P.trim, [-2.97, H / 2 - 0.05, at === 1.68 ? 1.4 : at], { r: 0.008 }); }
  return c;
}

function window_({ P }: Kit) {
  const c = new Clay();
  const [y, z, w, h] = [2.22, -1.15, 1.5, 2.1];
  const frame = P.trim;
  if (P.wallKind === 'posts') {
    // Shoji: paper screens on a fine wooden grid
    for (const s of [-1, 0, 1]) {
      const [a, ww] = [z + s * 0.94, 0.92];
      for (const e of [-1, 1]) c.box(0.05, 2.7, 0.05, P.wood, [-2.94, 1.5, a + (e * ww) / 2], { r: 0.006 }).box(0.05, 0.06, ww, P.wood, [-2.94, 1.5 + e * 1.32, a], { r: 0.006 });
      for (let i = 1; i < 7; i++) c.box(0.022, 0.018, ww, P.wood, [-2.945, 0.18 + i * 0.377, a], { r: 0 });
      for (let i = 1; i < 4; i++) c.box(0.022, 2.6, 0.018, P.wood, [-2.945, 1.5, a - ww / 2 + (i * ww) / 4], { r: 0 });
    }
    c.box(0.09, 0.09, 2.95, P.wood2, [-2.93, 2.88, z], { r: 0.008 }).box(0.09, 0.07, 2.95, P.wood2, [-2.93, 0.12, z], { r: 0.008 });
    return c;
  }
  for (const s of [-1, 1]) c.box(0.08, h + 0.16, 0.09, frame, [-2.95, y, z + s * (w / 2 + 0.03)], { r: 0.012 }).box(0.08, 0.09, w + 0.14, frame, [-2.95, y + s * (h / 2 + 0.03), z], { r: 0.012 });
  c.box(0.05, h, 0.09, frame, [-2.955, y, z], { r: 0.01 });
  for (const b of [-0.32, 0.36]) c.box(0.035, 0.03, w, frame, [-2.96, y + b, z], { r: 0 });
  for (const a of [-w / 4, w / 4]) c.box(0.03, h, 0.022, frame, [-2.962, y, z + a], { r: 0 });
  c.box(0.2, 0.05, w + 0.3, frame, [-2.88, y - h / 2 - 0.09, z], { r: 0.012 }).rod([-2.92, y - 0.05, z + 0.03], [-2.9, y - 0.2, z + 0.03], 0.012, P.metal);
  // Linen curtains in straight, close folds
  const rail = y + h / 2 + 0.2;
  c.rod([-2.8, rail, z - w / 2 - 0.62], [-2.8, rail, z + w / 2 + 0.62], 0.02, P.metal, 0.02, 10);
  for (const s of [-1, 1]) {
    c.ball(0.045, P.metal, [-2.8, rail, z + s * (w / 2 + 0.64)]);
    for (let i = 0; i < 9; i++) { const a = z + s * (w / 2 + 0.52 - i * 0.068); const deep = i % 2 ? 0.026 : -0.01; c.tube(0.042, 0.05, rail - 0.05, P.curtain[i % 2]!, [-2.8 + deep, (rail - 0.05) / 2 + 0.02, a], { sides: 9 }); }
  }
  return c;
}

function bed({ P, light }: Kit) {
  const c = new Clay();
  const x = -1.72;
  const low = P.bed === 'platform' ? -0.17 : 0;
  if (low) c.box(2.1, 0.09, 2.96, P.wood, [x, 0.17, -1.45], { r: 0.014 }).box(1.7, 0.13, 2.6, P.wood2, [x, 0.065, -1.45], { r: 0.01 }).box(2.1, 0.5, 0.06, P.wood, [x, 0.62, -2.9], { r: 0.014 });
  else {
    c.box(1.86, 0.2, 2.8, P.bed === 'rattan' ? P.metal2 : P.wood, [x, 0.3, -1.42], { r: 0.02 });
    for (const a of [-0.82, 0.82]) for (const b of [-2.7, -0.12]) c.rod([x + a, 0.22, b], [x + a * 1.02, 0, b], 0.035, P.metal2, 0.022);
  }
  if (P.bed === 'channels') for (let i = 0; i < 9; i++) c.box(0.222, 1.16, 0.16, P.head[i % 2]!, [x - 0.88 + i * 0.22, 0.86, -2.86], { r: 0.07, fine: 3 });
  if (P.bed === 'soft') { c.box(1.96, 1.1, 0.22, P.head[0], [x, 0.86, -2.84], { r: 0.1, fine: 4 }); for (let i = 0; i < 8; i++) for (const y of [0.95, 1.18]) if (i % 2 === (y > 1 ? 0 : 1)) c.ball(0.025, P.head[1], [x - 0.77 + i * 0.22, y, -2.73], { size: [1, 1, 0.5], detail: 1 }); }
  if (P.bed === 'carved') carvedHead(c, P, x);
  if (P.bed === 'rattan') rattanHead(c, P, x);
  c.box(1.8, 0.24, 2.66, P.ivory, [x, 0.52 + low, -1.42], { r: 0.07, fine: 3 });
  // Duvet with a turned edge, pillows, a throw
  c.box(1.96, 0.2, 1.98, P.duvet, [x, 0.65 + low, -1.05], { r: 0.085, fine: 3 }).box(1.97, 0.1, 0.42, P.ivory, [x, 0.745 + low, -1.86], { r: 0.045, fine: 3 });
  for (const s of [-1, 1]) c.box(0.8, 0.2, 0.46, P.ivory, [x + s * 0.43, 0.84 + low, -2.5], { r: 0.095, turn: [-0.75, 0, 0], fine: 3 }).box(0.68, 0.18, 0.4, P.oat, [x + s * 0.4, 0.86 + low, -2.28], { r: 0.085, turn: [-0.68, 0, 0], fine: 3 });
  c.box(0.62, 0.16, 0.28, P.main, [x, 0.86 + low, -2.06], { r: 0.075, turn: [-0.6, 0, 0], fine: 3 });
  if (P.bed === 'soft' || P.bed === 'rattan') c.box(0.44, 0.17, 0.4, P.soft, [x - 0.5, 0.87 + low, -2.04], { r: 0.08, turn: [-0.62, 0.12, 0.08], fine: 3 }).box(0.4, 0.17, 0.38, P.bed === 'soft' ? P.linen : P.olive, [x + 0.52, 0.87 + low, -2.05], { r: 0.08, turn: [-0.62, -0.1, -0.06], fine: 3 });
  c.box(2.0, 0.05, 0.72, P.main, [x, 0.755 + low, -0.52], { r: 0.022 });
  for (const s of [-1, 1]) c.box(0.035, 0.42, 0.72, P.main, [x + s * 1.0, 0.56 + low, -0.52], { r: 0.015 });
  for (let i = 0; i < 12; i++) c.box(0.012, 0.07, 0.02, P.throwEdge, [x + 1.005, 0.32 + low, -0.85 + i * 0.06], { r: 0 });
  for (const b of [-0.72, -0.62]) c.box(2.004, 0.052, 0.012, P.throwEdge, [x, 0.756 + low, b], { r: 0 });
  if (P.bed === 'carved') c.box(1.99, 0.05, 0.5, P.moss, [x, 0.753, -1.2], { r: 0.022 }).box(2.002, 0.052, 0.02, P.throwEdge, [x, 0.754, -1.08], { r: 0 });
  // Bedside table and lamp
  const [nx, nz] = [-0.42, -2.6];
  if (low) {
    c.box(0.44, 0.04, 0.44, P.wood, [nx, 0.36, nz], { r: 0.008 });
    for (const a of [-0.18, 0.18]) for (const b of [-0.18, 0.18]) c.box(0.035, 0.35, 0.035, P.wood2, [nx + a, 0.175, nz + b], { r: 0.004 });
    light.lamp.box(0.22, 0.3, 0.22, P.shade, [nx, 0.55, nz - 0.04], { r: 0 });
    for (const a of [-0.11, 0.11]) for (const b of [-0.11, 0.11]) c.box(0.018, 0.34, 0.018, P.dark, [nx + a, 0.55, nz - 0.04 + b], { r: 0 });
    for (const y of [0.41, 0.55, 0.7]) for (const e of [-0.11, 0.11]) c.box(0.23, 0.012, 0.012, P.dark, [nx, y, nz - 0.04 + e], { r: 0 }).box(0.012, 0.012, 0.23, P.dark, [nx + e, y, nz - 0.04], { r: 0 });
    return c;
  }
  c.tube(0.26, 0.26, 0.035, P.stone, [nx, 0.62, nz], { sides: 30 }).tube(0.265, 0.265, 0.014, P.metal, [nx, 0.6, nz], { sides: 30 }).tube(0.02, 0.02, 0.58, P.metal, [nx, 0.31, nz]).tube(0.16, 0.17, 0.025, P.metal, [nx, 0.015, nz], { sides: 26 });
  c.pot([[0, 0], [0.075, 0], [0.09, 0.05], [0.05, 0.14], [0.018, 0.2], [0.018, 0.3]], P.clay, [nx - 0.06, 0.635, nz - 0.05]);
  light.lamp.pot([[0.1, 0.24], [0.21, 0]], P.shade, [nx - 0.06, 0.88, nz - 0.05], 30);
  c.box(0.2, 0.03, 0.14, P.slate, [nx + 0.08, 0.655, nz + 0.1], { r: 0.006, turn: [0, 0.4, 0] }).box(0.18, 0.026, 0.13, P.ivory, [nx + 0.08, 0.683, nz + 0.1], { r: 0.006, turn: [0, 0.2, 0] });
  return c;
}

function desk({ P }: Kit) {
  const c = new Clay();
  const x = 0.8;
  const low = P.seat === 'low' ? -0.5 : 0; // a floor desk
  const top = 1.073 + low;
  c.box(1.8, 0.045, 0.8, P.wood, [x, 1.05 + low, -2.52], { r: 0.012 }).box(1.66, 0.15, 0.68, P.wood2, [x, 0.955 + low, -2.54], { r: 0.01 });
  for (const a of [-0.42, 0.42]) c.box(0.78, 0.11, 0.012, P.wood, [x + a, 0.955 + low, -2.196], { r: 0.004 }).box(0.16, 0.014, 0.022, P.metal, [x + a, 0.955 + low, -2.18], { r: 0.005 });
  for (const a of [-1, 1]) for (const b of [-2.8, -2.26]) c.rod([x + a * 0.76, 0.9 + low, b], [x + a * 0.82, 0, b + (b < -2.5 ? -0.03 : 0.03)], 0.034, P.wood2, 0.018, 9).tube(0.02, 0.019, 0.08, P.metal, [x + a * 0.817, 0.04, b + (b < -2.5 ? -0.029 : 0.029)]);
  // Planner, pen, cup, lamp, a vase with an olive branch
  const t = 0.1;
  c.box(0.62, 0.014, 0.42, P.main, [x - 0.2, 1.08 + low, -2.4], { r: 0.004, turn: [0, t, 0] }).box(0.29, 0.02, 0.39, P.ivory, [x - 0.35, 1.095 + low, -2.385], { r: 0.006, turn: [0, t, 0] }).box(0.29, 0.02, 0.39, P.linen, [x - 0.05, 1.095 + low, -2.415], { r: 0.006, turn: [0, t, 0] });
  for (let i = 0; i < 7; i++) c.box(0.2, 0.002, 0.007, P.sand, [x - 0.35, 1.107 + low, -2.52 + i * 0.045], { r: 0, turn: [0, t, 0] });
  c.box(0.18, 0.002, 0.12, P.blush, [x - 0.05, 1.107 + low, -2.47], { r: 0, turn: [0, t, 0] }).rod([x + 0.02, 1.115 + low, -2.28], [x + 0.2, 1.115 + low, -2.36], 0.009, P.metal);
  c.pot([[0, 0], [0.05, 0], [0.062, 0.02], [0.062, 0.1], [0.054, 0.1], [0.05, 0.085]], P.ivory, [x + 0.42, top, -2.36]).disc(0.05, '#5b3d2d', [x + 0.42, 1.158 + low, -2.36], [-Q, 0, 0]).ring(0.03, 0.008, P.ivory, [x + 0.49, 1.125 + low, -2.36]).tube(0.1, 0.09, 0.01, P.ivory, [x + 0.42, 1.078 + low, -2.36], { sides: 22 });
  c.tube(0.1, 0.105, 0.025, P.metal, [x - 0.7, 1.085 + low, -2.7], { sides: 24 }).rod([x - 0.7, 1.09 + low, -2.7], [x - 0.7, 1.62 + low, -2.7], 0.012, P.metal).rod([x - 0.7, 1.62 + low, -2.7], [x - 0.42, 1.68 + low, -2.6], 0.01, P.metal);
  c.pot([[0.13, 0], [0.12, 0.05], [0.07, 0.1], [0, 0.115]], P.main, [x - 0.42, 1.6 + low, -2.6]);
  c.pot([[0, 0], [0.07, 0], [0.105, 0.09], [0.07, 0.19], [0.035, 0.25], [0.045, 0.28]], P.vase, [x + 0.66, top, -2.68]);
  branch(c, P, [x + 0.66, 1.33 + low, -2.68], [x + 0.46, 1.95 + low, -2.62], 10, P.olive, P.olive2); branch(c, P, [x + 0.66, 1.33 + low, -2.68], [x + 0.78, 1.8 + low, -2.6], 8, P.olive2, P.olive);
  if (low) {
    // A cushion on the floor
    c.box(0.72, 0.13, 0.72, P.main, [x - 0.16, 0.075, -1.66], { r: 0.06, fine: 3 }).ball(0.022, P.main2, [x - 0.16, 0.14, -1.66], { size: [1, 0.5, 1], detail: 1 });
    return c;
  }
  // Chair, drawn back a little
  const [cx, cz] = [x - 0.16, -1.68];
  c.box(0.56, 0.09, 0.52, P.linen, [cx, 0.64, cz], { r: 0.04, fine: 3 }).box(0.55, 0.04, 0.51, P.wood, [cx, 0.585, cz], { r: 0.015 });
  for (const s of [-1, 1]) c.rod([cx + s * 0.24, 0.58, cz - 0.21], [cx + s * 0.26, 0, cz - 0.24], 0.024, P.wood2, 0.015).rod([cx + s * 0.27, 0, cz + 0.27], [cx + s * 0.25, 1.14, cz + 0.27], 0.017, P.wood2, 0.02);
  c.box(0.56, 0.16, 0.035, P.wood, [cx, 1.09, cz + 0.27], { r: 0.014 }).box(0.5, 0.03, 0.022, P.wood2, [cx, 0.86, cz + 0.27], { r: 0.008 });
  return c;
}

const BOARD: [number, number, number] = [0.8, 2.44, -2.924];
function board({ P }: Kit) {
  const [x, y] = BOARD;
  return new Clay().box(1.74, 1.24, 0.045, P.metal, [x, y, -2.96], { r: 0.008 }).box(1.69, 1.19, 0.05, P.board, [x, y, -2.955], { r: 0.004 });
}
/** Places on the board: across, up, wide, high. A picture of the reader takes the place of the drawn one. */
export const PINS: [number, number, number, number][] = [[-0.5, 0.2, 0.5, 0.56], [0.06, 0.24, 0.36, 0.48], [0.54, 0.16, 0.38, 0.62], [-0.5, -0.36, 0.5, 0.36], [0.08, -0.33, 0.42, 0.34], [0.56, -0.41, 0.3, 0.22]];
export const pinAt = (i: number): Vec => [BOARD[0] + PINS[i]![0], BOARD[1] + PINS[i]![1], BOARD[2] + 0.009];
/** White card and a pin, under a drawn picture or a photo. */
export function pinned(style: RoomStyle, i: number, own: boolean) {
  const P = LOOKS[style];
  const c = new Clay();
  const [x, y, f] = BOARD;
  const z = f + 0.009;
  const [dx, dy, w, h] = PINS[i]!;
  const card = (color: string, border = 0.03) => { if (border) c.box(w + border * 2, h + border * 2, 0.008, P.ivory, [x + dx, y + dy, f], { r: 0 }); c.box(w, h, 0.008, color, [x + dx, y + dy, f + 0.003], { r: 0 }); c.ball(0.014, P.metal, [x + dx, y + dy + h / 2 + border - 0.015, f + 0.016]); };
  // A coast, an archway, a still life, swatches, a card with lines, hills
  if (own) card(P.linen, 0.025);
  else if (i === 0) { card('#cfd6d3'); c.box(0.5, 0.2, 0.004, '#8b9b9c', [x - 0.5, y + 0.02, z], { r: 0 }).disc(0.055, '#ecd9b6', [x - 0.38, y + 0.33, z + 0.001], [0, 0, 0]).disc(0.17, '#6f7b72', [x - 0.6, y + 0.1, z + 0.002], [0, 0, 0], 20, Math.PI); }
  else if (i === 1) { card('#d9b9a6'); c.box(0.17, 0.2, 0.004, P.ivory, [x + 0.06, y + 0.1, z], { r: 0 }).disc(0.085, P.ivory, [x + 0.06, y + 0.2, z], [0, 0, 0], 20, Math.PI).box(0.1, 0.17, 0.004, P.clay, [x + 0.06, y + 0.085, z + 0.002], { r: 0 }).disc(0.05, P.clay, [x + 0.06, y + 0.17, z + 0.003], [0, 0, 0], 20, Math.PI); }
  else if (i === 2) {
    card(P.main); c.box(0.07, 0.16, 0.004, P.blush, [x + 0.54, y - 0.03, z], { r: 0 }).disc(0.055, P.rose, [x + 0.54, y + 0.27, z + 0.001], [0, 0, 0]).disc(0.045, P.ivory, [x + 0.46, y + 0.2, z + 0.001], [0, 0, 0]).disc(0.04, P.soft, [x + 0.61, y + 0.18, z + 0.001], [0, 0, 0]);
    for (const [a, b] of [[0, 0.27], [-0.08, 0.2], [0.07, 0.18]] as const) c.box(0.007, 0.16, 0.003, P.olive, [x + 0.54 + a / 2, y + (b + 0.05) / 2, z], { r: 0, turn: [0, 0, -a * 2.4] });
  } else if (i === 3) ([P.blush, P.soft, P.main, P.olive, P.sand] as const).forEach((col, k) => c.box(0.1, 0.17, 0.008, col, [x - 0.7 + k * 0.105, y - 0.4, f], { r: 0 }));
  else if (i === 4) { c.box(0.42, 0.3, 0.008, P.ivory, [x + 0.08, y - 0.33, f], { r: 0 }).ball(0.014, P.metal, [x + 0.08, y - 0.195, f + 0.012]); for (let k = 0; k < 4; k++) c.box(k === 3 ? 0.16 : 0.28, 0.01, 0.003, k ? P.sand : P.main, [x + (k === 3 ? 0.02 : 0.08), y - 0.25 - k * 0.05, z], { r: 0 }); }
  else { card('#b9bfa8', 0.02); c.disc(0.07, P.moss, [x + 0.52, y - 0.51, z], [0, 0, 0], 18, Math.PI).disc(0.05, P.olive, [x + 0.62, y - 0.51, z + 0.001], [0, 0, 0], 18, Math.PI); }
  return c.fire();
}

function shelf({ P }: Kit) {
  const c = new Clay();
  const [x, z, w, h] = [2.3, -2.72, 1.14, 2.62];
  c.box(w, h - 0.18, 0.02, P.wood2, [x, h / 2 + 0.09, -2.93], { r: 0 });
  for (const s of [-1, 1]) c.box(0.04, h - 0.14, 0.46, P.wood, [x + (s * w) / 2, h / 2 + 0.07, z], { r: 0.008 });
  for (const y of [0.18, 0.78, 1.38, 1.98, h]) c.box(w + (y === h ? 0.06 : 0), 0.04, 0.47, P.wood, [x, y, z], { r: 0.008 });
  for (const a of [-0.5, 0.5]) for (const b of [-0.18, 0.18]) c.rod([x + a, 0.16, z + b], [x + a, 0, z + b], 0.02, P.metal, 0.016);
  const { spines } = P;
  let n = 0;
  const row = (y: number, from: number, to: number) => { let a = x + from; while (a < x + to - 0.03) { const t = 0.042 + ((n * 7) % 5) * 0.009; const tall = 0.33 + ((n * 5) % 7) * 0.02; const col = spines[(n * 4) % 11]!; const deep = 0.27 + (n % 3) * 0.015; c.box(t, tall, deep, col, [a + t / 2, y + tall / 2, z + 0.06], { r: 0.005, fine: 1 }); if (n % 3) c.box(t * 0.7, 0.012, 0.004, n % 2 ? P.metal : P.sand, [a + t / 2, y + tall * 0.8, z + 0.062 + deep / 2], { r: 0 }); a += t + 0.004; n++; } };
  row(0.2, -0.53, 0.53); row(2.0, -0.53, 0.02);
  const stack = (sx: number, y: number, list: string[]) => list.forEach((col, i) => c.box(0.34 - i * 0.03, 0.045, 0.25, col, [sx, y + 0.024 + i * 0.047, z + 0.05], { r: 0.006, turn: [0, i * 0.08, 0] }));
  stack(x + 0.31, 0.8, [P.main, P.oat, P.slate, P.ivory]); stack(x - 0.32, 1.4, [P.ivory, P.soft]);
  c.pot([[0, 0], [0.05, 0], [0.085, 0.07], [0.05, 0.15], [0.03, 0.19], [0.038, 0.21]], P.clay, [x + 0.31, 0.99, z + 0.05]);
  c.pot([[0, 0], [0.09, 0], [0.13, 0.06], [0.12, 0.065], [0.08, 0.02]], P.ivory, [x - 0.32, 1.496, z + 0.05]);
  c.ring(0.1, 0.022, P.metal, [x + 0.28, 2.13, z + 0.05], [0, 0.35, 0]).box(0.1, 0.025, 0.08, P.stone, [x + 0.28, 2.012, z + 0.05], { r: 0.005 });
  // On top: dried grasses, a blossom branch, a trailing plant or a globe, and a box
  const spot: Vec = [x - 0.24, h + 0.02, z + 0.02];
  if (P.bed === 'channels') {
    c.pot([[0, 0], [0.09, 0], [0.13, 0.12], [0.1, 0.24], [0.045, 0.31], [0.055, 0.34]], P.vase2, spot);
    for (let i = 0; i < 7; i++) { const a = i * 0.9; const tip: Vec = [x - 0.24 + Math.cos(a) * 0.2, h + 0.72 + (i % 3) * 0.07, z + 0.04 + Math.sin(a) * 0.13]; c.rod([x - 0.24, h + 0.33, z + 0.02], tip, 0.006, P.sand, 0.004, 5).ball(0.085, P.grass[i % 2]!, tip, { size: [0.34, 1.35, 0.34], turn: [Math.sin(a) * 0.3, 0, -Math.cos(a) * 0.4] }); }
  } else if (P.bed === 'platform') {
    c.pot([[0, 0], [0.08, 0], [0.13, 0.1], [0.05, 0.2], [0.05, 0.25]], P.vase2, spot);
    blossoms(c, P, [x - 0.24, h + 0.24, z + 0.02], [x - 0.62, h + 0.8, z + 0.1], 7); blossoms(c, P, [x - 0.24, h + 0.24, z + 0.02], [x - 0.02, h + 0.72, z + 0.06], 5);
  } else if (P.bed !== 'carved') {
    c.pot([[0, 0], [0.1, 0], [0.15, 0.2], [0.13, 0.2]], P.vase2, spot).disc(0.13, P.soil, [x - 0.24, h + 0.21, z + 0.02], [-Q, 0, 0]);
    leafy(c, P, [x - 0.24, h + 0.2, z + 0.02], 11, 0.26, 0.2, 0.55); trailing(c, P, [x - 0.36, h + 0.16, z + 0.27], 4, 0.95, [0.34, 0, 0]);
  }
  c.box(0.36, 0.16, 0.26, P.linen, [x + 0.28, h + 0.1, z + 0.02], { r: 0.01 }).box(0.375, 0.045, 0.275, P.linen, [x + 0.28, h + 0.19, z + 0.02], { r: 0.01 }).box(0.09, 0.03, 0.006, P.metal, [x + 0.28, h + 0.1, z + 0.153], { r: 0 });
  return c;
}

function armchair({ P }: Kit) {
  const c = new Clay();
  const [skin, under, seat] = P.chair;
  if (P.seat === 'wing') {
    // Worn leather with wings and rolled arms
    c.box(1.0, 0.3, 0.86, under, [0, 0.36, 0], { r: 0.06, fine: 3 }).box(0.72, 0.18, 0.76, seat, [0, 0.56, 0.07], { r: 0.075, fine: 3 });
    c.box(0.86, 1.06, 0.2, skin, [0, 1.02, -0.36], { r: 0.09, turn: [-0.12, 0, 0], fine: 3 });
    for (const s of [-1, 1]) c.box(0.15, 0.62, 0.4, skin, [s * 0.44, 1.18, -0.22], { r: 0.07, turn: [-0.12, s * -0.18, 0], fine: 3 }).box(0.17, 0.34, 0.8, skin, [s * 0.44, 0.62, 0.02], { r: 0.06, fine: 3 }).tube(0.105, 0.105, 0.82, skin, [s * 0.45, 0.8, 0.02], { turn: [Q, 0, 0], sides: 18 }).disc(0.07, under, [s * 0.45, 0.8, 0.435], [0, 0, 0]);
    for (let i = 0; i < 9; i++) { const [a, b] = [((i % 3) - 1) * 0.22 + (Math.floor(i / 3) % 2) * 0.0, 0.86 + Math.floor(i / 3) * 0.22]; c.ball(0.02, P.metal, [a, b, -0.235 - (b - 0.86) * 0.12], { detail: 1 }); }
    for (const a of [-1, 1]) for (const b of [-1, 1]) c.rod([a * 0.38, 0.24, b * 0.32], [a * 0.4, 0, b * 0.35], 0.032, P.wood2, 0.022);
    c.box(0.36, 0.3, 0.12, P.main, [0.05, 0.8, -0.15], { r: 0.055, turn: [-0.28, 0, 0.08], fine: 3 });
  } else if (P.seat === 'rattan') {
    // Woven all round, with a thick cushion
    const at = (a: number, r: number, y: number): Vec => [Math.sin(a) * r, y, -Math.cos(a) * r];
    const top = (a: number) => 0.86 + Math.cos(a) * 0.32;
    let last: Vec | null = null;
    for (let i = 0; i <= 32; i++) { const a = -2.2 + (i / 32) * 4.4; const t = at(a, 0.56, top(a)); c.rod(at(a, 0.46, 0.34), t, 0.014, i % 2 ? skin : under, 0.014, 5); if (last) c.rod(last, t, 0.034, skin, 0.034, 7); last = t; }
    c.ring(0.47, 0.03, under, [0, 0.34, 0], [Q, 0, 0]).ring(0.4, 0.022, under, [0, 0.1, 0], [Q, 0, 0]);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; c.rod(at(a, 0.46, 0.34), at(a + 0.22, 0.42, 0), 0.016, i % 2 ? skin : under, 0.016, 5); }
    c.tube(0.46, 0.46, 0.13, seat, [0, 0.45, 0], { sides: 30 }).ball(0.44, seat, [0, 0.51, 0], { size: [1, 0.16, 1], detail: 3 });
    c.box(0.44, 0.4, 0.14, P.main, [0, 0.8, -0.28], { r: 0.065, turn: [-0.25, 0, 0], fine: 3 });
  } else if (P.seat === 'low') {
    // A low frame with loose cushions
    for (const s of [-1, 1]) { c.box(0.05, 0.05, 0.92, under, [s * 0.5, 0.52, 0], { r: 0.012 }); for (const b of [-0.4, 0.4]) c.box(0.05, 0.52, 0.05, under, [s * 0.5, 0.26, b], { r: 0.01 }); }
    c.box(1.0, 0.05, 0.9, under, [0, 0.2, 0], { r: 0.012 }).box(1.0, 0.05, 0.05, under, [0, 0.86, -0.46], { r: 0.012 });
    for (let i = 0; i < 9; i++) c.box(0.025, 0.66, 0.025, under, [-0.44 + i * 0.11, 0.53, -0.45], { r: 0 });
    c.box(0.92, 0.17, 0.84, skin, [0, 0.31, 0.02], { r: 0.07, fine: 3 }).box(0.88, 0.46, 0.17, seat, [0, 0.62, -0.33], { r: 0.075, turn: [-0.16, 0, 0], fine: 3 }).box(0.38, 0.3, 0.12, P.main, [0.16, 0.56, -0.17], { r: 0.055, turn: [-0.3, 0, -0.08], fine: 3 });
    return c;
  } else {
    // A tub chair
    c.slab(curve(0.56, 0.4, 0.78), 0.5, skin, { at: [0, 0.46, 0], turn: [-Q, 0, 0] }, { soft: 0.035, segments: 26 });
    c.tube(0.5, 0.48, 0.16, under, [0, 0.34, 0.02], { sides: 32 }).ball(0.44, seat, [0, 0.47, 0.05], { size: [1, 0.24, 1], detail: 3 });
    for (const a of [-1, 1]) for (const b of [-1, 1]) c.rod([a * 0.3, 0.27, b * 0.3], [a * 0.36, 0, b * 0.36], 0.024, P.metal, 0.014);
    c.box(0.42, 0.3, 0.13, P.bed === 'soft' ? P.main : P.oat, [0.02, 0.7, -0.26], { r: 0.06, turn: [-0.28, 0, 0.06], fine: 3 });
    const wrap = P.bed === 'soft' ? P.soft : P.ivory;
    c.box(0.21, 0.02, 0.5, wrap, [0.5, 1.026, 0.1], { r: 0.008, turn: [0, 0.12, 0] }).box(0.02, 0.36, 0.48, wrap, [0.6, 0.85, 0.11], { r: 0.008, turn: [0, 0.12, 0] });
    for (let i = 0; i < 9; i++) c.box(0.008, 0.06, 0.012, P.oat, [0.603, 0.645, -0.1 + i * 0.053], { r: 0 });
  }
  return c;
}

/** The jar on its marble table. The glass itself is a separate piece. */
const GOLD = ['#cfa45c', '#c2954c', '#d9b16c'];
function jar({ P }: Kit) {
  const c = new Clay();
  c.tube(0.42, 0.42, 0.035, P.stone, [0, 0.69, 0], { sides: 36 }).tube(0.425, 0.425, 0.014, P.metal, [0, 0.67, 0], { sides: 36 }).tube(0.022, 0.022, 0.66, P.metal, [0, 0.34, 0]).tube(0.25, 0.26, 0.025, P.metal2, [0, 0.013, 0], { sides: 32 });
  for (const [a, b, y] of [[0.3, 0.16, 0], [0.31, 0.15, 0.015], [0.29, 0.165, 0.03]] as const) c.tube(0.055, 0.055, 0.014, GOLD[0]!, [a, 0.716 + y, b], { sides: 16 });
  return c;
}
/** The lid is a piece of its own: it opens when money goes in. */
function lid({ P }: Kit) {
  return new Clay().tube(0.17, 0.17, 0.045, P.metal, [0, 1.335, 0], { sides: 30 }).tube(0.15, 0.17, 0.02, P.metal2, [0, 1.366, 0], { sides: 30 }).ball(0.03, P.metal, [0, 1.395, 0]);
}
/** The coins lie in the order in which they fell, so a part of the list is a lower level. */
export const COINS = 168;
const coin = (c: Clay, at: Vec, turn: Vec, i: number) => c.tube(0.055, 0.055, 0.014, GOLD[i % 3]!, at, { turn, sides: 14 });
export const coins = () => { const c = new Clay(); for (let i = 0; i < COINS; i++) { const a = i * 2.4; const r = 0.03 + ((i * 7) % 6) * 0.036; coin(c, [Math.cos(a) * r, 0.728 + Math.floor(i / 12) * 0.03, Math.sin(a) * r], [Math.sin(i) * 0.22, 0, Math.cos(i * 2) * 0.22], i); } return c.fire(); };
export const oneCoin = () => coin(new Clay(), [0, 0, 0], [0.5, 0, 0.3], 2).fire();


function planter({ P }: Kit) {
  const c = new Clay();
  const [x, z] = [-2.62, 1.15];
  // A fluted, plain or woven trough on thin legs
  const [under, over] = P.trough;
  c.box(0.42, 0.36, 1.5, under, [x, 0.6, z], { r: 0.02 }).box(0.46, 0.03, 1.54, P.metal, [x, 0.785, z], { r: 0.008 }).box(0.38, 0.012, 1.46, P.soil, [x, 0.798, z], { r: 0 });
  if (P.bed === 'rattan') for (let row = 0; row < 7; row++) for (let i = 0; i < 20; i++) c.box(0.03, 0.044, 0.07, (row + i) % 2 ? over : under, [x + 0.208 + ((row + i) % 2) * 0.01, 0.45 + row * 0.05, z - 0.712 + i * 0.075], { r: 0.012, fine: 1 });
  else if (P.wallKind === 'panels') for (let i = 0; i < 28; i++) c.tube(0.024, 0.024, 0.34, over, [x + 0.212, 0.6, z - 0.72 + i * 0.0533], { sides: 8 });
  else for (const y of [0.49, 0.6, 0.71]) c.box(0.02, 0.1, 1.49, over, [x + 0.212, y, z], { r: 0.006 });
  for (const b of [-0.66, 0.66]) { for (const a of [-0.16, 0.16]) c.rod([x + a, 0.43, z + b], [x + a, 0, z + b], 0.014, P.metal); c.rod([x - 0.16, 0.12, z + b], [x + 0.16, 0.12, z + b], 0.009, P.metal); }
  const tones = P.flowers;
  if (P.bed === 'platform') {
    // Ikebana: a few bare branches in blossom, low grass and stones
    for (const [b, tx, ty, tz, n] of [[-0.5, 0.16, 0.95, -0.42, 9], [-0.46, -0.06, 0.66, 0.2, 6], [0.1, 0.14, 1.08, 0.18, 10], [0.14, 0.02, 0.7, -0.24, 6], [0.56, 0.16, 0.78, 0.16, 7]] as const) blossoms(c, P, [x, 0.8, z + b], [x + tx, 0.8 + ty, z + b + tz], n, 0.04);
    for (let i = 0; i < 22; i++) { const [a, b] = [x + ((i * 5) % 7 - 3) * 0.045, z - 0.66 + i * 0.063]; c.leaf([a, 0.9, b], [((i % 3) - 1) * 0.35, i, ((i % 4) - 1.5) * 0.2], 0.24, i % 2 ? P.olive : P.olive2, 0.16); }
    for (const [a, b, r] of [[0.06, -0.2, 0.07], [0.09, -0.08, 0.05], [-0.04, 0.36, 0.08]] as const) c.ball(r, P.slate, [x + a, 0.83, z + b], { size: [1, 0.65, 1.2] });
    return c;
  }
  for (let i = 0; i < 13; i++) {
    const [a, b] = tones[(i * 5) % 6]!;
    const from: Vec = [x + ((i % 3) - 1) * 0.1, 0.8, z - 0.64 + i * 0.106];
    const tip: Vec = [from[0] + 0.03 + ((i * 3) % 5) * 0.012, 1.18 + ((i * 7) % 5) * 0.085, from[2] + ((i % 4) - 1.5) * 0.05];
    c.rod(from, tip, 0.011, P.olive2, 0.009, 6);
    if (i % 2) { c.ball(0.072, a, [tip[0], tip[1] + 0.05, tip[2]], { size: [0.8, 1.25, 0.8] }); for (let k = 0; k < 3; k++) { const t = k * 2.1; c.ball(0.05, b, [tip[0] + Math.cos(t) * 0.032, tip[1] + 0.045, tip[2] + Math.sin(t) * 0.032], { size: [0.75, 1.5, 0.75] }); } }
    else { c.ball(0.1, a, [tip[0], tip[1] + 0.03, tip[2]], { size: [1, 0.72, 1] }).ring(0.062, 0.018, b, [tip[0], tip[1] + 0.085, tip[2]], [Q, 0, 0]).ring(0.03, 0.014, a, [tip[0], tip[1] + 0.1, tip[2]], [Q, 0, 0]).ball(0.018, b, [tip[0], tip[1] + 0.1, tip[2]], { detail: 1 }); }
    for (const s of [-1, 1]) c.leaf([from[0] + s * 0.05, 0.95 + (i % 3) * 0.05, from[2] + s * 0.03], [0.1, i, s * 0.45], 0.34, i % 2 ? P.olive : P.olive2, 0.26);
  }
  if (P.bed === 'rattan') for (const b of [-0.6, 0.05, 0.62]) { for (let k = 0; k < 3; k++) { const tip: Vec = [x - 0.02 + k * 0.05, 1.75 + k * 0.06, z + b + (k - 1) * 0.14]; c.rod([x - 0.05, 0.8, z + b], tip, 0.007, P.sand, 0.004, 5).ball(0.085, P.grass[k % 2]!, tip, { size: [0.36, 1.5, 0.36], turn: [(k - 1) * 0.3, 0, 0] }); } }
  return c;
}

function rug({ P }: Kit) {
  const c = new Clay();
  const [rx, rz, rw, rd] = [0.35, 0.62, 3.0, 2.05];
  const [field, line, extra, edge] = P.rugs;
  const flat = (w: number, d: number, color: string, x: number, z: number, y = 0.032, turn = 0) => c.box(w, 0.002, d, color, [rx + x, y, rz + z], { r: 0, turn: [0, turn, 0] });
  if (P.rug === 'fluffy') {
    // Thick round wool: rings of soft tufts
    c.tube(1.2, 1.24, 0.05, extra, [rx, 0.026, rz], { sides: 44 });
    for (let ring = 0; ring < 9; ring++) { const n = Math.max(1, ring * 7); for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + ring * 0.4; const q = ring * 0.146; c.ball(0.115, (i * 3 + ring) % 4 ? field : line, [rx + Math.cos(a) * q, 0.045, rz + Math.sin(a) * q], { size: [1, 0.42, 1], detail: 1 }); } }
    return c;
  }
  c.box(rw, 0.03, rd, field, [rx, 0.016, rz], { r: 0.01 });
  for (let i = 0; i < 34; i++) for (const s of [-1, 1]) c.box(0.09, 0.008, 0.014, edge, [rx + s * (rw / 2 + 0.04), 0.008, rz - rd / 2 + 0.05 + i * 0.059], { r: 0 });
  if (P.rug === 'plain') { for (const s of [-1, 1]) for (const [d, w] of [[0.16, 0.05], [0.25, 0.012]] as const) flat(w, rd, d < 0.2 ? line : extra, s * (rw / 2 - d), 0); return c; }
  const frame = (inset: number, w: number, color: string) => { for (const s of [-1, 1]) { flat(rw - inset * 2 + w, w, color, 0, s * (rd / 2 - inset)); flat(w, rd - inset * 2 + w, color, s * (rw / 2 - inset), 0); } };
  if (P.rug === 'lattice') {
    frame(0.1, 0.018, line);
    const long = rd - 0.36;
    for (let i = -3; i <= 3; i++) for (const s of [-1, 1]) flat(Math.hypot(long * 0.42, long), 0.012, extra, i * 0.36, 0, 0.0325, s * Math.atan2(1, 0.42));
    return c;
  }
  // Persian: borders, corner pieces, a medallion and a scatter of small flowers
  frame(0.07, 0.03, line); frame(0.19, 0.15, extra); frame(0.31, 0.03, line);
  const gem = (x: number, z: number, r: number, color: string, y: number, stretch = 1) => c.add(new CircleGeometry(r, 4), color, { at: [rx + x, y, rz + z], turn: [-Q, 0, 0], size: [stretch, 1, 1] });
  for (let i = 0; i < 17; i++) for (const s of [-1, 1]) gem(-1.28 + i * 0.16, s * (rd / 2 - 0.19), 0.042, i % 2 ? line : edge, 0.0345);
  for (let i = 0; i < 9; i++) for (const s of [-1, 1]) gem(s * (rw / 2 - 0.19), -0.64 + i * 0.16, 0.042, i % 2 ? line : edge, 0.0345);
  gem(0, 0, 0.62, line, 0.034, 1.45); gem(0, 0, 0.55, extra, 0.0345, 1.45); gem(0, 0, 0.36, edge, 0.035, 1.45); gem(0, 0, 0.3, field, 0.0355, 1.45); gem(0, 0, 0.12, line, 0.036, 1.45);
  for (const a of [-1, 1]) for (const b of [-1, 1]) { c.add(new CircleGeometry(0.42, 3), extra, { at: [rx + a * 0.98, 0.034, rz + b * 0.5], turn: [-Q, 0, Math.atan2(-b, a)] }); for (const [x, z] of [[0.62, 0.52], [0.36, 0.58], [0.92, 0.2]] as const) { gem(a * x, b * z, 0.055, line, 0.035); gem(a * x, b * z, 0.028, edge, 0.0355); } }
  return c;
}

function rest({ P, light }: Kit) {
  const c = new Clay();
  // Mat, half rolled, with a block and a strap
  c.box(1.6, 0.018, 0.6, P.mat[0], [-0.35, 0.01, 2.52], { r: 0.004 }).tube(0.075, 0.075, 0.6, P.mat[1], [0.48, 0.076, 2.52], { turn: [Q, 0, 0], sides: 22 }).tube(0.045, 0.045, 0.604, P.mat[0], [0.48, 0.076, 2.52], { turn: [Q, 0, 0], sides: 18 }).tube(0.02, 0.02, 0.608, P.mat[1], [0.48, 0.076, 2.52], { turn: [Q, 0, 0] });
  c.box(0.3, 0.12, 0.18, P.sand, [-0.98, 0.08, 2.4], { r: 0.015, turn: [0, 0.25, 0] });
  // Tall mirror: arched, or square with a wooden frame
  const [m1, m2] = [new Color('#cfd3cf'), new Color('#eee6da')];
  const sheen = (_x: number, y: number, z: number, col: Color) => { col.copy(m1).lerp(m2, Math.min(1, Math.max(0, (y + (z - 2) * 0.9) / 2.6))); };
  if (P.wallKind === 'posts') { c.box(0.05, 2.15, 0.92, P.wood, [-2.84, 1.09, 2.42], { r: 0.012 }); light.mirror.sheet(0.82, 2.04, sheen, [-2.812, 1.09, 2.42], [0, Q, 0]); }
  else {
    c.slab(arch(0.98, 2.3), 0.045, P.metal, { at: [-2.86, 0.01, 2.42], turn: [0, Q, 0] }, { segments: 30 });
    light.mirror.slab(arch(0.92, 2.24), 0.004, sheen, { at: [-2.813, 0.04, 2.42], turn: [0, Q, 0] }, { segments: 30 });
    if (P.bed === 'carved') { c.slab(arch(1.08, 2.38), 0.03, P.metal2, { at: [-2.87, 0.01, 2.42], turn: [0, Q, 0] }, { segments: 30 }).ball(0.1, P.metal, [-2.83, 2.42, 2.42], { size: [0.4, 0.8, 1.2] }); for (const e of [-1, 1]) c.ball(0.07, P.metal, [-2.83, 2.36, 2.42 + e * 0.15], { size: [0.4, 0.7, 1.4] }); }
  }
  // Two prints: line drawings of stems on ivory paper
  if (P.wallKind !== 'posts') for (const [dz, dy, w, h, col] of [[0.52, 2.32, 0.5, 0.72, P.main], [1.02, 2.32, 0.5, 0.72, P.olive2]] as const) {
    c.box(0.03, h, w, P.bed === 'carved' ? P.metal : P.wood2, [-2.965, dy, dz], { r: 0.006 }).box(0.01, h - 0.05, w - 0.05, P.ivory, [-2.95, dy, dz], { r: 0 });
    const f = -2.943;
    c.box(0.003, 0.36, 0.009, col, [f, dy - 0.06, dz], { r: 0 });
    for (let i = 0; i < 4; i++) for (const s of [-1, 1]) c.ball(0.055, col, [f, dy - 0.12 + i * 0.075, dz + s * 0.052], { size: [0.04, 0.38, 1], turn: [-s * 0.7, 0, 0], detail: 1 });
    c.disc(0.05, col === P.main ? P.rose : P.sand, [f + 0.002, dy + 0.18, dz], [0, Q, 0]);
  }
  // Olive tree or a leafy plant in a pot
  const [px, pz] = [1.42, 2.6];
  c.pot([[0, 0], [0.15, 0], [0.2, 0.12], [0.19, 0.27], [0.165, 0.3], [0.15, 0.27]], P.pot, [px, 0, pz]).disc(0.155, P.soil, [px, 0.27, pz], [-Q, 0, 0]);
  if (P.bed === 'soft' || P.bed === 'rattan') leafy(c, P, [px, 0.27, pz], P.bed === 'rattan' ? 17 : 12, P.bed === 'rattan' ? 1.0 : 0.72, 0.44, 0.5);
  else {
    c.rod([px, 0.26, pz], [px + 0.03, 0.72, pz], 0.022, P.dark, 0.015);
    for (let i = 0; i < 8; i++) { const a = i * 0.79; branch(c, P, [px + 0.03, 0.6 + (i % 3) * 0.05, pz], [px + 0.03 + Math.cos(a) * 0.3, 0.98 + (i % 3) * 0.13, pz + Math.sin(a) * 0.3], 9, i % 2 ? P.olive : P.floorKind === 'herringbone' && P.bed === 'channels' ? '#8b9376' : P.olive2, P.moss, 0.12); }
  }
  // Magazines by the chair
  ([P.slate, P.ivory, P.soft] as const).forEach((col, i) => c.box(0.4, 0.025, 0.3, col, [1.36, 0.045 + i * 0.026, -0.12], { r: 0.004, turn: [0, 0.3 + i * 0.16, 0] }));
  return c;
}

const PIECES = { shell, window: window_, bed, desk, board, shelf, armchair, jar, lid, planter, rug, rest, over: () => new Clay() };
export type Piece = keyof typeof PIECES;

const make = (style: RoomStyle) => {
  const kit: Kit = { P: LOOKS[style], light: { mirror: new Clay(), lamp: new Clay() } };
  const over = { solid: new Clay(), lamp: new Clay() };
  const fire = (c: Clay) => (c.empty ? new BufferGeometry() : c.fire());
  const solid = Object.fromEntries(Object.entries(PIECES).map(([k, build]) => { const c = build(kit); if (k === 'rest') finish(style, c, kit.light.lamp, kit.P, over); return [k, fire(k === 'over' ? over.solid : c)]; })) as Record<Piece, BufferGeometry>;
  return { solid, light: { mirror: kit.light.mirror.fire(), lamp: kit.light.lamp.fire(), over: fire(over.lamp) } };
};
const made: Partial<Record<RoomStyle, ReturnType<typeof make>>> = {};
/** Built once per style and kept, so coming back to Today is instant. */
export const furniture = (style: RoomStyle) => (made[style] ??= make(style));
