import type { HABIT_COLORS, CARD_PATTERNS, CARD_PICTURES } from './model';

/**
 * The drawings of a printed card: its painted frame and the small pictures in its places.
 * A card is a thing on paper, so its colours are its own and stay the same in every theme.
 */
export type CardColor = (typeof HABIT_COLORS)[number];
export type CardPattern = (typeof CARD_PATTERNS)[number];
export type CardPicture = (typeof CARD_PICTURES)[number];

export const PAPER = '#fffaf4';
export const DARK = '#3a2926';
export const FAINT = '#6f5a55';
interface Tone { /** Main paint. */ a: string; /** Second paint. */ b: string; /** Letters: at least 4.5:1 on the card's paper. */ ink: string; /** The wavy line. */ line: string; /** Behind the pattern. */ pale: string }
export const TONES: Record<CardColor, Tone> = {
  rose: { a: '#df3f6e', b: '#f7adc0', ink: '#b3275a', line: '#e3a13a', pale: '#fde3e8' },
  coral: { a: '#e85d31', b: '#f6ad3f', ink: '#b43f1b', line: '#f0a0a9', pale: '#fde6d5' },
  amber: { a: '#efb23c', b: '#b9a0e3', ink: '#855604', line: '#b296e0', pale: '#fdf0cf' },
  green: { a: '#7a9441', b: '#f5b3bf', ink: '#54691f', line: '#ee9db0', pale: '#e9efd3' },
  teal: { a: '#79a5de', b: '#c6daf3', ink: '#2c5f9f', line: '#eab850', pale: '#e4eefa' },
  plum: { a: '#ae8ada', b: '#c5d8f3', ink: '#7042ab', line: '#89addf', pale: '#eee5f9' },
};
/** For drawings with more than one flower. */
const PETALS = ['#ef8fa6', '#f3b24a', '#8fb4e4', '#e9694a', '#b79ae0'];

const n = (x: number) => String(Math.round(x * 10) / 10);
/** The same hand every time: a wobble that does not change between two drawings. */
function hand(seed: number) {
  let s = seed;
  return (much: number) => { s = (s * 16807) % 2147483647; return (s / 2147483647 - 0.5) * 2 * much; };
}
type Point = [number, number];
const poly = (points: Point[], fill: string) => `<path d="M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}z" fill="${fill}"/>`;

/** Five round petals. */
export function bloom(x: number, y: number, r: number, petal: string, heart = '#f2b23e', turn = 0) {
  let out = '';
  for (let i = 0; i < 5; i++) { const t = turn + (i * Math.PI * 2) / 5 - Math.PI / 2; out += `<circle cx="${n(x + Math.cos(t) * r * 0.58)}" cy="${n(y + Math.sin(t) * r * 0.58)}" r="${n(r * 0.42)}" fill="${petal}"/>`; }
  return `${out}<circle cx="${n(x)}" cy="${n(y)}" r="${n(r * 0.3)}" fill="${heart}"/>`;
}

