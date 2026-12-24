import { useState } from 'react';
import { formatShort, type ISODate } from '@/lib/dates';

interface Point { date: ISODate; value?: number }
const W = 320;
const H = 116;
const LEFT = 48;
const y = (v: number) => 12 + (5 - v) * 20;

/** One feeling over time, 1 to 5. The line breaks where a day has no entry. */
export function DotLine({ title, names, points }: { title: string; names: string[]; points: Point[] }) {
  const [at, setAt] = useState<number | null>(null);
  const step = (W - LEFT - 12) / Math.max(1, points.length - 1);
  const x = (i: number) => (points.length === 1 ? (LEFT + W) / 2 : LEFT + i * step);
  const d = points.map((p, i) => (p.value ? `${points[i - 1]?.value ? 'L' : 'M'}${x(i)} ${y(p.value)}` : '')).join('');
  const filled = points.filter((p) => p.value);
  const shown = at === null ? undefined : points[at];
  const pick = (e: React.PointerEvent<SVGSVGElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const i = Math.round((((e.clientX - box.left) / box.width) * W - LEFT) / step);
    setAt(Math.min(points.length - 1, Math.max(0, i)));
  };
  return (
    <figure>
      <figcaption className="flex justify-between gap-3 text-[15px]"><span className="font-medium">{title}</span><span className="text-muted">{shown ? `${formatShort(shown.date)}: ${shown.value ? names[shown.value - 1] : 'no entry'}` : filled.length ? `${filled.length} ${filled.length === 1 ? 'entry' : 'entries'}` : 'Your first check-in will show here'}</span></figcaption>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${title}: ${filled.map((p) => `${formatShort(p.date)} ${names[p.value! - 1]}`).join(', ') || 'no entries yet'}`} className="mt-1 block w-full touch-pan-y" onPointerMove={pick} onPointerDown={pick} onPointerLeave={() => setAt(null)}>
        {[1, 3, 5].map((v) => <g key={v}><path d={`M${LEFT - 6} ${y(v)}H${W}`} stroke="var(--line)" /><text x="0" y={y(v) + 4} fontSize="12" fill="var(--text-muted)">{names[v - 1]}</text></g>)}
        {at !== null && <path d={`M${x(at)} 8V${H - 14}`} stroke="var(--control)" />}
        <path d={d} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map((p, i) => p.value && <circle key={p.date} cx={x(i)} cy={y(p.value)} r={points.length > 7 ? 3.2 : 4.5} fill="var(--accent)" stroke="var(--paper)" strokeWidth="1.500" />)}
        {points.length > 0 && <><text x={LEFT} y={H - 2} fontSize="12" fill="var(--text-muted)">{formatShort(points[0]!.date).slice(4)}</text>{points.length > 1 && <text x={W} y={H - 2} fontSize="12" textAnchor="end" fill="var(--text-muted)">{formatShort(points.at(-1)!.date).slice(4)}</text>}</>}
      </svg>
    </figure>
  );
}
