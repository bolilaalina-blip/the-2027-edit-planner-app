/** Postcard frames, drawn with the same code on the picture (1080 × 1920) and in the small previews. */
export const FRAMES = ['plain', 'double', 'postage', 'corners', 'arch'] as const;
export type FrameId = (typeof FRAMES)[number];

const X = 80;
const Y = 130;
const W = 920;
const H = 1660;
const LEAF = new Map<string, Path2D>();
const leaf = (d: string) => { let p = LEAF.get(d); if (!p) LEAF.set(d, (p = new Path2D(d))); return p; };

export function drawFrame(c: CanvasRenderingContext2D, id: string, v: (name: string) => string) {
  c.save();
  c.fillStyle = v('--paper');
  c.beginPath();
  if (id === 'arch') { c.moveTo(X, Y + H); c.lineTo(X, Y + 460); c.arc(540, Y + 460, 460, Math.PI, 0); c.lineTo(X + W, Y + H); c.closePath(); }
  else c.roundRect(X, Y, W, H, id === 'postage' ? 0 : 54);
  c.fill();

  c.strokeStyle = v('--accent');
  if (id === 'double') {
    c.lineWidth = 7; c.beginPath(); c.roundRect(X + 24, Y + 24, W - 48, H - 48, 36); c.stroke();
    c.lineWidth = 2.5; c.beginPath(); c.roundRect(X + 40, Y + 40, W - 80, H - 80, 24); c.stroke();
  }
  if (id === 'arch') {
    c.lineWidth = 5; c.beginPath(); c.moveTo(X + 30, Y + H - 30); c.lineTo(X + 30, Y + 460); c.arc(540, Y + 460, 430, Math.PI, 0); c.lineTo(X + W - 30, Y + H - 30); c.closePath(); c.stroke();
  }
  if (id === 'postage') {
    c.fillStyle = v('--bg');
    const bites = (n: number, x: (i: number) => number, y: (i: number) => number) => { for (let i = 0; i <= n; i++) { c.beginPath(); c.arc(x(i), y(i), 17, 0, 7); c.fill(); } };
    for (const y of [Y, Y + H]) bites(18, (i) => X + (i * W) / 18, () => y);
    for (const x of [X, X + W]) bites(32, () => x, (i) => Y + (i * H) / 32);
    c.lineWidth = 3; c.strokeRect(X + 48, Y + 48, W - 96, H - 96);
  }
  if (id === 'corners') {
    for (const [x, y, sx, sy] of [[X, Y, 1, 1], [X + W, Y, -1, 1], [X, Y + H, 0.62, -0.62], [X + W, Y + H, -0.62, -0.62]] as const) {
      c.save(); c.translate(x, y); c.scale(sx, sy);
      c.strokeStyle = v('--stem'); c.lineWidth = 6; c.lineCap = 'round';
      c.stroke(leaf('M36 250C36 120 120 36 250 36'));
      for (const [px, py, r, s] of [[37, 226, -80, 1], [42, 180, 10, 1.1], [54, 138, -95, 1.1], [80, 98, 45, 1.2], [98, 80, -135, 1], [138, 54, 85, 1.1], [180, 42, -20, 1.1], [226, 37, 80, 1]] as const) {
        c.save(); c.translate(px, py); c.rotate((r * Math.PI) / 180); c.scale(s * 1.5, s * 1.5);
        c.fillStyle = v('--leaf'); c.fill(leaf('M0 0C6-15 21-17 30-10C25 3 11 6 0 0Z')); c.fillStyle = v('--leaf-2'); c.fill(leaf('M0 0C11 6 25 3 30-10C20-8 9-5 0 0Z'));
        c.restore();
      }
      c.restore();
    }
  }
  c.restore();
}