const stripes = (w: number, h: number, m: number, t: Tone) => {
  const wobble = hand(7);
  const corners: Point[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const deep = m * 1.7;
  const inner: Point[] = [[deep, deep], [w - deep, deep], [w - deep, h - deep], [deep, h - deep]];
  const at = ([x, y]: Point, [u, v]: Point, k: number): Point => [x + (u - x) * k, y + (v - y) * k];
  let out = `<rect width="${n(w)}" height="${n(h)}" fill="${t.b}"/>`;
  for (let s = 0; s < 4; s++) {
    const next = (s + 1) % 4;
    const count = Math.max(4, Math.round((s % 2 ? h : w) / 21 / 2) * 2);
    for (let i = 0; i < count; i += 2) {
      const [from, to] = [i / count, (i + 1) / count];
      const soft = (p: Point): Point => [p[0] + wobble(1.1), p[1] + wobble(1.1)];
      out += poly([at(corners[s]!, corners[next]!, from), at(corners[s]!, corners[next]!, to), soft(at(inner[s]!, inner[next]!, to)), soft(at(inner[s]!, inner[next]!, from))], t.a);
    }
  }
  return out;
};
const gingham = (w: number, h: number, m: number, t: Tone) => {
  const step = m * 0.86;
  const wobble = hand(11);
  let out = `<rect width="${n(w)}" height="${n(h)}" fill="${PAPER}"/><g fill="${t.a}" fill-opacity="0.42">`;
  const [nx, ny] = [Math.max(1, Math.round(w / step / 2)) * 2 + 1, Math.max(1, Math.round(h / step / 2)) * 2 + 1];
  for (let i = 0; i < nx; i += 2) out += `<rect x="${n((i * w) / nx + wobble(0.4))}" width="${n(w / nx)}" height="${n(h)}"/>`;
  for (let i = 0; i < ny; i += 2) out += `<rect y="${n((i * h) / ny + wobble(0.4))}" width="${n(w)}" height="${n(h / ny)}"/>`;
  return `${out}</g>`;
};
const grid = (w: number, h: number, m: number, t: Tone) => {
  const wobble = hand(23);
  const step = m * 0.72;
  let out = `<rect width="${n(w)}" height="${n(h)}" fill="${t.pale}"/><g fill="none" stroke="${t.a}" stroke-width="2.6" stroke-linecap="round">`;
  const [nx, ny] = [Math.round(w / step), Math.round(h / step)];
  for (let i = 0; i < nx; i++) { const x = ((i + 0.5) * w) / nx; out += `<path d="M${n(x + wobble(1))} -2Q${n(x + wobble(2.4))} ${n(h / 2)} ${n(x + wobble(1))} ${n(h + 2)}"/>`; }
  for (let i = 0; i < ny; i++) { const y = ((i + 0.5) * h) / ny; out += `<path d="M-2 ${n(y + wobble(1))}Q${n(w / 2)} ${n(y + wobble(2.4))} ${n(w + 2)} ${n(y + wobble(1))}"/>`; }
  return `${out}</g>`;
};
const meadow = (w: number, h: number, m: number, t: Tone) => {
  const wobble = hand(31);
  let out = `<rect width="${n(w)}" height="${n(h)}" fill="${t.pale}"/>`;
  const round = 2 * (w + h) - 4 * m;
  const count = Math.round(round / (m * 0.98));
  for (let i = 0; i < count; i++) {
    let d = (i * round) / count;
    const [across, down] = [w - m, h - m];
    let p: Point;
    if (d < across) p = [m / 2 + d, m / 2]; else if ((d -= across) < down) p = [w - m / 2, m / 2 + d]; else if ((d -= down) < across) p = [w - m / 2 - d, h - m / 2]; else p = [m / 2, h - m / 2 - (d - across)];
    const [x, y] = [p[0] + wobble(m * 0.12), p[1] + wobble(m * 0.2)];
    const turn = wobble(3);
    if (i % 3 === 2) out += `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(turn * 60)})" fill="#8aa45a"><path d="M0 0C-${n(m * 0.42)} -${n(m * 0.06)} -${n(m * 0.4)} -${n(m * 0.34)} -${n(m * 0.38)} -${n(m * 0.36)}C-${n(m * 0.1)} -${n(m * 0.4)} 0 -${n(m * 0.2)} 0 0zM0 0C${n(m * 0.36)} 0 ${n(m * 0.38)} ${n(m * 0.26)} ${n(m * 0.36)} ${n(m * 0.3)}C${n(m * 0.1)} ${n(m * 0.34)} 0 ${n(m * 0.2)} 0 0z"/></g>`;
    else out += bloom(x, y, m * (i % 3 ? 0.34 : 0.42), i % 3 ? t.a : PETALS[i % PETALS.length]!, i % 3 ? PAPER : '#fbe3a4', turn);
  }
  return out;
};

/** The paper in the middle: a line that waves, or for stripes an edge as if left free by a brush. */
function window(w: number, h: number, m: number, t: Tone, wavy: boolean) {
  const [x0, y0, x1, y1] = [m, m, w - m, h - m];
  const r = Math.min(m * 0.95, 20);
  if (!wavy) {
    const wobble = hand(43);
    const points: Point[] = [];
    const side = (a: Point, b: Point) => { const c = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5)); for (let i = 0; i <= c; i++) points.push([a[0] + ((b[0] - a[0]) * i) / c + wobble(0.9), a[1] + ((b[1] - a[1]) * i) / c + wobble(0.9)]); };
    const turn = (x: number, y: number, from: number) => { for (let i = 1; i < 6; i++) { const g = from + (i * Math.PI) / 12; points.push([x + Math.cos(g) * r, y + Math.sin(g) * r]); } };
    side([x0 + r, y0], [x1 - r, y0]); turn(x1 - r, y0 + r, -Math.PI / 2);
    side([x1, y0 + r], [x1, y1 - r]); turn(x1 - r, y1 - r, 0);
    side([x1 - r, y1], [x0 + r, y1]); turn(x0 + r, y1 - r, Math.PI / 2);
    side([x0, y1 - r], [x0, y0 + r]); turn(x0 + r, y0 + r, Math.PI);
    return poly(points, PAPER);
  }
  const q = 9;
  const wave = (from: Point, to: Point, out: Point) => {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1]);
    const c = Math.max(1, Math.round(length / 13 / 2) * 2 - 1);
    let d = '';
    for (let i = 0; i < c; i++) {
      const end = (i + 1) / c; const mid = (i + 0.5) / c; const a = i % 2 ? 5.4 : -5.4;
      d += `Q${n(from[0] + (to[0] - from[0]) * mid + out[0] * a)} ${n(from[1] + (to[1] - from[1]) * mid + out[1] * a)} ${n(from[0] + (to[0] - from[0]) * end)} ${n(from[1] + (to[1] - from[1]) * end)}`;
    }
    return d;
  };
  const k = 4;
  const d = `M${n(x0 + q)} ${n(y0)}${wave([x0 + q, y0], [x1 - q, y0], [0, -1])}C${n(x1 - q + 5)} ${n(y0 - k)} ${n(x1 + k)} ${n(y0 + q - 5)} ${n(x1)} ${n(y0 + q)}${wave([x1, y0 + q], [x1, y1 - q], [1, 0])}C${n(x1 + k)} ${n(y1 - q + 5)} ${n(x1 - q + 5)} ${n(y1 + k)} ${n(x1 - q)} ${n(y1)}${wave([x1 - q, y1], [x0 + q, y1], [0, 1])}C${n(x0 + q - 5)} ${n(y1 + k)} ${n(x0 - k)} ${n(y1 - q + 5)} ${n(x0)} ${n(y1 - q)}${wave([x0, y1 - q], [x0, y0 + q], [-1, 0])}C${n(x0 - k)} ${n(y0 + q - 5)} ${n(x0 + q - 5)} ${n(y0 - k)} ${n(x0 + q)} ${n(y0)}z`;
  return `<path d="${d}" fill="${PAPER}" stroke="${t.line}" stroke-width="3" stroke-linejoin="round"/>`;
}

