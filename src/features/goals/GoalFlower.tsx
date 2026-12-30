import { useRef } from 'react';
import { progress } from '@/lib/goals';
import type { Goal } from '@/lib/model';

const MOST = 16;
/** Light at the tip, full in the middle, deep at the heart. */
const COLOURS = [['#fbdfe0', '#ee9fb0', '#b23f63'], ['#f0a9b9', '#bf4467', '#731b3b'], ['#fde3c9', '#f3ab7f', '#c25c3a'], ['#ebe0f6', '#b79bd8', '#6c4f99'], ['#dfe9f8', '#97b1dd', '#4c69a2'], ['#fce9b8', '#f0bf5e', '#c07a26']] as const;
type Shape = 'round' | 'pointed' | 'frilled';
const SHAPES: Shape[] = ['round', 'pointed', 'frilled'];

const r = (n: number) => Math.round(n * 10) / 10;
/** The left edge of a petal from its foot to its tip, and the same way back on the right. */
function outline(shape: Shape, long: number, wide: number) {
  const side = (s: number) => ({
    round: [[0.45, 0.22, 1.2, 0.52, 0.94, 0.8], [0.76, 0.98, 0.28, 1.05, 0, 0.95]],
    pointed: [[0.85, 0.26, 1.2, 0.6, 0.5, 0.84], [0.28, 0.93, 0.08, 0.97, 0, 1.02]],
    frilled: [[0.45, 0.22, 1.15, 0.5, 0.98, 0.76], [1.02, 0.9, 0.74, 0.96, 0.58, 0.9], [0.5, 1.02, 0.16, 1.06, 0, 0.96]],
  })[shape].map((c) => c.map((v, i) => r(i % 2 ? -v * long : v * wide * s)));
  const [left, right] = [side(-1), side(1)];
  const curve = (cs: number[][]) => cs.map((c) => `C${c.join(' ')}`).join('');
  const back = [...right].reverse().map((c, i, all) => [c[2]!, c[3]!, c[0]!, c[1]!, ...(all[i + 1]?.slice(4) ?? [0, 0])]);
  return { whole: `M0 0${curve(left)}${curve(back)}Z`, half: `M0 0${curve(left)}Z` };
}

function Petal({ id, shape, long, wide, deep }: { id: string; shape: Shape; long: number; wide: number; deep: string }) {
  const { whole, half } = outline(shape, long, wide);
  const vein = (x: number, far: number) => `M0 ${r(-long * 0.12)}Q${r(x * wide * 0.7)} ${r(-long * 0.45)} ${r(x * wide)} ${r(-long * far)}`;
  return (
    <>
      <path d={whole} fill={`url(#${id})`} stroke={deep} strokeOpacity="0.35" strokeWidth="0.6" strokeLinejoin="round" />
      <path d={half} fill="#fff" fillOpacity="0.16" />
      <path d={`${vein(0, 0.8)}${vein(-0.42, 0.72)}${vein(0.42, 0.72)}`} fill="none" stroke={deep} strokeOpacity="0.32" strokeWidth="0.6" strokeLinecap="round" />
    </>
  );
}

const Star = ({ x, y, k }: { x: number; y: number; k: number }) => <path transform={`translate(${x} ${y}) scale(${k})`} d="M0-6Q.7-.7 6 0 .7.7 0 6-.7.7-6 0-.7-.7 0-6Z" fill="#e2b04f" />;

