/** One picked colour becomes every shade the planner needs. Text stays readable whatever was picked. */
type Rgb = [number, number, number];
const rgb = (hex: string): Rgb => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as Rgb;
const hex = (c: Rgb) => `#${c.map((n) => Math.round(n).toString(16).padStart(2, '0')).join('')}`;
export const mix = (a: string, b: string, share: number) => { const [x, y] = [rgb(a), rgb(b)]; return hex(x.map((n, i) => n + (y[i]! - n) * share) as Rgb); };

const light = (h: string) => { const [r, g, b] = rgb(h).map((n) => { const v = n / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }) as Rgb; return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
export const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

/** Moves a colour towards another, step by step, until it is good enough. */
const until = (from: string, to: string, ok: (c: string) => boolean) => { let c = from; for (let i = 1; i <= 25 && !ok(c); i++) c = mix(from, to, i / 25); return c; };

const PALE = '#fff8ee';
export function tint(picked: string, look: { bg: string; paper: string; ink: string }) {
  const dark = light(look.bg) < 0.2;
  const accent = until(picked, dark ? '#ffffff' : '#000000', (c) => contrast(c, look.bg) >= 4.6 && contrast(c, look.paper) >= 4.6);
  const soft = until(mix(look.paper, accent, dark ? 0.26 : 0.2), look.paper, (c) => contrast(c, look.ink) >= 9);
  const banner = until(picked, '#140810', (c) => contrast(c, PALE) >= 12);
  return { accent, soft, onAccent: contrast(accent, '#ffffff') >= 4.5 ? '#ffffff' : '#1c1014', banner, banner2: mix(banner, PALE, 0.13) };
}
export const tintCss = (picked: string, look: { bg: string; paper: string; ink: string }) => { const t = tint(picked, look); return `--accent:${t.accent};--soft:${t.soft};--on-accent:${t.onAccent};--banner:${t.banner};--banner-2:${t.banner2}`; };
