import { Color } from 'three';
import type { Me } from '@/lib/model';
import { ARM, LEFT, LEG, SHOULDER, Y, blend, cloth, joint, mix, move, on, ringAt, slice, smooth, trunk, type Body, type Ring, type Tint, type Weigh } from './body';
import type { Vec } from './shapes';

const GOLD = '#c9a05a';
const PEARL = '#f6efe6';
/** Arms and legs are bare from here down, the chest from the neck down to here. */
interface Bare { arms: number; legs: number; chest: number }

const shade = (c: string, k: number) => `#${new Color(c).multiplyScalar(k).getHexString()}`;
/** Fabrics: the colour depends on the place, so satin shines, tweed is speckled and a rib has lines. */
const satin = (c: string): Exclude<Tint, string> => { const [light, dark] = [blend(shade(c, 1.4), '#fff1e2', 0.12), shade(c, 0.72)]; return (x, y, z) => { const a = Math.atan2(x, z) + Math.sin(y * 5) * 0.12; const up = 0.62 * Math.max(0, Math.cos(a + 0.62)) ** 16 + 0.34 * Math.max(0, Math.cos(a - 0.35)) ** 30; return blend(blend(c, dark, 0.45 * Math.max(0, Math.cos(a + 0.12)) ** 22), light, Math.min(1, up)); }; };
const tweed = (c: string, fleck: string): Tint => (x, y, z) => { const n = Math.abs(Math.sin(x * 917 + y * 1511 + z * 1231) * 43758.5) % 1; return blend(c, n > 0.62 ? fleck : '#ffffff', n > 0.62 ? 0.17 : n * 0.25); };
const rib = (c: string, sides: number): Tint => (x, _y, z) => (Math.round((Math.atan2(x, z) / (Math.PI * 2)) * sides) % 2 ? shade(c, 0.86) : c);
const long: Weigh = (x, y, z) => (y > 1.4 ? trunk(x, y, z) : cloth(x, y, z));

