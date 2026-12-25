import { useState } from 'react';
import { Link } from 'react-router';
import { Card } from '@/components/ui';
import { MONTHS, clampToYear, parts, type ISODate } from '@/lib/dates';
import { formatMoney, monthMoney } from '@/lib/money';
import { useData } from '@/state/store';

const W = 340;
const H = 170;
const LEFT = 34;
const BASE = 146;
const nice = (max: number) => { const p = 10 ** Math.floor(Math.log10(max)); return [1, 1.5, 2, 3, 4, 5, 7.5, 10].map((x) => x * p).find((x) => x >= max)!; };
const short = (cents: number) => { const n = cents / 100; return n >= 1000 ? `${Number((n / 1000).toFixed(1))}k` : String(Math.round(n)); };
/** A bar with round top corners that stands on the baseline. */
const bar = (x: number, w: number, h: number) => { const r = Math.min(3, w / 2, h); return `M${x} ${BASE}v${-(h - r)}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`; };

export function YearMoney({ today }: { today: ISODate }) {
  const money = useData((d) => d.money);
  const cur = useData((d) => d.settings.currency);
  const now = parts(clampToYear(today)).m;
  const [on, setOn] = useState<number | null>(null);
  const rows = MONTHS.map((name, i) => ({ name, i, ...monthMoney(money, `2027-${String(i + 1).padStart(2, '0')}`, today) }));
  const max = Math.max(...rows.flatMap((r) => [r.income, r.spent]));
  const sum = (k: 'income' | 'spent' | 'saved') => rows.reduce((n, r) => n + r[k], 0);
  if (!max) return <Card title="The year in money"><p className="text-muted">Add a few entries and the months will line up here.</p></Card>;
  const top = nice(max);
  const step = (W - LEFT) / 12;
  const y = (v: number) => (v / top) * (BASE - 14);
  const shown = rows[on ?? now - 1]!;
  const pick = (e: React.PointerEvent<SVGSVGElement>) => { const b = e.currentTarget.getBoundingClientRect(); setOn(Math.min(11, Math.max(0, Math.floor((((e.clientX - b.left) / b.width) * W - LEFT) / step)))); };
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-6">
      <Card title="In and out">
        <p aria-live="polite" className="mb-1 text-[15px]"><span className="font-semibold">{shown.name}</span> <span className="text-muted">in {formatMoney(shown.income, cur)}, out {formatMoney(shown.spent, cur)}</span></p>
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Money in and out by month. The table below has the same numbers." className="block w-full touch-pan-y" onPointerMove={pick} onPointerDown={pick} onPointerLeave={(e) => e.pointerType === 'mouse' && setOn(null)}>
          {[0, 0.5, 1].map((s) => <g key={s}><path d={`M${LEFT - 4} ${BASE - y(top * s)}H${W}`} stroke="var(--line)" /><text x={LEFT - 8} y={BASE - y(top * s) + 4} textAnchor="end" fontSize="11" fill="var(--text-muted)">{short(top * s)}</text></g>)}
          <rect x={LEFT + shown.i * step + 1} y="8" width={step - 2} height={BASE - 8} rx="4" fill="var(--soft)" opacity="0.6" />
          {rows.map((r) => <g key={r.name}>{r.income > 0 && <path d={bar(LEFT + r.i * step + step / 2 - 10, 9, Math.max(1.5, y(r.income)))} fill="var(--m-fixed)" />}{r.spent > 0 && <path d={bar(LEFT + r.i * step + step / 2 + 1, 9, Math.max(1.5, y(r.spent)))} fill="var(--m-variable)" />}<text x={LEFT + r.i * step + step / 2} y={H - 8} textAnchor="middle" fontSize="11" fill={r.i === shown.i ? 'var(--ink)' : 'var(--text-muted)'} fontWeight={r.i === shown.i ? 700 : 400}>{r.name[0]}</text></g>)}
        </svg>
        <p className="mt-1 flex gap-4 text-sm text-muted"><span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-[4px] bg-(--m-fixed)" />Came in</span><span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-[4px] bg-(--m-variable)" />Went out</span></p>
        <details className="mt-2">
          <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">All months in numbers</summary>
          <table className="w-full table-fixed text-right text-sm tabular-nums">
            <thead><tr className="text-muted"><th scope="col" className="w-12 py-1.5 text-left font-medium">Month</th><th scope="col" className="font-medium">In</th><th scope="col" className="font-medium">Out</th><th scope="col" className="font-medium">Saved</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.name} className="border-t border-dashed border-line"><th scope="row" className="text-left font-normal"><Link to={`/money/${String(r.i + 1).padStart(2, '0')}`} aria-label={r.name} className="flex min-h-11 min-w-11 items-center text-accent hover:underline">{r.name.slice(0, 3)}</Link></th><td className="break-words">{formatMoney(r.income, cur)}</td><td className="break-words">{formatMoney(r.spent, cur)}</td><td className="break-words">{formatMoney(r.saved, cur)}</td></tr>)}</tbody>
          </table>
        </details>
      </Card>
      <Card title="So far in 2027">
        <dl className="divide-y divide-dashed divide-line">{([['Came in', sum('income')], ['Went out', sum('spent')], ['Saved', sum('saved')]] as const).map(([k, v]) => <div key={k} className="flex items-baseline justify-between gap-3 py-2.5"><dt className="text-muted">{k}</dt><dd className="font-display text-xl tabular-nums">{formatMoney(v, cur)}</dd></div>)}</dl>
      </Card>
    </div>
  );
}
