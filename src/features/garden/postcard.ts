import { drawFrame } from './frames';
import { MONTHS } from '@/lib/dates';

const W = 1080;
const H = 1920;

export interface Card { month: number; flower: string; line: string; stats: [number, string][]; footer: string; frame: string }

/** Draws the Stories-sized postcard on a canvas, in the colours of the current theme. */
export async function drawPostcard(plant: SVGSVGElement, { month, flower, line, stats, footer, frame }: Card): Promise<Blob> {
  const css = getComputedStyle(plant);
  const root = getComputedStyle(document.documentElement);
  const v = (n: string) => css.getPropertyValue(n).trim();
  await Promise.all([document.fonts.load('80px "Libre Bodoni Variable"', 'A'), document.fonts.load('500 40px "Outfit Variable"', 'A')]);

  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const c = canvas.getContext('2d')!;
  c.fillStyle = v('--bg');
  c.fillRect(0, 0, W, H);
  c.fillStyle = v('--dot');
  for (let y = 27; y < H; y += 54) for (let x = 27; x < W; x += 54) { c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); }
  drawFrame(c, frame, (n) => root.getPropertyValue(n).trim());

  c.drawImage(await pictureOf(plant, 1056, 1504), 540 - 292, 270, 584, 832);

  c.textAlign = 'center';
  const write = (text: string, y: number, font: string, color: string) => { c.font = font; c.fillStyle = v(color); c.fillText(text, W / 2, y, W - 240); };
  const sans = '"Outfit Variable", system-ui, sans-serif';
  write(`${MONTHS[month - 1]} 2027`, 230, `500 40px ${sans}`, '--text-muted');
  write(flower, 1230, '112px "Libre Bodoni Variable", Georgia, serif', '--ink');
  c.font = `400 44px ${sans}`;
  wrap(c, line, 720).forEach((part, i) => write(part, 1312 + i * 58, `400 44px ${sans}`, '--text-muted'));

  c.strokeStyle = v('--line');
  c.lineWidth = 3;
  c.setLineDash([12, 10]);
  c.beginPath(); c.moveTo(170, 1445); c.lineTo(W - 170, 1445); c.stroke();
  stats.forEach(([n, label], i) => {
    const x = W / 2 + (i - (stats.length - 1) / 2) * 270;
    c.font = '92px "Libre Bodoni Variable", Georgia, serif'; c.fillStyle = v('--accent'); c.fillText(String(n), x, 1568);
    c.font = `500 34px ${sans}`; c.fillStyle = v('--text-muted'); c.fillText(label, x, 1622);
  });
  footer.split('\n').forEach((part, i, all) => write(part, 1722 - (all.length - 1 - i) * 46, `500 34px ${sans}`, '--text-muted'));
  return toFile(canvas);
}

/** An image has no access to the page, so its colours are written in as values. */
async function pictureOf(plant: SVGSVGElement, w: number, h: number) {
  const css = getComputedStyle(plant);
  const copy = plant.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('width', String(w));
  copy.setAttribute('height', String(h));
  const svg = new XMLSerializer().serializeToString(copy).replace(/var\((--[\w-]+)\)/g, (_, n: string) => css.getPropertyValue(n).trim());
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  return img;
}

/** toBlob waits for the browser to be idle and can hang for seconds, so the picture is encoded directly. */
export function toFile(canvas: HTMLCanvasElement) {
  const bytes = atob(canvas.toDataURL('image/png').split(',')[1]!);
  return new Blob([Uint8Array.from(bytes, (x) => x.charCodeAt(0))], { type: 'image/png' });
}

