import { useState } from 'react';
import { GROUPS, formatMoney, type Slice } from '@/lib/money';
import { useData } from '@/state/store';

const point = (r: number, a: number) => `${(110 + r * Math.sin(a)).toFixed(2)} ${(110 - r * Math.cos(a)).toFixed(2)}`;
/** One helping on the plate, with a small gap on each side. */
function wedge(from: number, to: number, out = 84, inn = 52) {
  const g = Math.min(0.018, (to - from) / 4);
  const [a, b] = [from + g, to - g];
  if (to - from > 2 * Math.PI - 0.001) return `M${point(out, 0)}A${out} ${out} 0 1 1 ${point(out, Math.PI)}A${out} ${out} 0 1 1 ${point(out, 0)}ZM${point(inn, 0)}A${inn} ${inn} 0 1 0 ${point(inn, Math.PI)}A${inn} ${inn} 0 1 0 ${point(inn, 0)}Z`;
  const big = b - a > Math.PI ? 1 : 0;
  return `M${point(out, a)}A${out} ${out} 0 ${big} 1 ${point(out, b)}L${point(inn, b)}A${inn} ${inn} 0 ${big} 0 ${point(inn, a)}Z`;
}
export const percent = (part: number, all: number) => { const p = (part / all) * 100; return p > 0 && p < 1 ? '<1%' : `${Math.round(p)}%`; };

/** Where the month went. Colour shows the group, the gaps and the list show the categories. */
export function Plate({ slices }: { slices: Slice[] }) {
  const cur = useData((d) => d.settings.currency);
  const [on, setOn] = useState<string | null>(null);
  const all = slices.reduce((n, s) => n + s.cents, 0);
  const chosen = slices.find((s) => s.id === on);
  let a = 0;
  const parts = slices.map((s) => { const from = a; a += (s.cents / all) * 2 * Math.PI; return { s, d: wedge(from, a) }; });
  return (
    <div className="@container"><div className="grid items-start gap-5 @min-[440px]:grid-cols-[200px_minmax(0,1fr)]">
      <svg viewBox="0 0 220 220" className="mx-auto w-full max-w-[220px]" aria-hidden="true" onPointerLeave={() => setOn(null)}>
        <circle cx="110" cy="110" r="106" fill="var(--bg)" stroke="var(--line)" strokeWidth="1.500" />
        <circle cx="110" cy="110" r="92" fill="var(--paper)" stroke="var(--line)" />
        {parts.map(({ s, d }) => <path key={s.id} d={d} fillRule="evenodd" fill={`var(--m-${s.group})`} opacity={!on || on === s.id ? 1 : 0.35} onPointerEnter={() => setOn(s.id)} onPointerDown={() => setOn(s.id)} />)}
        <text x="110" y="106" textAnchor="middle" fontFamily="'Libre Bodoni Variable', Georgia, serif" fontSize={formatMoney((chosen ?? { cents: all }).cents, cur).length > 8 ? 17 : 22} fill="var(--ink)">{formatMoney(chosen?.cents ?? all, cur)}</text>
        <text x="110" y="124" textAnchor="middle" fontSize="12" fill="var(--text-muted)">{chosen ? (chosen.name.length > 14 ? `${chosen.name.slice(0, 13)}…` : chosen.name) : slices.some((s) => s.group === 'save') ? 'out and saved' : 'went out'}</text>
      </svg>
      <div className="space-y-3">
        {GROUPS.map((g) => {
          const list = slices.filter((s) => s.group === g.id);
          if (!list.length) return null;
          return (
            <section key={g.id}>
              <h3 className="flex items-center gap-2 text-[15px] font-semibold"><span aria-hidden="true" className="h-3 w-3 rounded-[4px]" style={{ background: `var(--m-${g.id})` }} />{g.label}<span className="ml-auto font-normal text-muted">{percent(list.reduce((n, s) => n + s.cents, 0), all)}</span></h3>
              <ul>{list.map((s) => <li key={s.id} onPointerEnter={(e) => e.pointerType === 'mouse' && setOn(s.id)} onPointerLeave={() => setOn(null)} className={`flex items-baseline gap-2 rounded-[6px] py-0.5 pl-5 ${on === s.id ? 'bg-soft' : ''}`}><span className="min-w-0 flex-1 truncate">{s.name}</span><span className="text-sm text-muted">{percent(s.cents, all)}</span><span className="min-w-18 text-right tabular-nums">{formatMoney(s.cents, cur)}</span></li>)}</ul>
            </section>
          );
        })}
      </div>
    </div></div>
  );
}
