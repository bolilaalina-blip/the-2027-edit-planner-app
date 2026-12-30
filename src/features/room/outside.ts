import { Color, type BufferGeometry } from 'three';
import type { RoomStyle } from '@/lib/model';
import type { Hour, Weather } from '@/lib/weather';
import { LOOKS } from './looks';
import { Clay } from './shapes';

/** What is behind the glass: the hour, the weather and a row of roofs. Behind paper screens only its light and its shadows. */
const Q = Math.PI / 2;
const GREY: Record<Weather, number> = { fair: 0, sun: 0, cloud: 0.1, mist: 0.6, drizzle: 0.65, rain: 0.8 };

function build(style: RoomStyle, hour: Hour, weather: Weather): BufferGeometry {
  const P = LOOKS[style];
  const paper = P.wallKind === 'posts';
  const c = new Clay();
  const mix = (a: string, b: string, k: number) => `#${new Color(a).lerp(new Color(b), k).getHexString()}`;
  const [day1, day2] = weather === 'sun' ? [mix(P.view[0], '#8cc4e0', 0.55), P.view[1]] : P.view;
  let [top, low] = hour === 'day' ? [day1, day2] : hour === 'dusk' ? ['#8d7ba6', '#f3b288'] : ['#18213f', '#43507c'];
  const dull = hour === 'day' ? ['#97a5ad', '#ced0cc'] : hour === 'dusk' ? ['#7d7888', '#c9a79b'] : ['#232a3c', '#424a5f'];
  [top, low] = [mix(top, dull[0]!, GREY[weather]), mix(low, dull[1]!, GREY[weather])];
  if (paper) [top, low] = hour === 'night' ? [mix(top, '#cbbfae', 0.32), mix(low, '#d8c6a8', 0.4)] : [mix(top, '#fbf4e3', hour === 'day' ? 0.72 : 0.5), mix(low, '#f3e6c9', hour === 'day' ? 0.75 : 0.4)];
  const [y, z, w, h] = paper ? [1.5, -1.15, 2.8, 2.62] : [2.22, -1.15, 1.5, 2.1];
  const [bottom, high] = paper ? [0.2, 2.8] : [1.66, 3.27];
  const [a, b, now] = [new Color(low), new Color(top), new Color()];
  const skyAt = (yy: number) => `#${now.copy(a).lerp(b, Math.min(1, Math.max(0, (yy - bottom) / (high - bottom)))).getHexString()}`;
  /** Through paper everything is only a soft shade. */
  const tone = (col: string, yy: number) => (paper ? mix(skyAt(yy), col, 0.45) : col);
  let x = paper ? -2.9548 : -2.9845;
  const deep = () => (x += 0.0002);
  const disc = (r: number, col: string, yy: number, zz: number) => c.disc(r, col, [deep(), yy, zz], [0, Q, 0], 30);
  if (paper) for (const s of [-1, 0, 1]) c.sheet(0.92, h, (_x, yy, _z, col) => col.copy(a).lerp(b, Math.min(1, Math.max(0, yy / 3))), [-2.955, y, z + s * 0.94], [0, Q, 0]);
  else c.sheet(w, h, (_x, yy, _z, col) => col.copy(a).lerp(b, Math.min(1, Math.max(0, (yy - y + 0.55) / 1.5))), [-2.985, y, z], [0, Q, 0]);

  const wet = weather === 'rain' || weather === 'drizzle';
  if (hour === 'night') {
    const [my, mz] = paper ? [2.2, z - 0.94] : [2.92, z - 0.36];
    if (weather !== 'mist' && !wet) for (let i = 0; i < 22; i++) { const [sy, sz] = [2.0 + ((i * 37) % 23) * 0.052, z - 0.68 + ((i * 53) % 29) * 0.047]; if (!paper && Math.hypot(sy - my, sz - mz) > 0.26) disc(i % 5 ? 0.009 : 0.015, '#fdf6e2', sy, sz); }
    disc(0.28, mix(skyAt(my), '#fdf0c9', 0.16), my, mz); disc(0.21, mix(skyAt(my), '#fdf0c9', 0.3), my, mz); disc(0.145, tone('#fff3d2', my), my, mz);
    if (!paper) for (const [dy, dz, r] of [[0.04, 0.03, 0.03], [-0.05, 0.05, 0.022], [-0.02, -0.06, 0.034]] as const) disc(r, '#f0dfb4', my + dy, mz + dz);
  } else if (weather === 'sun' || (hour === 'dusk' && !wet)) {
    const [sy, sz] = hour === 'dusk' ? [paper ? 1.3 : 1.95, z - 0.36] : [paper ? 2.2 : 2.86, z - 0.36];
    disc(0.3, mix(skyAt(sy), '#fff0c0', 0.35), sy, sz); disc(0.22, mix(skyAt(sy), '#fff0c0', 0.65), sy, sz); disc(0.15, tone(hour === 'dusk' ? '#ffd59a' : '#fff3c9', sy), sy, sz);
  }
  const cloud = (cy: number, cz: number, size: number, white: number) => { const col = tone(mix(skyAt(cy), hour === 'night' ? '#8d97b8' : hour === 'dusk' ? '#f6cdb8' : '#ffffff', white), cy); for (const [dz, dy, r] of [[-0.17, 0, 0.075], [-0.07, 0.045, 0.1], [0.05, 0.03, 0.085], [0.15, 0, 0.062]] as const) disc(r * size, col, cy + dy * size, cz - dz * size); c.box(0.0002, 0.075 * size, 0.33 * size, col, [deep(), cy - 0.036 * size, cz], { r: 0 }); };
  if (weather === 'cloud') { cloud(2.78, z + 0.3, 1, 0.8); cloud(2.42, z - 0.32, 0.75, 0.7); }
  if (weather === 'mist') for (let i = 0; i < 5; i++) { const cy = 1.95 + i * 0.27; cloud(cy, z + (i % 2 ? 0.28 : -0.28), 1.05, 0.4); }
  if (wet) {
    const heavy = weather === 'rain';
    if (heavy && hour === 'day') ['#d98a94', '#e6b088', '#ecd79c', '#a9c79c', '#93b4cc'].forEach((col, k) => { const r = 0.78 - k * 0.04; for (let i = 0; i < 44; i++) { const t = (i / 43) * Math.PI; const [ry, rz] = [1.62 + Math.sin(t) * r * 1.15, z - 0.12 + Math.cos(t) * r]; if (Math.abs(rz - z) < 0.72) c.box(0.0002, 0.075, 0.075, tone(mix(skyAt(ry), col, 0.62), ry), [deep(), ry, rz], { r: 0, turn: [t, 0, 0] }); } });
    cloud(2.98, z + 0.36, 1.05, heavy ? 0.5 : 0.65); cloud(3.02, z - 0.34, 1, heavy ? 0.42 : 0.55); if (heavy) cloud(2.82, z + 0.02, 1.15, 0.6);
    const drop = mix(low, hour === 'night' ? '#b9c7e6' : '#ffffff', 0.62);
    for (let i = 0; i < (heavy ? 46 : 20); i++) { const [ry, rz] = [(paper ? 0.4 : 1.85) + ((i * 29) % 17) * (paper ? 0.12 : 0.055), z - 0.68 + ((i * 41) % 31) * 0.045]; c.box(0.0002, heavy ? 0.1 : 0.05, 0.008, tone(drop, ry), [deep(), ry, rz], { r: 0, turn: [0.14, 0, 0] }); }
  }
  if (paper) return c.fire();
  const dim = hour === 'day' ? 0 : hour === 'dusk' ? 0.35 : 0.8;
  const shade = (col: string) => mix(col, hour === 'night' ? '#222b49' : '#6a5670', dim);
  for (const [p, q, ww, col] of [[-0.55, 0.42, 0.42, '#c9c3bb'], [-0.12, 0.3, 0.46, '#bdb8b2'], [0.34, 0.5, 0.36, '#c5beb6'], [0.66, 0.34, 0.24, '#b7b2ad']] as const) {
    const floor = y - h / 2;
    c.box(0.004, q, ww, shade(col), [-2.972, floor + q / 2, z + p], { r: 0 }).box(0.005, 0.1, ww + 0.03, shade('#8f9296'), [-2.971, floor + q + 0.04, z + p], { r: 0 }).box(0.005, 0.1, 0.05, shade('#a58f82'), [-2.971, floor + q + 0.13, z + p + ww * 0.28], { r: 0 });
    if (hour !== 'day') for (let i = 0; i < 3; i++) for (let k = 0; k < 2; k++) if ((i * 5 + k * 3 + Math.round(p * 10)) % 3) c.box(0.002, 0.055, 0.035, '#ffd98f', [-2.969, floor + 0.12 + k * 0.13, z + p + (i - 1) * ww * 0.28], { r: 0 });
  }
  return c.fire();
}
const made = new Map<string, BufferGeometry>();
export const outside = (style: RoomStyle, hour: Hour, weather: Weather) => { const k = `${style} ${hour} ${weather}`; if (!made.has(k)) made.set(k, build(style, hour, weather)); return made.get(k)!; };