export interface YearCard { over: string; line: string; stats: [string, string][]; footer: string }
/** The whole year on one card: twelve pots on three shelves of an arched window, and what grew beside them. */
export async function drawYear(plants: SVGSVGElement[], { over, line, stats, footer }: YearCard): Promise<Blob> {
  const css = getComputedStyle(plants[0]!);
  const v = (n: string) => css.getPropertyValue(n).trim();
  const serif = '"Libre Bodoni Variable", Georgia, serif';
  const sans = '"Outfit Variable", system-ui, sans-serif';
  await Promise.all([document.fonts.load(`80px ${serif}`, 'A'), document.fonts.load(`500 40px ${sans}`, 'A')]);
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const c = canvas.getContext('2d')!;
  c.fillStyle = v('--bg');
  c.fillRect(0, 0, W, H);
  c.fillStyle = v('--dot');
  for (let y = 27; y < H; y += 54) for (let x = 27; x < W; x += 54) { c.beginPath(); c.arc(x, y, 3.4, 0, 7); c.fill(); }

  c.textAlign = 'center';
  const write = (text: string, y: number, font: string, color: string, max = W - 200) => { c.font = font; c.fillStyle = v(color); c.fillText(text, W / 2, y, max); };
  write(over, 150, `500 40px ${sans}`, '--text-muted');
  write('2027', 372, `250px ${serif}`, '--accent');

  // The window
  const [left, right, top, floor] = [120, W - 120, 440, 1330];
  const r = (right - left) / 2;
  const rise = 150; // a flat arch
  const arch = () => { c.beginPath(); c.moveTo(left, floor); c.lineTo(left, top + rise); c.ellipse(W / 2, top + rise, r, rise, 0, Math.PI, 0); c.lineTo(right, floor); c.closePath(); };
  arch(); c.fillStyle = v('--paper'); c.fill();
  c.save(); arch(); c.clip();
  c.strokeStyle = v('--line'); c.lineWidth = 3;
  for (let i = 1; i < 4; i++) { const x = left + (i * (right - left)) / 4; c.beginPath(); c.moveTo(x, top); c.lineTo(x, floor); c.stroke(); }
  const shelf = [800, 1065, 1330];
  const [w, h] = [188, 268];
  const pictures = await Promise.all(plants.map((p) => pictureOf(p, w * 2, h * 2)));
  shelf.forEach((y) => { c.fillStyle = v('--soft'); c.fillRect(left, y - 16, right - left, 16); });
  pictures.forEach((img, i) => { const x = left + (((i % 4) + 0.5) * (right - left)) / 4; c.drawImage(img, x - w / 2, shelf[Math.floor(i / 4)]! - 14 - h * 0.955, w, h); });
  c.restore();
  arch(); c.strokeStyle = v('--stem'); c.lineWidth = 9; c.stroke();

  const rows = stats.length > 3 ? [stats.slice(0, Math.ceil(stats.length / 2)), stats.slice(Math.ceil(stats.length / 2))] : [stats];
  rows.forEach((row, j) => row.forEach(([n, label], i) => {
    const wide = 860 / row.length;
    const x = W / 2 + (i - (row.length - 1) / 2) * wide;
    const y = 1452 + j * 150 + (rows.length === 1 ? 70 : 0);
    c.font = `84px ${serif}`; c.fillStyle = v('--ink'); c.fillText(n, x, y, wide - 24);
    c.font = `500 34px ${sans}`; c.fillStyle = v('--text-muted'); c.fillText(label, x, y + 50, wide - 16);
  }));
  c.strokeStyle = v('--line'); c.lineWidth = 3; c.setLineDash([12, 10]);
  c.beginPath(); c.moveTo(170, 1700); c.lineTo(W - 170, 1700); c.stroke();
  c.font = `44px ${serif}`;
  wrap(c, line, 820).slice(0, 2).forEach((part, i, all) => write(part, 1772 + i * 54 - (all.length > 1 ? 8 : 0), `44px ${serif}`, '--ink'));
  write(footer, 1878, `500 30px ${sans}`, '--text-muted');
  return toFile(canvas);
}

export function wrap(c: CanvasRenderingContext2D, text: string, max: number) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (c.measureText(next).width > max && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}