/** One petal for every step. A bud waits at first, a petal opens when its step is done, and a finished goal is in full bloom. */
export function GoalFlower({ goal, size }: { goal: Goal; size: number }) {
  const { done, all } = progress(goal);
  const n = Math.max(5, Math.min(MOST, all));
  const open = goal.doneOn ? n : all ? Math.max(done ? 1 : 0, Math.floor((done / all) * n)) : 0;
  const before = useRef(open); // only petals that open while someone is looking move
  // Every goal keeps a flower of its own
  const seed = [...goal.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const [light, mid, deep] = COLOURS[seed % COLOURS.length]!;
  const shape = SHAPES[(seed >>> 4) % SHAPES.length]!;
  const id = `goal-${goal.id}`;
  const full = open === n;

  // Many petals sit in two rings. They open here and there, so the flower is even on the way
  const outer = n > 8 ? Math.ceil(n * 0.58) : n;
  const rings = [{ from: 0, count: outer, long: 44, turn: 0 }, { from: outer, count: n - outer, long: 29, turn: 180 / outer }].filter((g) => g.count);
  const spread = (count: number) => { const list: number[] = []; let at = 0; const step = Math.max(1, Math.round(count * 0.382)); while (list.length < count) { while (list.includes(at)) at = (at + 1) % count; list.push(at); at = (at + step) % count; } return list; };

  return (
    <svg viewBox="0 0 120 150" width={size} height={size * 1.25} aria-hidden="true" data-petals={open} className="shrink-0">
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-46"><stop offset="0.12" stopColor={deep} /><stop offset="0.5" stopColor={mid} /><stop offset="1" stopColor={light} /></linearGradient>
        <linearGradient id={`${id}-in`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-30"><stop offset="0.1" stopColor={deep} /><stop offset="0.6" stopColor={mid} /><stop offset="1" stopColor={light} /></linearGradient>
        <linearGradient id={`${id}-shut`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="-22"><stop offset="0.2" stopColor={deep} /><stop offset="1" stopColor={mid} /></linearGradient>
        <linearGradient id={`${id}-leaf`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="var(--leaf)" /><stop offset="1" stopColor="var(--leaf-2)" /></linearGradient>
        <radialGradient id={`${id}-heart`} cx="0.4" cy="0.35" r="0.75"><stop offset="0" stopColor="#ffe8a6" /><stop offset="0.6" stopColor="#e3ac4c" /><stop offset="1" stopColor="#a86c2a" /></radialGradient>
        <radialGradient id={`${id}-glow`}><stop offset="0.45" stopColor={mid} stopOpacity="0.32" /><stop offset="1" stopColor={mid} stopOpacity="0" /></radialGradient>
      </defs>
      <path d="M60 52C64 84 55 112 59 147" fill="none" stroke="var(--stem)" strokeWidth="3" strokeLinecap="round" />
      {(['M60 122C71 104 88 100 101 102 97 118 80 128 60 122Z', 'M58.500 134C48 116 32 111 19 113 23 130 40 140 58.500 134Z'] as const).map((d) => <path key={d} d={d} fill={`url(#${id}-leaf)`} stroke="var(--stem)" strokeOpacity="0.5" strokeWidth="0.7" />)}
      <path d="M60 122C72 118 86 110 97 104M72 117Q76 110 82 106.500M80 113Q86 113 91 111M58.500 134C46 130 33 121 23 115M46 129Q43 121 37 117M38 124.500Q32 125 28 122" fill="none" stroke="var(--stem)" strokeOpacity="0.75" strokeWidth="0.9" strokeLinecap="round" />
      {open === 0 ? (
        <g transform="translate(61 72) rotate(5)">
          <path d="M-13-6C-20-24-10-42 0-50 10-42 20-24 13-6 8 2-8 2-13-6Z" fill={`url(#${id}-shut)`} />
          <path d="M-13-6C-20-24-10-40 3-46-6-30-6-12 2 0-6 1-10-1-13-6Z" fill={mid} />
          <path d="M13-6C20-22 14-34 6-41 9-26 4-10-3 0 6 1 10-1 13-6Z" fill={light} fillOpacity="0.75" />
          <path d="M-9-10C-13-22-8-33-2-40M10-9C14-19 12-27 9-33" fill="none" stroke={deep} strokeOpacity="0.4" strokeWidth="0.8" strokeLinecap="round" />
          <path d="M0 5C-13 4-18-8-17-22-10-18-6-13-4-7-3-14-1-19 1-23 3-18 4-13 5-7 8-13 12-18 17-21 18-8 13 4 0 5Z" fill={`url(#${id}-leaf)`} stroke="var(--stem)" strokeOpacity="0.5" strokeWidth="0.7" />
        </g>
      ) : (
        <g transform="translate(60 53) rotate(-6) scale(1 0.95)">
          {full && <circle r="59" fill={`url(#${id}-glow)`} />}
          {[0, 1, 2, 3, 4].map((i) => <path key={i} transform={`rotate(${i * 72 + 36})`} d="M0 0C-9-12-8-24 0-33 8-24 9-12 0 0Z" fill={`url(#${id}-leaf)`} />)}
          {rings.map(({ from, count, long, turn }) => {
            const wide = Math.min(long * 0.43, long * Math.sin(Math.PI / count) * 1.12);
            const order = spread(count);
            const petal = (k: number, shut: boolean) => (
              <g key={k} transform={`rotate(${r((360 / count) * order[k]! + turn)})`}>
                {shut
                  ? <g><path d={outline('pointed', long * 0.5, Math.min(7, wide * 0.6)).whole} fill={`url(#${id}-shut)`} stroke={light} strokeOpacity="0.6" strokeWidth="0.6" /></g>
                  : <g className={from + k >= before.current ? 'anim-petal' : undefined}><Petal id={from ? `${id}-in` : id} shape={shape} long={long * (1 - (order[k]! % 2) * 0.05)} wide={wide} deep={deep} /></g>}
              </g>
            );
            const wake = Math.max(0, Math.min(count, open - from));
            return <g key={from}>{Array.from({ length: wake }, (_, k) => petal(k, false))}{Array.from({ length: count - wake }, (_, k) => petal(wake + k, true))}</g>;
          })}
          {Array.from({ length: 15 }, (_, i) => { const a = i * 0.4189; const far = i % 2 ? 11.5 : 14; return <g key={i}><path d={`M0 0L${r(Math.cos(a) * far)} ${r(Math.sin(a) * far)}`} stroke="#f6dfa4" strokeWidth="0.8" /><circle cx={r(Math.cos(a) * far)} cy={r(Math.sin(a) * far)} r="1.500" fill={i % 3 ? '#f2c667' : '#c98a35'} /></g>; })}
          <circle r="7.500" fill={`url(#${id}-heart)`} />
          {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={r(Math.cos(i * 2.4) * 1.55 * Math.sqrt(i))} cy={r(Math.sin(i * 2.4) * 1.55 * Math.sqrt(i))} r="0.700" fill={i % 2 ? '#8f5a22' : '#fff0c4'} />)}
        </g>
      )}
      {full && <><Star x={13} y={16} k={1} /><Star x={108} y={27} k={0.7} /><Star x={104} y={88} k={0.85} /></>}
    </svg>
  );
}
