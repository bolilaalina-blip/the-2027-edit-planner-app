import { BINGO } from '@/lib/bingo';
import { DARK, FAINT, PETAL_SHAPE, PAPER, TONES, frame } from '@/lib/cardArt';
import type { BingoCard } from '@/lib/model';
import { toFile, wrap } from '@/features/garden/postcard';

interface Cell { text: string; done: boolean; free: boolean; line: boolean; src?: string }
const W = 1080;
const H = 1400;
const load = async (src: string) => { const img = new Image(); img.src = src; await img.decode(); return img; };

/** The card as a picture to keep or share, in its own paint. */
export async function drawBingo({ title, size, pattern, color }: BingoCard, cells: Cell[], lines: number, count: string): Promise<Blob> {
  const tone = TONES[color];
  const hand = '"Mali", "Outfit Variable", system-ui, sans-serif';
  const sans = '"Outfit Variable", system-ui, sans-serif';
  await Promise.all([document.fonts.load(`700 80px ${hand}`, 'A'), document.fonts.load(`500 40px ${sans}`, 'A')]);
  const photos = await Promise.all(cells.map(({ src }) => (src ? load(src) : null)));
  const k = 2.5;
  const back = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W / k} ${H / k}">${frame(W / k, H / k, 22, pattern, color)}</svg>`)}`);
  const canvas = Object.assign(document.createElement('canvas'), { width: W, height: H });
  const c = canvas.getContext('2d')!;
  c.fillStyle = PAPER; c.fillRect(0, 0, W, H);
  c.drawImage(back, 0, 0, W, H);
  c.textAlign = 'center';
  c.fillStyle = tone.ink; c.font = `700 70px ${hand}`; c.fillText(title.toUpperCase(), W / 2, 168, W - 220);
  const petals = new Path2D(PETAL_SHAPE);
  BINGO.forEach((l, i) => {
    const x = W / 2 + (i - 2) * 104;
    c.save(); c.translate(x - 48, 196); c.scale(2, 2); c.fillStyle = i < lines ? tone.ink : tone.pale; c.fill(petals); c.restore();
    c.fillStyle = i < lines ? '#ffffff' : FAINT; c.font = `700 44px ${hand}`; c.fillText(l, x, 262);
  });
  const gap = 14;
  const side = W - 210;
  const [left, top] = [105, 322];
  const w = (side - gap * (size - 1)) / size;
  const font = { 3: 38, 4: 29, 5: 23 }[size];
  cells.forEach((cell, i) => {
    const x = left + (i % size) * (w + gap);
    const y = top + Math.floor(i / size) * (w + gap);
    const box = () => { c.beginPath(); c.roundRect(x, y, w, w, 20); };
    const img = photos[i];
    c.save(); box(); c.clip();
    c.fillStyle = cell.done ? tone.ink : '#ffffff'; c.fillRect(x, y, w, w);
    if (img) {
      const z = Math.max(w / img.naturalWidth, w / img.naturalHeight);
      c.globalAlpha = cell.done ? 1 : 0.65;
      c.drawImage(img, x + (w - img.naturalWidth * z) / 2, y + (w - img.naturalHeight * z) / 2, img.naturalWidth * z, img.naturalHeight * z);
      c.globalAlpha = 1;
      const g = c.createLinearGradient(0, y + w * 0.35, 0, y + w);
      g.addColorStop(0, 'rgb(0 0 0 / 0)'); g.addColorStop(1, 'rgb(0 0 0 / 0.78)');
      c.fillStyle = g; c.fillRect(x, y, w, w);
    } else if (cell.done) { c.save(); c.translate(x + w * 0.5, y + w * 0.5); c.scale(w / 78, w / 78); c.globalAlpha = 0.2; c.fillStyle = '#ffffff'; c.fill(petals); c.restore(); }
    c.font = cell.free ? `700 ${font * 1.3}px ${hand}` : `500 ${font}px ${sans}`;
    c.fillStyle = img || cell.done ? '#ffffff' : DARK;
    const rows = wrap(c, cell.text, w - 26).slice(0, 5);
    const step = font * 1.18;
    const from = img ? y + w - 20 - (rows.length - 1) * step : y + w / 2 + font * 0.35 - ((rows.length - 1) * step) / 2;
    rows.forEach((r, j) => c.fillText(r, x + w / 2, from + j * step, w - 20));
    c.restore();
    box(); c.strokeStyle = cell.line ? '#c98a1b' : '#e3d6cf'; c.lineWidth = cell.line ? 7 : 2; c.stroke();
  });
  c.font = `500 32px ${sans}`; c.fillStyle = FAINT; c.fillText(`${count}, 2027 Planner`, W / 2, 1262);
  return toFile(canvas);
}