const PAINT = { stripes, gingham, grid, meadow };
/** Everything behind the words of a card, as the inside of an svg of this size. `m` is the width of the frame. */
export const frame = (w: number, h: number, m: number, pattern: CardPattern, color: CardColor) =>
  PAINT[pattern](w, h, m, TONES[color]) + window(w, h, m + (pattern === 'stripes' ? 0 : 1), TONES[color], pattern !== 'stripes');

const line = (d: string, width = 2) => `<path d="${d}" fill="none" stroke="${DARK}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d: string, c: string) => `<path d="${d}" fill="${c}"/>`;
/** One picture on a field of 48 by 48. */
export function picture(name: CardPicture, color: CardColor): string {
  const { a, b, pale } = TONES[color];
  switch (name) {
    case 'flower': { let out = ''; for (let i = 0; i < 8; i++) out += `<ellipse cx="24" cy="11.5" rx="5" ry="9" fill="${a}" transform="rotate(${i * 45 + 8} 24 24)"/>`; return `${out}<circle cx="24" cy="24" r="6.5" fill="${color === 'amber' ? b : '#f2b23e'}"/>`; }
    case 'heart': return fill('M24.5 43C10 33 3.5 25 4 16 4.5 6 18 2.5 24 13 29.5 3 43.5 5 44 16.5 44.3 25 38 33 24.5 43z', a) + fill('M11 14.500C12 11 15 10 17 11 14 12 12.5 14.5 12 18 10.8 17.5 10.6 16 11 14.500z', b);
    case 'star': return fill('M24.5 3.500C27 8 29 13 30.5 17.5 35 17.5 40 18 45 19 41.5 23 38 26.5 34.5 29.5 36 34.5 37 39 37.5 44.5 33 42 28.5 39 24.5 36 20 39.5 16 42 11 44 12 39 13.5 34 15 29.5 11 26.5 7 23 3.5 18.5 8.5 17.8 13.5 17.5 18 17.5 20 12.5 22 8 24.5 3.500z', a);
    case 'cup': return line('M34 20C43 17 44.5 32 33 32', 4) + `<path d="M34 20C43 17 44.5 32 33 32" fill="none" stroke="${b}" stroke-width="2"/>` + fill('M7 15H36L34.5 34C34 40 30 42 21.5 42 13 42 9 40 8.5 34z', b) + `<ellipse cx="21.5" cy="15.5" rx="14.5" ry="5" fill="${PAPER}"/><ellipse cx="21.5" cy="16" rx="12" ry="3.5" fill="#8a5237"/>` + fill('M8 25.500C16 29.5 27 29.5 35 25.500L34.7 31C26 34.5 17 34.5 8.4 31z', a) + line('M7 15.500C7.5 9 35.5 9 36 15.5 35.5 22 7.5 22 7 15.500zM7 15.500L8.5 34C9 40 13 42 21.5 42 30 42 34 40 34.5 34L36 15.5', 1.6);
    case 'book': return fill('M3 13C10 9 18 9.5 24 13.5 30 9.5 38 9 45 13V39C38 36 30 36 24 40 18 36 10 36 3 39z', a) + fill('M6 10C12 7 19 8 24 12 29 8 36 7 42 10V34.500C36 32 29 32.5 24 36.5 19 32.5 12 32 6 34.500z', pale) + line('M6 10C12 7 19 8 24 12 29 8 36 7 42 10V34.500C36 32 29 32.5 24 36.5 19 32.5 12 32 6 34.500zM24 12V36.500M11 16C14 15.2 17 15.8 19.5 17M11 22C14 21.2 17 21.8 19.5 23M28.5 17C31 15.8 34 15.2 37 16M28.5 23C31 21.8 34 21.2 37 22', 1.7);
    case 'leaf': return fill('M39 5C43 20 40 37 23 39 14 40 9 34 10 26 11.5 14 26 12 39 5z', '#93ab48') + line('M39 5C43 20 40 37 23 39 14 40 9 34 10 26 11.5 14 26 12 39 5z', 1.8) + line('M33 13C24 21 16 32 8 44M27 19.5V26.5H34M20.500 27V33.5H28', 1.6);
    case 'shoe': return fill('M4 17C8 19.5 13 19 16 14.500L28 25C32 28 39 27.5 43 31 45 33 45 36 44 37H4z', a) + fill('M4 17C8 19.5 13 19 16 14.500L20 18C16.5 24 10 26 4 25z', b) + fill('M3 35.500H45C45.5 40 43 41.5 40 41.500H8C4.5 41.5 3 40 3 35.500z', PAPER) + line('M4 17C8 19.5 13 19 16 14.500L28 25C32 28 39 27.5 43 31 45 33 45 40 40 41.500H8C4 41.5 3 38 4 17zM3.5 35.500H44.500M20 24.500L24 21.500M24 28L28 25', 1.8);
    case 'glass': return fill('M10 7H38L34.5 41C34.3 43 33 44 31 44H17C15 44 13.7 43 13.5 41z', '#ffffff') + fill('M11.7 21C17 18.5 20 23.5 25 21.5 29 20 33 20 36.5 21.500L34.4 41C34.2 42.5 33 43.3 31 43.300H17C15 43.3 13.8 42.5 13.6 41z', color === 'green' || color === 'coral' || color === 'amber' ? '#8db8ea' : a) + line('M10 7H38L34.5 41C34.3 43 33 44 31 44H17C15 44 13.7 43 13.5 41zM18 28V33M23 34V36', 1.8);
    case 'moon': return fill('M30 5C18 8 13 18 16 28 19 38 30 42 41 36 35 46 21 47.5 12 40 2 31 4 14 15 7 19.5 4.5 25 3.8 30 5z', a) + fill('M34 11L36 16 41 18 36 20 34 25 32 20 27 18 32 16zM40 26L41 28.5 43.5 29.5 41 30.5 40 33 39 30.5 36.5 29.5 39 28.500z', '#f2b23e');
    case 'sun': { let out = ''; for (let i = 0; i < 10; i++) out += `<path d="M24 3.500V10" stroke="${a}" stroke-width="4" stroke-linecap="round" transform="rotate(${i * 36 + 4} 24 24)"/>`; return `${out}<circle cx="24" cy="24" r="11.5" fill="${color === 'amber' ? a : '#f6bd4c'}"/>` + fill('M16.5 22C17.5 18 20.5 16 24 16 21 17.5 19 19.5 18.5 23.5 17.5 23.5 16.6 23 16.5 22z', pale); }
    case 'apple': return fill('M24 15C18 10 7 12 6 24 5.5 34 13 44 19 44 21.5 44 22.5 43 24.5 43 26.5 43 27.5 44 30 44 36 44 43 34 42.5 24 42 12 30 10 24 15z', a) + fill('M25 11C25 5 30 2.5 35 3 35 8.5 31 11.5 25 11z', '#7f9c4c') + line('M24 15C24 11 23 8 21 6', 2.4) + fill('M11 24C11.5 20 14 17.5 17 17.5 14.5 19.5 13.5 22 13.5 26 12 26.5 11 25.5 11 24z', b);
    case 'jar': return fill('M11 14H37C41 18 41 21 41 25V38C41 42 39 44 35 44H13C9 44 7 42 7 38V25C7 21 7 18 11 14z', '#ffffff') + `<circle cx="16" cy="37" r="5" fill="#f2b23e"/><circle cx="26" cy="38" r="5" fill="#e39a2f"/><circle cx="33.5" cy="34" r="5" fill="#f2b23e"/><circle cx="21.5" cy="30.5" r="5" fill="#f6c766"/>` + fill('M10 5H38V13H10z', a) + line('M10 5H38V13H10zM11 13.500C7 18 7 21 7 25V38C7 42 9 44 13 44H35C39 44 41 42 41 38V25C41 21 41 18 37 13.5', 1.8);
  }
}
/** Five petals in one shape. */
export const PETAL_SHAPE = 'M14.4 12.8a9.6 9.6 0 1 0 19.2 0a9.6 9.6 0 1 0 -19.2 0zM26.0 21.2a9.6 9.6 0 1 0 19.2 0a9.6 9.6 0 1 0 -19.2 0zM21.6 34.9a9.6 9.6 0 1 0 19.2 0a9.6 9.6 0 1 0 -19.2 0zM7.2 34.9a9.6 9.6 0 1 0 19.2 0a9.6 9.6 0 1 0 -19.2 0zM2.8 21.2a9.6 9.6 0 1 0 19.2 0a9.6 9.6 0 1 0 -19.2 0zM16.0 25.0a8 8 0 1 0 16 0a8 8 0 1 0 -16 0z';
/** What a heart-shaped punch leaves behind. */
export const HOLE = 'M24 39.500C13.5 32 8.5 26 8.5 19 8.5 9.5 19.5 8 24 16 28.5 8 39.5 9.5 39.5 19 39.5 26 34.5 32 24 39.500z';

export const PICTURE_FOR = { drop: 'glass', walk: 'shoe', book: 'book', sun: 'sun', leaf: 'leaf', wellbeing: 'flower', notes: 'star', moon: 'moon' } as const satisfies Record<string, CardPicture>;
