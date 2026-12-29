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

  // An image has no access to the page, so its colours are written in as values.
  const copy = plant.cloneNode(true) as SVGSVGElement;
  copy.setAttribute('width', '1056');
  copy.setAttribute('height', '1504');
  const svg = new XMLSerializer().serializeToString(copy).replace(/var\((--[\w-]+)\)/g, (_, n: string) => v(n));
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  c.drawImage(img, 540 - 292, 270, 584, 832);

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
  // toBlob waits for the browser to be idle and can hang for seconds, so the picture is encoded directly.
  const bytes = atob(canvas.toDataURL('image/png').split(',')[1]!);
  return new Blob([Uint8Array.from(bytes, (x) => x.charCodeAt(0))], { type: 'image/png' });
}

function wrap(c: CanvasRenderingContext2D, text: string, max: number) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const next = `${lines.at(-1)} ${word}`.trim();
    if (c.measureText(next).width > max && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}
