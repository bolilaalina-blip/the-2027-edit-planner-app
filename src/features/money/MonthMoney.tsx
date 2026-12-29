import { useState } from 'react';
import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { Button, Card } from '@/components/ui';
import { MONTHS, clampToYear, formatShort, monthKey, parts, type ISODate } from '@/lib/dates';
import { formatMoney, monthMoney, regulars } from '@/lib/money';
import { newId, type Entry } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';
import { Categories } from './Categories';
import { EntrySheet } from './EntrySheet';
import { PlanBar } from './PlanBar';
import { Plate } from './Plate';
import { Subscriptions } from './Subscriptions';

/** `adding` opens an empty entry from the banner. */
export function MonthMoney({ month, today, adding, onAdded }: { month: string; today: ISODate; adding: boolean; onAdded: () => void }) {
  const money = useData((d) => d.money);
  const cur = useData((d) => d.settings.currency);
  const [sheet, setSheet] = useState<{ entry?: Entry } | null>(null);
  const [editing, setEditing] = useState(false);
  const [all, setAll] = useState(false);
  const { m } = parts(`${month}-01`);
  const t = monthMoney(money, month, today);
  const names = new Map(money.categories.map((c) => [c.id, c]));
  const list = [...t.entries].sort((a, b) => b.date.localeCompare(a.date));
  const usual = regulars(money, month);
  const here = clampToYear(today);
  const start = monthKey(here) === month ? here : `${month}-01`;
  const bring = () => {
    const made = usual.map((e) => ({ ...e, id: newId() }));
    update((d) => { d.money.entries.push(...made); });
    toast(`${made.length} ${made.length === 1 ? 'entry' : 'entries'} brought over`, () => update((d) => { d.money.entries = d.money.entries.filter((e) => !made.some((x) => x.id === e.id)); }));
  };
  const arrow = 'grid h-11 w-11 place-items-center rounded-full bg-paper shadow-card hover:bg-soft';
  const mm = (n: number) => String(n).padStart(2, '0');
  const totals = [['Came in', t.income], ['Went out', t.spent], ['Saved', t.saved]] as const;
  return (
    <>
      <div className="mb-4 flex justify-center md:justify-start">
        <nav aria-label="Change month" className="flex items-center gap-2">
          {m > 1 ? <Link to={`/money/${mm(m - 1)}`} aria-label={MONTHS[m - 2]} className={arrow}><Icon name="left" size={20} /></Link> : <span className="w-11" />}
          <h2 aria-live="polite" className="min-w-28 text-center font-display text-[24px]">{MONTHS[m - 1]}</h2>
          {m < 12 && <Link to={`/money/${mm(m + 1)}`} aria-label={MONTHS[m]} className={arrow}><Icon name="right" size={20} /></Link>}
        </nav>
      </div>
      <div className="grid items-start gap-5 md:grid-cols-2 lg:gap-6">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 lg:gap-6">
          <Card>
            <p className="text-[15px] text-muted">{t.left < 0 ? 'More went out than came in' : 'Left this month'}</p>
            <p className="font-display text-[40px] leading-tight break-words">{formatMoney(t.left, cur)}</p>
            <dl className="mt-3 grid grid-cols-3 gap-2 border-t border-dashed border-line pt-3">
              {totals.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-sm text-muted">{k}</dt><dd className="text-[17px] font-semibold break-words tabular-nums">{formatMoney(v, cur)}</dd></div>)}
            </dl>
            {t.coming > 0 && <p className="mt-3 text-[15px] text-muted">{formatMoney(t.coming, cur)} in subscriptions still to come.</p>}
          </Card>
          <Card title="Spending plan"><PlanBar month={month} spent={t.spent} /></Card>
          <Card title="Entries" aside={list.length > 0 && <span className="text-sm text-muted">{list.length}</span>}>
            {list.length ? (
              <ul className="divide-y divide-dashed divide-line">
                {(all ? list : list.slice(0, 7)).map((e) => { const c = names.get(e.category); return (
                  <li key={e.id}><button type="button" onClick={() => setSheet({ entry: e })} className="flex min-h-13 w-full items-center gap-3 rounded-control py-1.5 text-left"><span className="min-w-0 flex-1"><span className="block truncate">{c?.name ?? 'Other'}</span><span className="block truncate text-sm text-muted">{formatShort(e.date)}{e.note && `, ${e.note}`}</span></span><span className={`shrink-0 tabular-nums ${c?.kind === 'income' ? 'font-semibold' : ''}`}>{c?.kind === 'income' ? '+' : ''}{formatMoney(e.cents, cur)}</span></button></li>
                ); })}
              </ul>
            ) : <p className="text-muted">Nothing here yet. The first coffee is a fine place to start.</p>}
            {list.length > 7 && <Button variant="quiet" className="mt-1 -ml-3 px-3" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${list.length}`}</Button>}
            {usual.length > 0 && <div className="mt-3 border-t border-dashed border-line pt-3"><p className="mb-2 text-[15px]">Same as {MONTHS[m - 2]}? {usual.length} regular {usual.length === 1 ? 'entry' : 'entries'}: {[...new Set(usual.map((e) => names.get(e.category)!.name))].slice(0, 3).join(', ')}.</p><Button variant="outline" onClick={bring}>Bring {usual.length === 1 ? 'it' : 'them'} over</Button></div>}
          </Card>
        </div>
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 lg:gap-6">
          <Card title="Where it went" aside={<Button variant="quiet" className="-mr-3 px-3 text-[15px]" onClick={() => setEditing(true)}>Categories</Button>}>
            {t.slices.length ? <Plate slices={t.slices} /> : <p className="text-muted">Your plate is still empty. It fills with every entry.</p>}
          </Card>
          <Subscriptions today={today} />
        </div>
      </div>
      {(sheet || adding) && <EntrySheet entry={sheet?.entry} date={start} today={today} onClose={() => { setSheet(null); onAdded(); }} />}
      {editing && <Categories onClose={() => setEditing(false)} />}
    </>
  );
}
