import { useRef } from 'react';
import { progress } from '@/lib/goals';
import type { Goal } from '@/lib/model';

const MOST = 16;
/** One petal for every step. A petal opens when its step is done. */
export function GoalFlower({ goal, size }: { goal: Goal; size: number }) {
  const { done, all } = progress(goal);
  const n = Math.max(5, Math.min(MOST, all));
  const open = goal.doneOn ? n : all ? Math.max(done ? 1 : 0, Math.floor((done / all) * n)) : 0;
  const before = useRef(open); // only petals that open while someone is looking move
  const wide = Math.min(15, 78 / n);
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true" data-petals={open} className="shrink-0">
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`rotate(${(360 / n) * i} 60 60)`}>
          <path d={i < open ? `M60 50C${60 - wide * 1.5} 38 ${60 - wide} 12 60 7C${60 + wide} 12 ${60 + wide * 1.5} 38 60 50Z` : 'M60 47C55 41 56 32 60 28C64 32 65 41 60 47Z'} fill={i < open ? 'var(--accent)' : 'var(--soft)'} fillOpacity={i < open ? (i % 2 ? 0.72 : 0.92) : 1} stroke={i < open ? 'var(--paper)' : 'var(--control)'} strokeWidth="1.500" className={i < open && i >= before.current ? 'anim-petal' : ''} />
        </g>
      ))}
      <circle cx="60" cy="60" r="12" fill="var(--paper)" stroke="var(--accent)" strokeWidth="2" />
      {[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={60 + Math.cos(i * 1.047) * 6} cy={60 + Math.sin(i * 1.047) * 6} r="1.700" fill="var(--accent)" />)}
    </svg>
  );
}
