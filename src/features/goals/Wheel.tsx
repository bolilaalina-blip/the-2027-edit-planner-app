import { useState } from 'react';
import { Card, Segmented, Select } from '@/components/ui';
import { AREAS } from '@/data/reviews';
import { clampToYear, deviceToday } from '@/lib/dates';
import { quarterOf } from '@/lib/goals';
import type { AreaId, Quarter } from '@/lib/model';
import { update, useData } from '@/state/store';

const QS = [1, 2, 3, 4] as const;
const NONE: Record<string, number> = {};
const at = (r: number, a: number) => `${(150 + r * Math.sin(a)).toFixed(1)} ${(150 - r * Math.cos(a)).toFixed(1)}`;
const slice = (i: number) => [(i * Math.PI) / 4, ((i + 1) * Math.PI) / 4] as const;
const wedge = (i: number, score: number) => { const [a, b] = slice(i); const r = score * 10; return `M150 150L${at(r, a)}A${r} ${r} 0 0 1 ${at(r, b)}Z`; };
const arc = (i: number, score: number) => { const [a, b] = slice(i); const r = score * 10; return `M${at(r, a)}A${r} ${r} 0 0 1 ${at(r, b)}`; };

export function Wheel() {
  const wheel = useData((d) => d.vision.wheel);
  const [q, setQ] = useState<Quarter>(() => quarterOf(clampToYear(deviceToday())));
  const [picked, setPicked] = useState<string | null>(null);
  const now = wheel[q] ?? NONE;
  const others = QS.filter((x) => x !== q && Object.keys(wheel[x] ?? NONE).length);
  const fallback = others.filter((x) => x < q).at(-1);
  const against = picked === null ? fallback : others.find((x) => String(x) === picked);
  const then = against ? wheel[against]! : NONE;
  const rated = AREAS.filter((a) => now[a.id]);
  const set = (id: AreaId, n: number) => update((d) => { const w = (d.vision.wheel[q] ??= {}); if (n) w[id] = n; else delete w[id]; });
  const mean = rated.length ? rated.reduce((n, a) => n + now[a.id]!, 0) / rated.length : null;
  const low = [...rated].sort((a, b) => now[a.id]! - now[b.id]!)[0];
  return (
    <>
      <div className="mb-5 max-w-[360px] [&_legend]:sr-only"><Segmented label="Quarter" value={String(q)} onChange={(v) => { setQ(Number(v) as Quarter); setPicked(null); }} options={QS.map((x) => ({ id: String(x), label: `Q${x}` }))} /></div>
      <div className="grid items-start gap-5 md:grid-cols-2 lg:gap-6">
        <Card title={`Your wheel in Q${q}`} aside={mean && <span className="text-sm text-muted">{mean.toFixed(1)} on average</span>}>
          <svg viewBox="-14 14 328 272" role="img" aria-label={`Wheel of Life, quarter ${q}: ${rated.map((a) => `${a.name} ${now[a.id]}`).join(', ') || 'not rated yet'}`} className="mx-auto block w-full max-w-[420px]">
            <circle cx="150" cy="150" r="100" fill="var(--bg)" />
            {AREAS.map((a, i) => (now[a.id] ? <path key={a.id} d={wedge(i, now[a.id]!)} fill="var(--accent)" fillOpacity={i % 2 ? 0.62 : 0.8} stroke="var(--paper)" strokeWidth="2" /> : null))}
            {[2, 4, 6, 8, 10].map((r) => <circle key={r} cx="150" cy="150" r={r * 10} fill="none" stroke={r === 10 ? 'var(--control)' : 'var(--line)'} strokeOpacity={r === 10 ? 1 : 0.7} />)}
            {AREAS.map((a, i) => <path key={a.id} d={`M150 150L${at(100, slice(i)[0])}`} stroke="var(--line)" />)}
            {AREAS.map((a, i) => (then[a.id] ? <path key={a.id} d={arc(i, then[a.id]!)} fill="none" stroke="var(--ink)" strokeWidth="2.500" strokeDasharray="5 4" /> : null))}
            {AREAS.map((a, i) => { const m = (i + 0.5) * (Math.PI / 4); const [x, y] = [150 + 129 * Math.sin(m), 150 - 114 * Math.cos(m)]; return <text key={a.id} x={x} y={y + 4} textAnchor="middle" fontSize="12.5" fill="var(--ink)">{a.short}</text>; })}
          </svg>
          {others.length > 0 && <div className="mx-auto max-w-[280px]"><Select label="Compare with" value={against ?? ''} onChange={(e) => setPicked(e.target.value)}><option value="">Nothing</option>{others.map((x) => <option key={x} value={x}>Q{x}</option>)}</Select>{against && <p className="mt-2 flex items-center gap-2 text-sm text-muted"><svg width="26" height="4" aria-hidden="true"><path d="M0 2h26" stroke="var(--ink)" strokeWidth="2.500" strokeDasharray="5 4" /></svg>Q{against}</p>}</div>}
          {rated.length === 8 && low && <p className="mt-3 text-[15px] text-muted">{now[low.id]! >= 7 ? 'A round wheel. It rolls well.' : `${low.name} could use a little of your time. One small step in your goals would do.`}</p>}
        </Card>
        <Card title="How full is each part?">
          <p className="mb-1 text-[15px] text-muted">From 1 to 10, by feeling. There are no right numbers.</p>
          <ul className="divide-y divide-dashed divide-line">
            {AREAS.map((a) => {
              const n = now[a.id] ?? 0;
              const was = then[a.id];
              return (
                <li key={a.id} className="py-2">
                  <label htmlFor={`w-${a.id}`} className="flex items-baseline justify-between gap-3"><span className="min-w-0"><span className="font-medium">{a.name}</span><span className="block text-sm text-muted">{a.line}</span></span><span className="shrink-0 text-right"><span className="font-display text-xl">{n || '–'}</span>{!!was && n > 0 && <span className="block text-sm text-muted">Q{against}: {was}</span>}</span></label>
                  <input id={`w-${a.id}`} type="range" min={0} max={10} value={n} aria-valuetext={n ? `${n} of 10` : 'Not rated'} onChange={(e) => set(a.id, Number(e.target.value))} className="h-11 w-full accent-(--accent)" />
                </li>
              );
            })}
          </ul>
        </Card>
      </div>
    </>
  );
}