/** Dresses the body `b`. Every look is built from the same few cuts. */
export function dress(b: Body, me: Me, torso: Ring[], skin: string): Bare {
  const shoulder = SHOULDER[me.shape];
  const top = torso[0]![0] - 0.022;
  /** The body, wider by `by`. `box` keeps the sides straight below the chest, `down` lets it hang lower than the hips. */
  const around = (by: number, { box = 0, down, flare = 0 }: { box?: number; down?: number; flare?: number } = {}): Ring[] => {
    const wide = ringAt(torso, 1.94);
    const list = torso.filter((r) => r[0] >= 1.3).map(([y, a, c, , z]): Ring => { const k = box * smooth(1.95, 1.7, y); const high = smooth(1.99, 2.05, y); const e = by * mix(1, 0.55, high) * (y > 2.1 ? 0.5 : 1) + 0.004; return [y + (0.005 + by * 0.5) * high, Math.max(a, mix(a, wide[1], k)) + e, Math.max(c, mix(c, wide[2], k)) + e, 0, z]; });
    const last = list.at(-1)!;
    if (down) for (let y = last[0] - 0.07; y > down - 0.07; y -= 0.07) { const t = (last[0] - y) / (last[0] - down); list.push([y, last[1] + flare * t, last[2] + flare * t * 1.15, 0, last[4]]); }
    return list;
  };
  /** A neckline that is `depth` low and `wide` at the shoulders. bow 1 is a V, 0.5 a scoop, 0.2 almost square. */
  const cut = (rings: Ring[], depth: number, wide = 0.075, bow = 1, high = top) => (a: number) => {
    const q = Math.abs(a);
    if (q > 1.5) return high;
    let [lo, hi] = [depth, high];
    for (let i = 0; i < 16; i++) { const y = (lo + hi) / 2; if (Math.sin(q) * ringAt(rings, y)[1] > wide * ((y - depth) / (high - depth)) ** bow) lo = y; else hi = y; }
    return mix((lo + hi) / 2, high, smooth(1.1, 1.5, q));
  };
  const chest = (make: Parameters<Body['hard']>[1]) => b.hard('chest', make);
  const both = (make: (s: 1 | -1) => void) => { make(1); make(-1); };

  const sleeve = (tint: Tint, end: number, { w = 0.01, pad = 0.12, bell = 0, cuff, band = 0.045 }: { w?: number; pad?: number; bell?: number; cuff?: Tint; band?: number } = {}) => {
    for (const [k, s] of LEFT) {
      const elbow = joint(`arm${k}`, `fore${k}`, Y.fore, 0.06);
      const x = s * shoulder;
      const line = slice(ARM, 2.056, end).map(([y, a, c]): Ring => { const t = mix(pad, 1, smooth(2.07, 1.84, y)); const e = w * t + bell * smooth(1.7, end, y); return [y + (pad > 0.3 ? 0.012 : -0.004) * smooth(1.95, 2.05, y), a + e, c + e]; });
      const [, rx, rz] = line.at(-1)!;
      b.limb(move([...line, [end + 0.012, rx - 0.008, rz - 0.008]], x), typeof tint === 'string' ? tint : (px, y, z) => tint(px - x, y, z), elbow, 20);
      if (cuff) b.limb([[end + band, rx + 0.001, rz + 0.001, x], [end + band - 0.004, rx + 0.006, rz + 0.006, x], [end, rx + 0.006, rz + 0.006, x], [end - 0.004, rx - 0.004, rz - 0.004, x]], cuff, elbow, 20);
    }
  };
  /** Trousers with a high waist. `leg` gives the radius at a height, `end` is the hem. */
  const trousers = (color: string, end: number, leg: (y: number) => number, { rise = 1.57, crease = false, seam = false, tint }: { rise?: number; crease?: boolean; seam?: boolean; tint?: Tint } = {}) => {
    b.limb([...slice(torso, rise, 1.37, 0.008), ...slice(torso, 1.34, 1.3, 0)], tint ?? color, trunk, 30);
    const n = 30;
    for (const [k, s] of LEFT) {
      const knee = joint(`leg${k}`, `shin${k}`, Y.shin);
      const hip: Weigh = (x, y, z) => { const t = smooth(1.16, 1.32, y); return t > 0 ? [['hips', t], [`leg${k}`, 1 - t]] : knee(x, y, z); };
      const ys = [1.36, 1.33, 1.3, 1.27, 1.24, 1.21, 1.18, 1.15, 1.12, 1.08, 1.02, 0.92, 0.82, 0.75, 0.69, 0.63, 0.56, 0.46, 0.36, 0.27, 0.18, 0.12, 0.07].filter((y) => y > end + 0.02);
      // At the top a leg is one half of the hips, so there is no edge where the two meet the body
      const row = (y: number, less = 0) => Array.from({ length: n }, (_, i): Vec => {
        const a = (i / n) * Math.PI * 2;
        const [, hx, hz, , hc = 0] = ringAt(torso, Math.max(y, 1.25));
        const [, lx, lz, , lc = 0] = ringAt(LEG, y);
        const r = leg(y);
        const t = smooth(1.29, 1.08, y);
        const q = Math.sin(a) * (hx + 0.0075);
        const [x, z] = [s * (0.1 + Math.max(0, r - 0.09) * 0.35) + Math.sin(a) * (Math.max(lx + 0.007, r) - less), lc * (1 - t) + Math.cos(a) * (Math.max(lz + 0.007, r * 1.06) - less)];
        return [mix(q * s < 0 ? 0 : q, x, t), y, mix(hc + Math.cos(a) * (hz + 0.0075), z, t)];
      });
      const plain: Tint = (x, y, z) => { const q = Math.atan2(x - s * 0.1, z); return crease && y < 1.15 && Math.abs(q) < 0.12 ? shade(color, 1.16) : seam && y < 1.2 && Math.abs(Math.abs(q) - Math.PI / 2) < 0.11 ? shade(color, 0.78) : color; };
      b.grid([...ys, end].flatMap((y) => row(y)).concat(row(end, 0.012).map(([x, y, z]): Vec => [x, y + 0.02, z])), n, tint ?? plain, hip);
    }
  };
  const wide = (r: number) => (y: number) => mix(0.094, r, smooth(1.15, 0.3, y));
  const slim = (by: number) => (y: number) => ringAt(LEG, y)[1] + by;
  const skirt = (tint: Tint, end: number, { flare = 0.05, folds = 9, deep = 0.03, rise = 1.57, by = 0.012 }: { flare?: number; folds?: number; deep?: number; rise?: number; by?: number } = {}) => {
    const rings = [...slice(torso, rise, 1.32, by)];
    const last = rings.at(-1)!;
    for (let y = 1.26; y > end - 0.06; y -= 0.06) { const t = (1.32 - y) / (1.32 - end); rings.push([y, last[1] + flare * t, last[2] + flare * t * 1.2, 0, last[4]]); }
    b.wrap({ rings, neck: rise, hem: end, tint, weigh: long, sides: Math.max(44, folds * 4), rows: 22, thick: 0.008, fold: (a, y) => Math.sin(a * folds + 0.5) * deep * smooth(1.42, end, y) });
  };
  const belt = (y: number, color: string, { by = 0.018, high = 0.036, buckle = GOLD }: { by?: number; high?: number; buckle?: string } = {}) => {
    const r = slice(torso, y + high / 2, y - high / 2, by);
    b.limb([[r[0]![0], r[0]![1] - 0.008, r[0]![2] - 0.008, 0, r[0]![4]], ...r, [r.at(-1)![0], r.at(-1)![1] - 0.008, r.at(-1)![2] - 0.008, 0, r.at(-1)![4]]], color, trunk, 34);
    const f = on(torso, y) + by + 0.006;
    b.hard('spine', (c) => { for (const [dx, dy, w, h] of [[-0.022, 0, 0.007, high + 0.012], [0.022, 0, 0.007, high + 0.012], [0, high / 2 + 0.003, 0.05, 0.007], [0, -high / 2 - 0.003, 0.05, 0.007]] as const) c.box(w, h, 0.01, buckle, [dx, y + dy, f], { r: 0.003 }); });
  };
  const necklace = (drop: number, color = GOLD, r = 0.0032, pearls = false, over = 0) => chest((c) => {
    const n = pearls ? 30 : 26;
    const p = (i: number): Vec => { const a = (i / n) * Math.PI * 2; const y = mix(top - 0.006, drop, (Math.max(0, Math.cos(a)) ** 1.6)); const [, rx, rz, , cz = 0] = ringAt(torso, y); const x = Math.sin(a) * Math.min(rx, 0.074); return [x, y, Math.cos(a) > 0 ? on(torso, y, x) + r + 0.002 + over : cz - rz * 0.98 - r]; };
    for (let i = 0; i < n; i++) if (pearls) c.ball(r, color, p(i), { detail: 1 }); else c.rod(p(i), p(i + 1), r, color, r, 5);
    if (!pearls) c.ball(0.0105, color, [0, drop - 0.008, on(torso, drop - 0.008) + 0.008 + over], { size: [1, 1.2, 0.5], detail: 1 });
  });
  const earrings = (kind: 'hoop' | 'pearl') => me.hair !== 'scarf' && b.hard('head', (c) => both((s) => { if (kind === 'hoop') c.ring(0.021, 0.0038, GOLD, [s * 0.171, 2.325, -0.008], [0, 0.35 * s, 0]); else c.ball(0.0115, PEARL, [s * 0.173, 2.338, -0.004], { detail: 1 }).ball(0.006, GOLD, [s * 0.172, 2.352, -0.004], { detail: 1 }); }));
  const buttons = (rings: Ring[], list: [number, number][], color = GOLD, r = 0.0095, lift = 0.004) => { for (const [x, y] of list) b.hard(y > 1.74 ? 'chest' : y > 1.46 ? 'spine' : 'hips', (c) => c.ball(r, color, [x, y, on(rings, y, x) + lift], { size: [1, 1, 0.5], detail: 1 })); };
  /** A folded collar behind the neck that meets the lapels. */
  const collar = (tint: Tint, { high = 0.05, out = 0.02, gap = 0.75 }: { high?: number; out?: number; gap?: number } = {}) => {
    const n = ringAt(torso, top);
    b.wrap({ rings: [[top + high, n[1] + 0.008, n[2] + 0.01, 0, -0.016], [top + high * 0.5, n[1] + 0.012 + out * 0.6, n[2] + 0.014 + out * 0.6, 0, -0.016], [top - 0.02, n[1] + 0.03 + out, n[2] + 0.02 + out, 0, -0.016]], neck: top + high, hem: top - 0.018, tint, weigh: trunk, gap: () => gap, sides: 26, rows: 5 });
  };
  const lapels = (rings: Ring[], tint: Tint, low: number, w: number, lift = 0.012) => both((s) => {
    const h = top - 0.03 - low;
    b.patch(rings, s, [[top - 0.012, 0.062, 0.088], [top - 0.05, 0.056, 0.056 + w * 0.8], [low + h * 0.68, 0.05, 0.05 + w], [low + h * 0.62, 0.046, 0.05 + w * 0.72], [low + h * 0.6, 0.045, 0.05 + w * 1.1], [low + h * 0.3, 0.022, 0.03 + w * 0.6], [low, -0.002, 0.012]], tint, trunk, lift);
  });

  interface Shoe { heel?: number; tip?: number; shaft?: number; open?: boolean; sole?: string; chunky?: number; block?: boolean; tint?: Tint }
  /** Shoes are drawn from the toe to the heel in slices, so a point and a heel are only numbers. */
  const shoes = (color: string, { heel = 0, tip = 0, shaft = 0, open = false, sole = shade(color, 0.6), chunky = 0.012, block = false }: Shoe = {}) => {
    for (const [k, s] of LEFT) {
      const w: Weigh = () => [[`foot${k}`, 1]];
      const toe = 0.178 + tip * 0.04;
      const base = (z: number) => chunky + heel * smooth(0.1, -0.005, z);
      const half = (z: number) => (z > 0.07 ? mix(0.041, 0.006 + 0.012 * (1 - tip), ((z - 0.07) / (toe - 0.07)) ** mix(3.2, 1.35, tip)) : mix(0.03, 0.041, smooth(-0.07, 0.06, z))) * (z < -0.055 ? 0.72 : 1);
      const roof = (z: number) => mix(0.03, 0.1, smooth(toe, 0.0, z)) + 0.006 + chunky * 0.4;
      const loft = (tint: Tint, grow: number, low: (z: number) => number, high: (z: number) => number) => {
        const zs = [toe, toe - 0.006, toe - 0.018, toe - 0.04, 0.12, 0.09, 0.06, 0.03, 0, -0.03, -0.055, -0.068, -0.072];
        const n = 18;
        const row = (z: number, r: number) => Array.from({ length: n }, (_, i): Vec => { const a = (i / n) * Math.PI * 2; const [q, g] = [Math.sin(a), -Math.cos(a)]; const [lo, hi] = [low(z), Math.max(low(z) + 0.004, high(z))]; return [s * 0.1 + Math.sign(q) * Math.abs(q) ** 0.8 * (half(z) + grow) * r, (lo + hi) / 2 + (Math.sign(g) * Math.abs(g) ** 0.8 * (hi - lo) * r) / 2, z + (z > 0.1 ? grow : 0)]; });
        b.grid([...row(toe, 0.01), ...zs.flatMap((z, i) => row(z, i === 0 ? 0.4 : i === zs.length - 1 ? 0.7 : 1)), ...row(-0.072, 0.01)], n, tint, w);
      };
      loft(sole, 0.004 + chunky * 0.15, (z) => base(z) - chunky, (z) => base(z) + 0.002);
      if (open) loft(skin, -0.005, (z) => base(z), roof);
      loft(color, 0, base, open ? (z) => (z > 0.1 ? mix(roof(z) + 0.003, base(z) + 0.02, smooth(0.125, 0.1, z)) : base(z) + 0.02 + 0.03 * smooth(-0.02, -0.06, z)) : roof);
      b.hard(`foot${k}`, (c) => {
        c.ball(0.034, open || !shaft ? (open ? skin : color) : color, [s * 0.1, 0.1, 0.002], { size: [0.9, 1.05, 1.05] });
        if (heel) { if (block) c.box(0.046, heel + chunky, 0.045, sole, [s * 0.1, (heel + chunky) / 2, -0.045], { r: 0.006 }); else c.rod([s * 0.1, 0, -0.052], [s * 0.1, heel + chunky + 0.006, -0.05], 0.0075, sole, 0.02, 10); }
      });
      if (shaft) b.limb([...move(slice(LEG, shaft, 0.09, 0.011), s * 0.1).map(([y, a, c, x, z], i): Ring => (i ? [y, a, c, x, z] : [y, a + 0.004, c + 0.004, x, z]))], color, joint(`leg${k}`, `shin${k}`, Y.shin), 20);
    }
  };
  const straps = (color: string) => { for (const [k, s] of LEFT) b.hard(`foot${k}`, (c) => c.ring(0.036, 0.0055, color, [s * 0.1, 0.112, 0], [Math.PI / 2, 0, 0]).box(0.086, 0.014, 0.016, color, [s * 0.1, 0.062, 0.115], { r: 0.004, turn: [0.3, 0, 0] })); };

  switch (me.outfit) {
    case 'shirt': {
      // An oversized white shirt, half tucked into wide jeans
      const c = '#f7f3ec';
      const r = around(0.02, { box: 0.55 });
      const bag = r.map(([y, a, d, x, z]): Ring => { const t = smooth(1.62, 1.55, y); return [y, mix(a, ringAt(torso, y)[1] + 0.014, t), mix(d, ringAt(torso, y)[2] + 0.014, t), x, z]; });
      b.wrap({ rings: bag, neck: cut(bag, 1.9, 0.066), hem: 1.52, tint: (x, y, z) => blend(c, '#cfc6ba', 0.5 * smooth(1.72, 1.56, y) * Math.max(0, Math.sin(Math.atan2(x, z) * 11))), weigh: trunk });
      both((s) => b.patch(bag, s, [[top + 0.002, 0.05, 0.068], [top - 0.03, 0.046, 0.108], [top - 0.075, 0.042, 0.1], [top - 0.1, 0.034, 0.05]], '#ffffff', trunk, 0.013));
      collar('#ffffff', { high: 0.034, out: 0.008, gap: 0.8 });
      buttons(bag, [1.86, 1.78, 1.7, 1.62].map((y) => [0, y]), '#d9cfc2', 0.006, 0.002);
      sleeve(c, 1.46, { w: 0.026, cuff: '#ffffff', band: 0.07 });
      trousers('#46607f', 0.045, wide(0.122), { seam: true });
      belt(1.55, '#7a4a2c');
      necklace(1.97); earrings('hoop');
      shoes('#f1e6d6', { heel: 0.045, tip: 1, open: true, chunky: 0.006, sole: '#cbb497' });
      return { arms: 1.56, legs: 0.2, chest: 1.8 };
    }
    case 'suit': {
      // A strong double-breasted blazer with wide trousers in one colour
      const c = '#6a2036';
      const r = around(0.034, { box: 0.62, down: 1.12, flare: 0.012 });
      b.wrap({ rings: around(0.006), neck: cut(torso, 1.95, 0.08, 0.7), hem: 1.6, tint: satin('#f3e8d8'), weigh: trunk });
      b.wrap({ rings: r, neck: cut(r, 1.64, 0.07, 1.1), hem: 1.13, tint: c, weigh: long, rows: 24 });
      lapels(r, shade(c, 0.86), 1.64, 0.062);
      collar(shade(c, 0.86), { high: 0.03, out: 0.026, gap: 0.62 });
      buttons(r, [[0.045, 1.6], [-0.05, 1.6], [0.045, 1.49], [-0.05, 1.49]], GOLD, 0.012);
      both((s) => b.patch(r, s, [[1.36, 0.09, 0.168], [1.32, 0.09, 0.17]], shade(c, 0.86), long, 0.01));
      sleeve(c, 1.27, { w: 0.027, pad: 0.75 });
      trousers(c, 0.04, wide(0.118), { crease: true });
      necklace(2.0); earrings('hoop');
      shoes('#2a1a1e', { heel: 0.05, tip: 1, open: true, chunky: 0.006 });
      return { arms: 1.34, legs: 0.2, chest: 1.9 };
    }
    case 'trench': {
      const c = '#cdb189';
      const dark = shade(c, 0.84);
      const r = around(0.03, { down: 0.6, flare: 0.075 }).map(([y, a, d, x, z]): Ring => { const t = smooth(1.72, 1.6, y) * smooth(1.44, 1.54, y); return [y, a - 0.012 * t, d - 0.012 * t, x, z]; });
      b.wrap({ rings: around(0.006), neck: top, hem: 1.55, tint: '#241f22', weigh: trunk });
      b.limb([[2.2, 0.052, 0.055, 0, -0.008], [2.16, 0.057, 0.06, 0, -0.011], [2.1, 0.078, 0.072, 0, -0.012]], '#241f22', (_x, y) => { const t = smooth(2.1, 2.2, y); return [['neck', t], ['chest', 1 - t]]; });
      b.wrap({ rings: r, neck: cut(r, 1.76, 0.07, 1.1), hem: 0.62, tint: c, weigh: long, gap: (y) => 0.34 * smooth(1.5, 0.7, y), rows: 28, fold: (a, y) => Math.sin(a * 7) * 0.022 * smooth(1.45, 0.7, y) });
      lapels(r, dark, 1.76, 0.085);
      collar(dark, { high: 0.055, out: 0.034, gap: 0.6 });
      buttons(r, [[0.062, 1.72], [-0.062, 1.72], [0.062, 1.42], [-0.062, 1.42], [0.075, 1.28], [-0.075, 1.28]], '#5a3a24', 0.011);
      belt(1.57, dark, { by: 0.034, high: 0.05, buckle: '#5a3a24' });
      b.hard('hips', (k) => k.box(0.034, 0.24, 0.01, dark, [0.055, 1.44, on(r, 1.44, 0.055) + 0.012], { r: 0.004, turn: [-0.12, 0.2, 0.12] }));
      sleeve(c, 1.27, { w: 0.024, pad: 0.45, cuff: dark, band: 0.05 });
      trousers('#241f22', 0.1, slim(0.006));
      earrings('hoop');
      shoes('#2a1e1d', { heel: 0.045, tip: 0.8, shaft: 0.36, chunky: 0.01, block: true });
      return { arms: 1.34, legs: 0.2, chest: 0 };
    }
    case 'tweed': {
      // A short jacket with a dark edge, pearls and a mini skirt
      const [c, edge] = ['#efe3d6', '#2b2126'];
      const cloth_ = tweed(c, '#c08a94');
      const r = around(0.022, { box: 0.75 });
      const gap = (y: number) => 0.13 + 0.12 * smooth(1.7, 1.5, y);
      b.wrap({ rings: around(0.005), neck: cut(torso, 2.03, 0.08, 0.6), hem: 1.5, tint: '#2b2126', weigh: trunk });
      b.wrap({ rings: r, neck: cut(r, 2.02, 0.07, 0.7), hem: 1.5, tint: cloth_, weigh: trunk, gap, sides: 60, rows: 26 });
      const trim = (pts: Vec[], bone: 'chest' | 'spine') => b.hard(bone, (k) => pts.slice(1).forEach((p, i) => k.rod(pts[i]!, p, 0.0068, edge, 0.0068, 6)));
      both((s) => {
        const p = (y: number): Vec => { const x = s * Math.sin(gap(y)) * ringAt(r, y)[1]; return [x, y, on(r, y, x) + 0.002]; };
        trim([2.03, 1.95, 1.87, 1.8, 1.74].map(p), 'chest'); trim([1.75, 1.68, 1.62, 1.56, 1.502].map(p), 'spine');
        for (const y of [1.85, 1.66]) { b.patch(r, s, [[y, 0.062, 0.135], [y - 0.055, 0.062, 0.135]], cloth_, trunk, 0.008); b.patch(r, s, [[y + 0.007, 0.06, 0.137], [y - 0.008, 0.06, 0.137]], edge, trunk, 0.012); }
        buttons(r, [[s * 0.098, 1.822], [s * 0.098, 1.632]], GOLD, 0.0085, 0.014);
      });
      const h = ringAt(r, 1.505);
      b.hard('spine', (k) => { const q = Array.from({ length: 31 }, (_, i): Vec => { const a = gap(1.5) + (i / 30) * (Math.PI * 2 - gap(1.5) * 2); return [Math.sin(a) * h[1], 1.503, (h[4] ?? 0) + Math.cos(a) * h[2]]; }); q.slice(1).forEach((p, i) => k.rod(q[i]!, p, 0.0066, edge, 0.0066, 6)); });
      sleeve(cloth_, 1.36, { w: 0.017, pad: 0.4, cuff: edge, band: 0.014 });
      skirt(cloth_, 0.93, { flare: 0.022, deep: 0, by: 0.014 });
      necklace(1.93, PEARL, 0.0082, true); necklace(2.03, PEARL, 0.0075, true); earrings('pearl');
      shoes('#efe3d6', { heel: 0.045, tip: 0.7, open: true, chunky: 0.006, sole: '#2b2126', block: true });
      b.hard('footL', (k) => k.ball(0.024, edge, [0.1, 0.034, 0.182], { size: [0.9, 0.7, 1.25] })).hard('footR', (k) => k.ball(0.024, edge, [-0.1, 0.034, 0.182], { size: [0.9, 0.7, 1.25] }));
      return { arms: 1.42, legs: 1.05, chest: 1.95 };
    }
    case 'leather': {
      const [c, tee] = ['#2a2427', '#f4efe7'];
      const shine: Tint = (x, y, z) => blend(c, '#8f8288', 0.42 * Math.max(0, Math.cos((Math.atan2(x, z) + 0.6) * 2.1 + Math.sin(y * 21) * 0.5)) ** 7);
      const r = around(0.026, { box: 0.5 });
      const gap = (y: number) => 0.3 + 0.16 * smooth(1.8, 1.55, y);
      b.wrap({ rings: around(0.007), neck: cut(torso, 2.035, 0.075, 0.5), hem: 1.5, tint: tee, weigh: trunk });
      b.wrap({ rings: r, neck: cut(r, 1.98, 0.08, 0.8), hem: 1.51, tint: shine, weigh: trunk, gap, sides: 52 });
      both((s) => {
        const at = (y: number) => Math.sin(gap(y)) * ringAt(r, y)[1];
        b.patch(r, s, [[top - 0.02, 0.07, 0.1], [2.02, at(2.02), at(2.02) + 0.06], [1.93, at(1.93) - 0.004, at(1.93) + 0.085], [1.86, at(1.86) - 0.004, at(1.86) + 0.05], [1.8, at(1.8), at(1.8) + 0.012]], '#3a3236', trunk, 0.014);
        b.hard('spine', (k) => k.rod([s * at(1.73), 1.73, on(r, 1.73, s * at(1.73)) + 0.003], [s * at(1.53), 1.53, on(r, 1.53, s * at(1.53)) + 0.003], 0.0042, '#c9c5c4', 0.0042, 6).rod([s * 0.1, 1.68, on(r, 1.68, 0.1) + 0.004], [s * 0.13, 1.61, on(r, 1.61, 0.13) + 0.004], 0.0036, '#c9c5c4', 0.0036, 6));
      });
      collar('#3a3236', { high: 0.04, out: 0.026, gap: 0.7 });
      sleeve(shine, 1.28, { w: 0.018, pad: 0.5 });
      trousers('#8ea3b6', 0.13, (y) => mix(0.092, 0.07, smooth(1.1, 0.5, y)), { seam: true });
      belt(1.54, '#2a2427', { buckle: '#c9c5c4' });
      necklace(1.98, '#d8d3cf'); earrings('hoop');
      shoes('#2a2427', { heel: 0.035, tip: 0.35, shaft: 0.24, chunky: 0.018, block: true });
      return { arms: 1.34, legs: 0.3, chest: 1.95 };
    }
    case 'knit': {
      // A big soft jumper with a high collar over fluid ivory trousers
      const c = '#c39a6f';
      const r = around(0.046, { box: 0.8, down: 1.26 }).map(([y, a, d, x, z]): Ring => { const t = smooth(1.42, 1.34, y); return [y, a - 0.024 * t, d - 0.024 * t, x, z]; });
      b.wrap({ rings: r, neck: top, hem: (a) => 1.36 - 0.07 * smooth(0.6, 2.4, Math.abs(a)), tint: rib(c, 72), weigh: trunk, sides: 72, rows: 22, fold: (_a, y) => Math.sin(y * 34) * 0.006 });
      b.wrap({ rings: [[2.21, 0.062, 0.066, 0, -0.004], [2.17, 0.077, 0.08, 0, -0.008], [2.13, 0.078, 0.08, 0, -0.012], [2.095, 0.1, 0.094, 0, -0.012], [2.07, 0.128, 0.108, 0, -0.012]], neck: 2.2, hem: 2.075, tint: rib(shade(c, 1.06), 48), weigh: trunk, sides: 48, rows: 8, thick: 0.014 });
      sleeve(rib(c, 20), 1.24, { w: 0.036, bell: 0.008, cuff: rib(shade(c, 0.9), 20), band: 0.07 });
      trousers('#f1e9dc', 0.04, wide(0.12), { crease: true });
      earrings('hoop');
      shoes('#8a5a36', { heel: 0.04, tip: 0.8, shaft: 0.2, chunky: 0.008, block: true });
      return { arms: 1.3, legs: 0.2, chest: 0 };
    }
    case 'skirt': {
      const c = '#282226';
      b.wrap({ rings: around(0.006), neck: top, hem: 1.55, tint: rib(c, 60), weigh: trunk, sides: 60 });
      b.limb([[2.2, 0.052, 0.055, 0, -0.006], [2.16, 0.058, 0.061, 0, -0.011], [2.1, 0.08, 0.073, 0, -0.012]], c, (_x, y) => { const t = smooth(2.1, 2.2, y); return [['neck', t], ['chest', 1 - t]]; });
      sleeve(c, 1.25, { w: 0.005 });
      skirt(satin('#d8bd95'), 0.36, { flare: 0.075, folds: 5, deep: 0.035 });
      belt(1.55, c, { high: 0.03 });
      necklace(1.86, GOLD, 0.004, false, 0.014); earrings('hoop');
      shoes('#3a2420', { heel: 0.05, tip: 0.85, shaft: 0.52, chunky: 0.008, block: true });
      return { arms: 1.3, legs: 0.56, chest: 0 };
    }
    case 'dress': {
      // Cut on the bias, with a soft cowl and a slit
      const c = '#1f4a3f';
      const r = around(0.007);
      b.wrap({ rings: r, neck: (a) => 1.955 - 0.075 * smooth(1.5, 2.6, Math.abs(a)) - 0.03 * smooth(0.5, 0, Math.abs(a)) + 0.02 * Math.exp(-(((Math.abs(a) - 0.72) / 0.2) ** 2)), hem: 1.5, tint: satin(c), weigh: trunk });
      for (let i = 0; i < 3; i++) b.wrap({ rings: r, neck: (a) => 1.94 - i * 0.034 - 0.05 * smooth(0.75, 0, Math.abs(a)), hem: (a) => 1.915 - i * 0.034 - 0.055 * smooth(0.75, 0, Math.abs(a)), tint: satin(shade(c, 1.12)), weigh: trunk, rows: 3, thick: 0.004, fold: (a) => 0.055 * Math.exp(-((a > Math.PI ? a - Math.PI * 2 : a) ** 2) / 0.42) - 0.02 });
      chest((k) => both((s) => k.rod([s * 0.108, 1.965, on(torso, 1.965, 0.108) + 0.006], [s * 0.1, 2.074, 0.026], 0.0038, c, 0.0038, 6).rod([s * 0.1, 2.074, 0.026], [s * 0.085, 1.88, -0.098], 0.0038, c, 0.0038, 6)));
      skirt(satin(c), 0.34, { flare: 0.05, folds: 4, deep: 0.035, by: 0.008, rise: 1.54 });
      necklace(2.02); earrings('hoop');
      shoes('#c9a05a', { heel: 0.05, tip: 0.6, open: true, chunky: 0.006 }); straps(GOLD);
      return { arms: 2.056, legs: 0.6, chest: 1.8 };
    }
    case 'preppy': {
      const [c, grey] = ['#5d2437', '#8b8687'];
      const r = around(0.02, { box: 0.55 });
      b.wrap({ rings: around(0.006), neck: cut(torso, 2.045, 0.07, 0.6), hem: 1.55, tint: '#f7f3ec', weigh: trunk });
      b.wrap({ rings: r, neck: cut(r, 1.84, 0.075, 1), hem: 1.47, tint: rib(c, 60), weigh: trunk, sides: 60 });
      both((s) => b.patch(r, s, [[top + 0.002, 0.03, 0.07], [top - 0.03, 0.02, 0.118], [top - 0.07, 0.03, 0.125], [top - 0.1, 0.06, 0.085]], '#ffffff', trunk, 0.014));
      collar('#ffffff', { high: 0.03, out: 0.012, gap: 0.7 });
      buttons(r, [1.8, 1.72, 1.64, 1.56].map((y) => [0, y]), GOLD, 0.009);
      sleeve(rib(c, 20), 1.27, { w: 0.02, cuff: shade(c, 0.8), band: 0.05 });
      skirt((x, _y, z) => (Math.sin(Math.atan2(x, z) * 16 + 0.5) > 0.2 ? grey : shade(grey, 0.72)), 0.86, { flare: 0.075, folds: 16, deep: 0.045 });
      earrings('pearl');
      shoes('#3a1c22', { tip: 0.15, chunky: 0.026, sole: '#1f1518' });
      for (const [k, s] of LEFT) { b.limb(move(slice(LEG, 0.34, 0.09, 0.007), s * 0.1), rib('#f7f3ec', 20), joint(`leg${k}`, `shin${k}`, Y.shin), 20); b.hard(`foot${k}`, (q) => q.box(0.07, 0.012, 0.03, GOLD, [s * 0.1, 0.092, 0.078], { r: 0.004, turn: [0.42, 0, 0] })); }
      return { arms: 1.34, legs: 0.98, chest: 1.98 };
    }
    case 'linen': {
      // A tailored waistcoat and long shorts
      const c = '#e6d8bf';
      const r = around(0.013);
      const low = (a: number) => 1.46 - 0.075 * Math.exp(-(((Math.abs(a) - 0.42) / 0.2) ** 2));
      b.wrap({ rings: r, neck: cut(r, 1.86, 0.09, 1), hem: low, tint: c, weigh: trunk });
      both((s) => b.patch(r, s, [[1.63, 0.07, 0.125], [1.605, 0.07, 0.125]], shade(c, 0.88), trunk, 0.008));
      buttons(r, [1.83, 1.75, 1.67, 1.59, 1.51].map((y) => [0, y]), '#8a6844', 0.0085);
      trousers(c, 0.8, (y) => mix(0.098, 0.115, smooth(1.2, 0.8, y)), { crease: true });
      necklace(1.96); earrings('hoop');
      for (const s of [1, -1] as const) b.hard(s > 0 ? 'handL' : 'handR', (k) => k.ring(0.029, 0.004, GOLD, [s * shoulder, 1.255, 0], [Math.PI / 2, 0, 0]));
      shoes('#7a4a2c', { tip: 0.1, open: true, chunky: 0.012, sole: '#5a3420' }); straps('#7a4a2c');
      return { arms: 2.056, legs: 0.92, chest: 1.76 };
    }
    case 'active': {
      const c = '#8d6a5c';
      b.wrap({ rings: around(0.007), neck: top + 0.012, hem: 1.545, tint: (x, y, z) => (Math.abs(Math.abs(Math.atan2(x, z)) - 1.15) < 0.09 && y < 2 ? shade(c, 0.8) : c), weigh: trunk });
      b.limb([[2.165, 0.058, 0.061, 0, -0.01], [2.13, 0.06, 0.063, 0, -0.012], [2.09, 0.082, 0.076, 0, -0.012]], c, trunk);
      b.patch(around(0.007), 1, [[2.11, -0.004, 0.004], [1.58, -0.004, 0.004]], '#e8d9cc', trunk, 0.004);
      sleeve(c, 1.22, { w: 0.005 });
      trousers(shade(c, 0.82), 0.045, (y) => (y > 0.62 ? ringAt(LEG, y)[1] + 0.006 : mix(0.056, 0.098, smooth(0.6, 0.1, y))), { rise: 1.56 });
      b.limb(slice(torso, 1.57, 1.5, 0.012), shade(c, 0.72), trunk, 34);
      shoes('#f6f1ea', { chunky: 0.034, sole: '#e6cdbd' });
      return { arms: 1.26, legs: 0.2, chest: 0 };
    }
    case 'pyjamas': {
      const [c, pipe] = ['#ecdcd2', '#6a2036'];
      const r = around(0.03, { box: 0.6, down: 1.2, flare: 0.012 });
      const silk = satin(c);
      b.wrap({ rings: r, neck: cut(r, 1.88, 0.075, 1), hem: 1.22, tint: silk, weigh: long, rows: 24 });
      both((s) => { b.patch(r, s, [[top - 0.004, 0.054, 0.092], [2.04, 0.048, 0.128], [1.99, 0.042, 0.122], [1.95, 0.03, 0.05], [1.9, 0.006, 0.014]], pipe, trunk, 0.01); b.patch(r, s, [[top - 0.008, 0.056, 0.084], [2.042, 0.052, 0.12], [1.997, 0.046, 0.113], [1.957, 0.034, 0.045], [1.915, 0.012, 0.016]], silk, trunk, 0.0145); });
      collar(silk, { high: 0.024, out: 0.024, gap: 0.62 });
      b.patch(r, 1, [[1.85, 0.06, 0.135], [1.765, 0.06, 0.135]], silk, trunk, 0.008); b.patch(r, 1, [[1.862, 0.058, 0.137], [1.848, 0.058, 0.137]], pipe, trunk, 0.011);
      buttons(r, [1.83, 1.71, 1.59, 1.47, 1.35].map((y) => [0, y]), pipe, 0.0085);
      sleeve(silk, 1.3, { w: 0.028, bell: 0.012, cuff: pipe, band: 0.012 });
      trousers(c, 0.05, wide(0.112), { tint: silk });
      shoes('#6a2036', { chunky: 0.014, sole: '#4a1626' });
      for (const [k, s] of LEFT) b.hard(`foot${k}`, (q) => { for (let i = 0; i < 9; i++) q.ball(0.021, i % 2 ? '#f7eee8' : '#eadcd4', [s * 0.1 + Math.sin(i * 0.7 - 2.8) * 0.034, 0.082 + (i % 3) * 0.004, 0.075 + Math.cos(i * 1.9) * 0.014], { detail: 1 }); });
      return { arms: 1.36, legs: 0.2, chest: 1.8 };
    }
    case 'robe': {
      // A silk kimono with wide sleeves, a broad belt and a dip-dyed hem
      const c = '#2c4a52';
      const silk = satin(c);
      const dyed: Tint = (x, y, z) => blend(silk(x, y, z), '#e3b9ad', 0.8 * smooth(1.02, 0.64, y));
      const r = around(0.022, { box: 0.3, down: 0.62, flare: 0.07 });
      b.wrap({ rings: r, neck: cut(r, 1.76, 0.074, 1), hem: 0.62, tint: dyed, weigh: long, rows: 46, sides: 64, fold: (a, y) => Math.sin(a * 5) * 0.018 * smooth(1.4, 0.7, y) });
      both((s) => b.patch(r, s, [[top - 0.004, 0.058, 0.094], [2.0, 0.05, 0.092], [1.88, 0.028, 0.07], [1.77, -0.004, 0.036]], '#ecdcd2', trunk, 0.012));
      collar('#ecdcd2', { high: 0.03, out: 0.012, gap: 0.62 });
      b.limb(slice(r, 1.72, 1.52, 0.012), '#b4566a', trunk, 40);
      b.limb(slice(r, 1.64, 1.6, 0.019), '#ecdcd2', trunk, 40);
      sleeve(silk, 1.3, { w: 0.024, bell: 0.075, pad: 0.35, cuff: '#b4566a', band: 0.014 });
      earrings('pearl');
      shoes('#b4566a', { tip: 0, open: true, chunky: 0.028, sole: '#8a6844' });
      return { arms: 1.42, legs: 0.7, chest: 1.7 };
    }
    case 'denim': {
      // Dungarees over a striped top
      const [c, tee] = ['#54708e', '#f7f1e6'];
      const stripes: Tint = (_x, y) => (Math.round(y * 34) % 2 ? '#8c1d3b' : tee);
      const r = around(0.009);
      b.wrap({ rings: r, neck: cut(torso, 2.05, 0.085, 0.4), hem: 1.5, tint: stripes, weigh: trunk, rows: 50 });
      sleeve(tee, 1.72, { w: 0.014, cuff: '#8c1d3b', band: 0.028 });
      trousers(c, 0.2, (y) => mix(0.1, 0.108, smooth(1.0, 0.3, y)), { seam: true, rise: 1.64 });
      b.limb(slice(torso, 1.67, 1.5, 0.017), c, trunk, 40);
      const bib = around(0.02);
      const flat: Weigh = trunk;
      b.patch(bib, 1, [[1.94, -0.088, 0.088], [1.9, -0.09, 0.09], [1.72, -0.108, 0.108], [1.58, -0.12, 0.12]], c, flat, 0.007);
      b.patch(bib, 1, [[1.86, -0.05, 0.05], [1.79, -0.052, 0.052], [1.76, -0.03, 0.03]], shade(c, 0.86), flat, 0.013);
      chest((k) => both((s) => { const p = (y: number, x: number): Vec => [s * x, y, on(bib, y, x) + 0.006]; k.box(0.034, 0.012, 0.012, c, p(1.945, 0.076), { r: 0.003 }).rod(p(1.935, 0.076), p(2.03, 0.088), 0.014, c, 0.014, 6).rod(p(2.03, 0.088), [s * 0.094, 2.094, 0.004], 0.014, c, 0.014, 6).rod([s * 0.094, 2.094, 0.004], [s * 0.07, 1.86, -0.12], 0.014, c, 0.014, 6).ball(0.012, GOLD, p(1.925, 0.076), { detail: 1, size: [1, 1, 0.7] }); }));
      belt(1.61, shade(c, 0.86), { by: 0.013, high: 0.034, buckle: shade(c, 0.86) });
      for (const [k, s] of LEFT) b.limb(move([[0.27, 0.112, 0.118], [0.265, 0.119, 0.125], [0.2, 0.119, 0.125], [0.196, 0.108, 0.114]], s * 0.1), '#b9cad8', joint(`leg${k}`, `shin${k}`, Y.shin), 26);
      earrings('hoop');
      shoes('#f6f1ea', { chunky: 0.026, sole: '#d9c3a8' });
      return { arms: 1.8, legs: 0.3, chest: 1.95 };
    }
    case 'fur': {
      // A coat like a cloud over a little dark dress
      const c = '#efe2d6';
      const tuft: Tint = (x, y, z) => { const n = Math.sin(Math.atan2(x, z) * 23 + y * 31) * Math.sin(y * 47 + x * 29); return n > 0 ? blend(c, '#ffffff', n * 0.75) : blend(c, '#b99a8a', -n * 0.45); };
      const puff = (a: number, y: number) => 0.05 * Math.sin(a * 17 + y * 38) * Math.sin(y * 45 + a * 5);
      b.wrap({ rings: around(0.006), neck: cut(torso, 1.95, 0.08, 0.5), hem: 1.5, tint: '#2b2126', weigh: trunk });
      skirt(satin('#2b2126'), 0.98, { flare: 0.02, folds: 3, deep: 0.01 });
      const r = around(0.055, { box: 0.7, down: 0.8, flare: 0.05 });
      b.wrap({ rings: r, neck: top + 0.004, hem: 0.82, tint: tuft, weigh: long, gap: (y) => 0.3 + 0.12 * smooth(1.7, 1.0, y), sides: 72, rows: 40, thick: 0.03, fold: puff });
      const n = ringAt(torso, top);
      b.wrap({ rings: [[top + 0.075, n[1] + 0.03, n[2] + 0.034, 0, -0.03], [top + 0.05, n[1] + 0.06, n[2] + 0.05, 0, -0.03], [top - 0.01, n[1] + 0.09, n[2] + 0.075, 0, -0.022], [top - 0.07, n[1] + 0.13, n[2] + 0.09, 0, -0.01], [top - 0.1, n[1] + 0.12, n[2] + 0.075, 0, -0.01]], neck: top + 0.07, hem: top - 0.095, tint: tuft, weigh: trunk, gap: () => 0.5, sides: 56, rows: 9, thick: 0.03, fold: puff });
      sleeve(tuft, 1.27, { w: 0.05, pad: 0.7, bell: 0.012 });
      necklace(1.98, PEARL, 0.0085, true); earrings('pearl');
      shoes('#2b2126', { heel: 0.05, tip: 0.8, shaft: 0.5, chunky: 0.008, block: true });
      return { arms: 1.34, legs: 1.05, chest: 1.9 };
    }
    case 'gown': {
      // Deep red satin to the floor, with a folded neckline
      const c = '#8a1f3c';
      const r = around(0.008);
      const heart = (a: number) => 1.935 + 0.02 * Math.exp(-(((Math.abs(a) - 0.5) / 0.28) ** 2)) - 0.03 * smooth(1.1, 2.4, Math.abs(a));
      b.wrap({ rings: r, neck: heart, hem: 1.5, tint: satin(c), weigh: trunk });
      for (let i = 0; i < 3; i++) b.wrap({ rings: around(0.014 - i * 0.003), neck: (a) => heart(a) + 0.006 - i * 0.026, hem: (a) => heart(a) - 0.028 - i * 0.026, tint: satin(shade(c, 1.14 - i * 0.05)), weigh: trunk, rows: 3, thick: 0.004 });
      skirt(satin(c), 0.05, { flare: 0.2, folds: 7, deep: 0.05, by: 0.01, rise: 1.55 });
      belt(1.55, shade(c, 0.8), { high: 0.028 });
      necklace(2.0, PEARL, 0.0085, true); earrings('pearl');
      shoes('#c9a05a', { heel: 0.05, tip: 0.7, open: true, chunky: 0.006 }); straps(GOLD);
      return { arms: 2.056, legs: 0.6, chest: 1.8 };
    }
    case 'ballet': {
      // A wrap cardigan, a short tulle skirt and leg warmers
      const c = '#e0b3ae';
      const r = around(0.012);
      b.wrap({ rings: around(0.006), neck: cut(torso, 1.9, 0.08, 0.6), hem: 1.55, tint: '#f7ece4', weigh: trunk });
      b.wrap({ rings: r, neck: cut(r, 1.76, 0.08, 1.1), hem: 1.53, tint: rib(c, 60), weigh: trunk, sides: 60 });
      b.limb(slice(torso, 1.62, 1.53, 0.017), shade(c, 0.9), trunk, 40);
      b.hard('spine', (k) => { const p: Vec = [-0.1, 1.575, on(torso, 1.575, 0.1) + 0.024]; for (const [dx, dy] of [[-0.035, 0.018], [0.03, 0.022]] as const) k.ball(0.026, shade(c, 0.94), [p[0] + dx, p[1] + dy, p[2]], { size: [1.25, 0.75, 0.4], turn: [0, -0.4, dx > 0 ? 0.4 : -0.4], detail: 2 }); k.rod(p, [-0.12, 1.42, p[2] + 0.02], 0.008, shade(c, 0.94), 0.01, 6).rod(p, [-0.075, 1.4, p[2] + 0.035], 0.008, shade(c, 0.94), 0.01, 6).ball(0.013, c, p, { detail: 1 }); });
      sleeve(rib(c, 20), 1.25, { w: 0.008, cuff: shade(c, 0.92), band: 0.05 });
      const veil: Tint = (x, y, z) => blend('#fbf1ea', '#e6c6bf', 0.35 + 0.35 * Math.sin(Math.atan2(x, z) * 15) + 0.2 * smooth(1.4, 1.0, y));
      skirt(veil, 1.0, { flare: 0.17, folds: 15, deep: 0.05 });
      skirt(veil, 0.94, { flare: 0.12, folds: 13, deep: 0.05, by: 0.006 });
      earrings('pearl');
      shoes('#e6bdb6', { tip: 0.1, open: true, chunky: 0.008, sole: '#c9a090' }); straps('#e6bdb6');
      for (const [k, s_] of LEFT) b.limb(move(slice(LEG, 0.58, 0.13, 0.02).map(([y, a, d, x, z]): Ring => [y, a + Math.sin(y * 60) * 0.004, d + Math.sin(y * 60) * 0.004, x, z]), s_ * 0.1), rib('#f1e4d8', 22), joint(`leg${k}`, `shin${k}`, Y.shin), 22);
      return { arms: 1.3, legs: 1.05, chest: 1.76 };
    }
    case 'varsity': {
      const [c, cream] = ['#7a2238', '#f3eadb'];
      const r = around(0.034, { box: 0.75 });
      const gap = (y: number) => 0.16 + 0.05 * smooth(1.8, 1.55, y);
      b.wrap({ rings: around(0.008), neck: (a) => Math.min(top - 0.04, cut(torso, 1.99, 0.075, 0.5)(a)), hem: 1.5, tint: '#f7f3ec', weigh: trunk });
      b.wrap({ rings: r, neck: top - 0.004, hem: 1.52, tint: c, weigh: trunk, gap, sides: 56 });
      const band: Tint = (_x, y) => (Math.abs(y - 1.505) < 0.011 ? cream : c);
      b.wrap({ rings: around(0.03, { box: 0.6 }), neck: 1.54, hem: 1.47, tint: band, weigh: trunk, gap, sides: 56, rows: 8, thick: 0.018 });
      collar(c, { high: 0.03, out: 0.002, gap: 0.5 });
      both((s_) => {
        const at = (y: number) => s_ * Math.sin(gap(y)) * ringAt(r, y)[1];
        buttons(r, [1.98, 1.88, 1.78, 1.68, 1.58].map((y) => [at(y) + s_ * 0.016, y]), cream, 0.0095);
      });
      // A felt letter on the chest
      b.patch(r, 1, [[1.93, 0.07, 0.135], [1.83, 0.07, 0.135]], cream, trunk, 0.007); b.patch(r, 1, [[1.915, 0.092, 0.122], [1.896, 0.092, 0.122]], c, trunk, 0.011); b.patch(r, 1, [[1.873, 0.092, 0.122], [1.848, 0.092, 0.122]], c, trunk, 0.011);
      sleeve(cream, 1.27, { w: 0.032, pad: 0.55, cuff: c, band: 0.055 });
      trousers('#6b84a0', 0.05, (y) => mix(0.098, 0.1, smooth(1.0, 0.3, y)), { seam: true });
      necklace(1.98); earrings('hoop');
      shoes('#f6f1ea', { chunky: 0.03, sole: '#e3d6c6' });
      for (const [k, s_] of LEFT) b.hard(`foot${k}`, (q) => q.box(0.088, 0.02, 0.05, c, [s_ * 0.1, 0.075, -0.045], { r: 0.006 }));
      return { arms: 1.33, legs: 0.2, chest: 1.95 };
    }
    case 'cherry': {
      // A fifties cut: puffed sleeves, a small collar, a full skirt
      const c = '#b8283c';
      const r = around(0.01);
      b.wrap({ rings: r, neck: cut(r, 1.98, 0.075, 0.8), hem: 1.52, tint: c, weigh: trunk });
      both((s_) => b.patch(r, s_, [[top + 0.004, 0.03, 0.078], [top - 0.03, 0.022, 0.124], [top - 0.07, 0.012, 0.122], [top - 0.1, 0.012, 0.075], [top - 0.112, 0.014, 0.03]], '#fff8ee', trunk, 0.012));
      collar('#fff8ee', { high: 0.012, out: 0.014, gap: 0.6 });
      buttons(r, [1.92, 1.84, 1.76, 1.68].map((y) => [0, y]), '#fff8ee', 0.0088);
      for (const [k, s_] of LEFT) b.limb(move([[2.06, 0.05, 0.055], [2.045, 0.076, 0.082], [2.0, 0.097, 0.1], [1.94, 0.1, 0.103], [1.89, 0.085, 0.088], [1.865, 0.066, 0.068], [1.85, 0.064, 0.066]], s_ * shoulder), (x, y, z) => blend(c, '#8c1829', 0.35 * Math.max(0, Math.sin(Math.atan2(x - s_ * shoulder, z) * 9)) * smooth(2.04, 1.87, y)), joint(`arm${k}`, `fore${k}`, Y.fore, 0.06), 28);
      skirt((x, y, z) => blend(c, '#8c1829', 0.4 * Math.max(0, Math.sin(Math.atan2(x, z) * 9 + 0.5 + Math.PI)) * smooth(1.45, 1.1, y)), 0.72, { flare: 0.2, folds: 9, deep: 0.055 });
      belt(1.55, '#fff8ee', { high: 0.034 });
      earrings('pearl');
      shoes('#b8283c', { heel: 0.045, tip: 0.3, open: true, chunky: 0.008, block: true }); straps('#b8283c');
      return { arms: 1.86, legs: 0.9, chest: 1.95 };
    }
    case 'meadow': {
      // Cotton in three tiers, each a little fuller than the last
      const c = '#93a88c';
      const cotton = (k: number): Tint => (x, y, z) => blend(k % 2 ? blend(c, '#ffffff', 0.12) : c, '#6b8066', 0.32 * Math.max(0, Math.sin(Math.atan2(x, z) * 13 + k)) + 0.1 * Math.sin(y * 9));
      const r = around(0.011);
      b.wrap({ rings: r, neck: cut(r, 1.9, 0.1, 0.35), hem: 1.52, tint: (x, y, z) => blend(c, '#6b8066', 0.3 * Math.max(0, Math.sin(Math.atan2(x, z) * 26)) * smooth(1.86, 1.8, y)), weigh: trunk, sides: 78, rows: 14 });
      const line = slice(torso, 1.57, 1.32, 0.012); const hip = line.at(-1)!;
      const tier = (from: number, to: number, a: number, e: number, k: number) => { const rings: Ring[] = from > 1.4 ? [...line, [to, hip[1] + e, hip[2] + e * 1.15, 0, hip[4]]] : [[from + 0.02, hip[1] + a - 0.03, hip[2] + a - 0.03, 0, hip[4]], [from - 0.03, hip[1] + a, hip[2] + a, 0, hip[4]], [to, hip[1] + e, hip[2] + e * 1.12, 0, hip[4]]]; b.wrap({ rings, neck: from, hem: to, tint: cotton(k), weigh: long, sides: 60, rows: 9, thick: 0.01, fold: (q, y) => Math.sin(q * 13 + k) * 0.035 * smooth(from, to, y) }); };
      tier(1.56, 1.08, 0, 0.05, 0); tier(1.1, 0.68, 0.055, 0.12, 1); tier(0.7, 0.24, 0.125, 0.2, 2);
      for (const [k, s_] of LEFT) { const x = s_ * shoulder; const w = joint(`arm${k}`, `fore${k}`, Y.fore, 0.06); b.limb(move([[2.055, 0.05, 0.055], [2.04, 0.074, 0.08], [1.96, 0.088, 0.092], [1.8, 0.09, 0.094], [1.62, 0.098, 0.1], [1.5, 0.09, 0.092], [1.46, 0.056, 0.058], [1.42, 0.054, 0.056], [1.405, 0.074, 0.076], [1.4, 0.07, 0.072]], x), (px, _y, z) => blend(c, '#6b8066', 0.3 * Math.max(0, Math.sin(Math.atan2(px - x, z) * 8))), w, 26); }
      necklace(1.96); earrings('hoop');
      shoes('#8a5a36', { heel: 0.03, tip: 0.3, shaft: 0.3, chunky: 0.012, block: true });
      return { arms: 1.44, legs: 0.6, chest: 1.86 };
    }
    case 'jumpsuit': {
      const c = '#262125';
      const r = around(0.01);
      b.wrap({ rings: r, neck: (a) => { const v = cut(r, 1.74, 0.1, 1)(a); return Math.abs(a) > 2.2 ? mix(v, 1.9, smooth(2.2, 2.7, Math.abs(a))) : v; }, hem: 1.52, tint: satin(c), weigh: trunk, rows: 26 });
      trousers(c, 0.035, (y) => mix(0.1, 0.142, smooth(1.2, 0.2, y)), { tint: satin(c), rise: 1.6 });
      belt(1.56, GOLD, { high: 0.04 });
      necklace(1.86, GOLD, 0.0036); necklace(1.98, GOLD, 0.0026); earrings('hoop');
      shoes(GOLD, { heel: 0.05, tip: 0.8, open: true, chunky: 0.006 });
      return { arms: 2.056, legs: 0.2, chest: 1.68 };
    }
    case 'western': {
      // Suede with long fringe, a denim skirt and embroidered boots
      const [c, dark] = ['#b07a4c', '#8d5c36'];
      const suede = tweed(c, '#8d5c36');
      const r = around(0.026, { box: 0.5 });
      const gap = (y: number) => 0.3 + 0.16 * smooth(1.8, 1.55, y);
      b.wrap({ rings: around(0.007), neck: cut(torso, 1.97, 0.085, 0.5), hem: 1.5, tint: '#fbf5ea', weigh: trunk });
      b.wrap({ rings: r, neck: cut(r, 1.98, 0.08, 0.8), hem: 1.5, tint: suede, weigh: trunk, gap, sides: 52 });
      collar(dark, { high: 0.03, out: 0.026, gap: 0.7 });
      both((s_) => {
        // Fringe over the chest and round the back
        chest((k) => { for (let i = 0; i < 9; i++) { const x = s_ * (0.092 + i * 0.0105); const y = 1.885 - i * 0.0035; k.rod([x, y, on(r, y, x) + 0.006], [x + s_ * 0.003, y - 0.115 - (i % 3) * 0.008, on(r, y - 0.1, x) + 0.012], 0.0036, i % 2 ? c : dark, 0.0022, 4); } });
        const q = s_ > 0 ? 'L' : 'R';
        for (let i = 0; i < 12; i++) { const y = 1.93 - i * 0.052; b.hard(y > Y.fore ? `arm${q}` : `fore${q}`, (k) => k.rod([s_ * (shoulder + 0.055), y, -0.012], [s_ * (shoulder + 0.075), y - 0.1, -0.03], 0.0042, i % 2 ? c : dark, 0.0024, 4)); }
      });
      const p = around(0.03, { box: 0.5 });
      both((s_) => b.patch(p, s_, [[1.9, 0.084, 0.178], [1.875, 0.084, 0.182]], dark, trunk, 0.002));
      sleeve(suede, 1.28, { w: 0.02, pad: 0.4 });
      skirt((x, y, z) => { const a = Math.atan2(x, z); return Math.abs(Math.abs(a) - 0.9) < 0.05 || y < 1.0 ? '#8ba1b8' : '#5d7894'; }, 0.96, { flare: 0.03, folds: 4, deep: 0.008 });
      belt(1.55, dark, { high: 0.042 });
      necklace(1.9, '#d8d3cf'); earrings('hoop');
      shoes('#c08a58', { heel: 0.04, tip: 0.9, shaft: 0.5, chunky: 0.01, block: true, sole: '#5a3a24' });
      for (const [k, s_] of LEFT) b.hard(`shin${k}`, (g) => { for (const [dy, w] of [[0.42, 0.02], [0.36, 0.026], [0.3, 0.02]] as const) for (const e of [-1, 1]) g.box(w, 0.008, 0.006, '#f1dfc4', [s_ * 0.1 + e * 0.013, dy, ringAt(LEG, dy)[2] + (ringAt(LEG, dy)[4] ?? 0) + 0.013], { r: 0, turn: [0, 0, e * 0.7] }); });
      return { arms: 1.34, legs: 1.0, chest: 1.93 };
    }
    case 'redcoat': {
      const c = '#a3253a'; const dark = shade(c, 0.8);
      const r = around(0.034, { down: 0.5, flare: 0.1 }).map(([y, a, d, x, z]): Ring => { const t = smooth(1.72, 1.6, y) * smooth(1.44, 1.54, y); return [y, a - 0.014 * t, d - 0.014 * t, x, z]; });
      b.wrap({ rings: around(0.008), neck: top, hem: 1.55, tint: '#f7efe4', weigh: trunk });
      b.limb([[2.215, 0.056, 0.059, 0, -0.006], [2.17, 0.062, 0.065, 0, -0.011], [2.1, 0.08, 0.075, 0, -0.012]], rib('#f7efe4', 30), (_x, y) => { const t = smooth(2.1, 2.2, y); return [['neck', t], ['chest', 1 - t]]; }, 30);
      b.wrap({ rings: r, neck: cut(r, 1.78, 0.075, 1.1), hem: 0.5, tint: (x, y, z) => blend(c, dark, 0.55 * Math.max(0, Math.sin(Math.atan2(x, z) * 8 + Math.PI)) * smooth(1.45, 0.8, y)), weigh: long, gap: (y) => 0.02 + 0.2 * smooth(1.3, 0.5, y), rows: 32, sides: 56, fold: (a, y) => Math.sin(a * 8) * 0.03 * smooth(1.5, 0.7, y) });
      lapels(r, dark, 1.78, 0.09, 0.016);
      collar(dark, { high: 0.05, out: 0.04, gap: 0.6 });
      buttons(r, [[0.052, 1.72], [-0.052, 1.72], [0.06, 1.42], [-0.06, 1.42], [0.068, 1.3], [-0.068, 1.3]], GOLD, 0.0125);
      belt(1.57, dark, { by: 0.034, high: 0.046 });
      sleeve(c, 1.27, { w: 0.028, pad: 0.6, cuff: dark, band: 0.07 });
      trousers('#241f22', 0.1, slim(0.006));
      earrings('pearl');
      shoes('#2a1e1d', { heel: 0.045, tip: 0.6, shaft: 0.54, chunky: 0.012, block: true });
      return { arms: 1.34, legs: 0.2, chest: 0 };
    }
    case 'tuxedo': {
      // Black velvet with satin lapels
      const c = '#2b2530';
      const velvet: Tint = (x, _y, z) => blend(c, '#6a5d74', 0.5 * Math.max(0, Math.cos(Math.atan2(x, z) - 0.7)) ** 6);
      const r = around(0.026, { box: 0.5, down: 1.24, flare: 0.008 });
      b.wrap({ rings: around(0.007), neck: cut(torso, 2.05, 0.062, 0.6), hem: 1.55, tint: '#fbf7f0', weigh: trunk });
      both((s_) => b.patch(around(0.007), s_, [[top + 0.006, 0.012, 0.062], [top - 0.02, 0.008, 0.07], [top - 0.05, 0.03, 0.062]], '#ffffff', trunk, 0.01));
      collar('#ffffff', { high: 0.036, out: 0.0, gap: 0.55 });
      buttons(around(0.007), [1.95, 1.88, 1.81, 1.74].map((y) => [0, y]), '#1c181c', 0.0065, 0.003);
      b.wrap({ rings: r, neck: cut(r, 1.64, 0.085, 1.05), hem: 1.25, tint: velvet, weigh: long, rows: 24 });
      lapels(r, satin('#3a3240'), 1.64, 0.055, 0.013);
      buttons(r, [[0.0, 1.6]], '#1c181c', 0.012);
      b.patch(r, 1, [[1.86, 0.098, 0.142], [1.845, 0.096, 0.142]], '#fbf7f0', trunk, 0.014);
      const y0 = top - 0.03; const f = on(torso, y0) + 0.028;
      chest((k) => both((s_) => void k.ball(0.03, '#8a1f3c', [s_ * 0.03, y0, f], { size: [1.15, 0.72, 0.4], detail: 2 })));
      chest((k) => k.ball(0.0125, '#6e1830', [0, y0, f + 0.006], { detail: 1 }));
      sleeve(velvet, 1.28, { w: 0.02, pad: 0.6 });
      for (const [k, s_] of LEFT) b.limb(move([[1.29, 0.035, 0.038], [1.268, 0.042, 0.045], [1.258, 0.042, 0.045], [1.25, 0.034, 0.036]], s_ * shoulder), '#fbf7f0', joint(`arm${k}`, `fore${k}`, Y.fore, 0.06), 18);
      trousers('#2b2530', 0.07, (y) => mix(0.092, 0.078, smooth(1.1, 0.3, y)), { crease: true });
      earrings('pearl');
      shoes('#1f1a1e', { tip: 0.5, chunky: 0.014, sole: '#141014' });
      return { arms: 1.34, legs: 0.2, chest: 1.98 };
    }
    case 'sequin': {
      const c = '#c99a55';
      const spark: Tint = (x, y, z) => { const n = Math.abs(Math.sin(Math.round(Math.atan2(x, z) * 16) * 127.1 + Math.round(y * 52) * 311.7) * 43758.5) % 1; return n > 0.82 ? '#fff3d2' : blend(c, n > 0.45 ? '#e8c684' : '#8f6630', 0.25 + n * 0.5); };
      const r = around(0.01);
      b.wrap({ rings: r, neck: cut(r, 1.97, 0.11, 0.35), hem: 1.52, tint: spark, weigh: trunk, sides: 64, rows: 28 });
      sleeve(spark, 1.27, { w: 0.008, pad: 0.7 });
      const line = slice(torso, 1.56, 1.32, 0.011); const last = line.at(-1)!;
      b.wrap({ rings: [...line, [0.9, last[1] + 0.006, last[2] + 0.01, 0, last[4]]], neck: 1.56, hem: 0.93, tint: spark, weigh: long, sides: 64, rows: 30, thick: 0.008 });
      earrings('hoop');
      shoes('#2a2024', { heel: 0.05, tip: 0.7, open: true, chunky: 0.006 }); straps('#2a2024');
      return { arms: 1.33, legs: 1.02, chest: 1.93 };
    }
    case 'tulle': {
      // Three clouds of tulle under a satin bodice
      const c = '#d9a3ab';
      const r = around(0.009);
      const heart = (a: number) => 1.945 + 0.022 * Math.exp(-(((Math.abs(a) - 0.5) / 0.28) ** 2)) - 0.04 * smooth(1.1, 2.4, Math.abs(a));
      b.wrap({ rings: r, neck: heart, hem: 1.52, tint: satin(c), weigh: trunk });
      chest((k) => both((s_) => { for (let i = 0; i < 5; i++) { const t = i / 4; const p: Vec = [s_ * mix(0.125, 0.105, t), mix(1.95, 2.078, t), mix(on(torso, 1.95, 0.125) + 0.004, 0.02, t)]; k.ball(0.02 - Math.abs(t - 0.5) * 0.008, i % 2 ? '#f2cdd0' : '#e6b3b9', p, { detail: 1, size: [1, 1, 0.7] }); } k.rod([s_ * 0.105, 2.078, 0.02], [s_ * 0.09, 1.9, -0.1], 0.005, '#e6b3b9', 0.005, 5); }));
      const net = (k: number): Tint => (x, y, z) => { const a = Math.atan2(x, z); return blend(blend('#d9a3ab', '#f8e2e0', smooth(1.4, 0.5, y)), '#c4858f', 0.22 + 0.22 * Math.sin(a * 17 + k)); };
      skirt(net(0), 0.3, { flare: 0.3, folds: 17, deep: 0.05, by: 0.016, rise: 1.56 });
      skirt(net(2), 0.52, { flare: 0.29, folds: 14, deep: 0.06, by: 0.026, rise: 1.555 });
      belt(1.555, '#f2cdd0', { high: 0.04, by: 0.028 });
      necklace(2.01, PEARL, 0.0075, true); earrings('pearl');
      shoes('#e6bdb6', { heel: 0.05, tip: 0.7, open: true, chunky: 0.006 }); straps('#e6bdb6');
      return { arms: 2.056, legs: 0.7, chest: 1.8 };
    }
  }
}
