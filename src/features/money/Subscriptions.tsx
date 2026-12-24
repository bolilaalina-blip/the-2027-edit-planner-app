import { useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button, Card, Field, Select } from '@/components/ui';
import { FIRST_DAY, LAST_DAY, addDays, clampToYear, formatShort, isRealDate, type ISODate } from '@/lib/dates';
import { changeSub, chargesOf, formatMoney, nextCharge, parseMoney, perMonth, typed } from '@/lib/money';
import { newId, type Sub } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';
import { Amount } from './Amount';

const EVERY: Record<Sub['every'], string> = { week: 'every week', month: 'every month', quarter: 'every 3 months', year: 'once a year' };

export function Subscriptions({ today }: { today: ISODate }) {
  const subs = useData((d) => d.money.subs);
  const cur = useData((d) => d.settings.currency);
  const [sheet, setSheet] = useState<{ sub?: Sub } | null>(null);
  const day = clampToYear(today);
  const list = subs.filter((s) => !s.stoppedOn).map((s) => ({ s, next: nextCharge(s, day) })).sort((a, b) => (a.next ?? '9').localeCompare(b.next ?? '9'));
  return (
    <Card title="Subscriptions" aside={<Button variant="quiet" className="-mr-3 px-3 text-[15px]" onClick={() => setSheet({})}>Add</Button>}>
      {list.length ? (
        <>
          <p className="text-[15px] text-muted">About {formatMoney(list.reduce((n, x) => n + perMonth(x.s), 0), cur)} a month in all.</p>
          <ul className="divide-y divide-dashed divide-line">
            {list.map(({ s, next }) => <li key={s.id}><button type="button" onClick={() => setSheet({ sub: s })} className="flex min-h-13 w-full items-center gap-3 rounded-control py-1.5 text-left"><span className="min-w-0 flex-1"><span className="block truncate">{s.name}</span><span className="block text-sm text-muted">{next ? `${next === today ? 'Today' : formatShort(next)}, ${EVERY[s.every]}` : 'Nothing more this year'}</span></span><span className="shrink-0 tabular-nums">{formatMoney(s.cents, cur)}</span></button></li>)}
          </ul>
        </>
      ) : <p className="text-muted">Music, films, the gym. Add them once and they count by themselves.</p>}
      {sheet && <SubSheet sub={sheet.sub} today={day} onClose={() => setSheet(null)} />}
    </Card>
  );
}

function SubSheet({ sub, today, onClose }: { sub?: Sub; today: ISODate; onClose: () => void }) {
  const [name, setName] = useState(sub?.name ?? '');
  const [amount, setAmount] = useState(typed(sub?.cents));
  const [every, setEvery] = useState<Sub['every']>(sub?.every ?? 'month');
  const [first, setFirst] = useState(sub ? nextCharge(sub, today) ?? sub.first : today);
  const cents = parseMoney(amount);
  const untouched = sub && first === nextCharge(sub, today) ? sub.first : first; // same rhythm, so the first date stays
  const save = () => {
    if (!cents) return;
    const next = { name: name.trim(), cents, every, first: untouched };
    update((d) => {
      if (!sub) { d.money.subs.push({ id: newId(), ...next }); return; }
      const moved = cents !== sub.cents || every !== sub.every || untouched !== sub.first;
      changeSub(d.money, sub.id, moved ? { ...next, first } : next, today, newId());
    });
    onClose();
  };
  const stop = () => {
    const paid = chargesOf(sub!, FIRST_DAY, today).length;
    update((d) => { if (paid) d.money.subs.find((s) => s.id === sub!.id)!.stoppedOn = today === LAST_DAY ? today : addDays(today, 1); else d.money.subs = d.money.subs.filter((s) => s.id !== sub!.id); });
    toast(paid ? 'Subscription ended. Past months stay as they were.' : 'Subscription deleted', () => update((d) => { d.money.subs = [...d.money.subs.filter((s) => s.id !== sub!.id), sub!]; }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={sub ? 'Edit subscription' : 'New subscription'}>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        <Field label="Name" value={name} maxLength={40} required onChange={(e) => setName(e.target.value)} />
        <Amount label="Amount" value={amount} onChange={setAmount} bad={amount.trim() !== '' && !cents} />
        <Select label="How often" value={every} onChange={(e) => setEvery(e.target.value as Sub['every'])}><option value="week">Every week</option><option value="month">Every month</option><option value="quarter">Every 3 months</option><option value="year">Once a year</option></Select>
        <Field label={sub ? 'Next charge' : 'A charge date'} type="date" min={FIRST_DAY} max={LAST_DAY} value={first} required onChange={(e) => setFirst(e.target.value)} hint={!isRealDate(first) ? 'Pick a day in 2027.' : sub ? 'Changes count from this charge on.' : 'Charges up to today are counted for you.'} />
        <div className="flex justify-between gap-2.5 pt-1">
          {sub ? <Button variant="danger" onClick={stop}>End it</Button> : <span />}
          <Button type="submit" disabled={!name.trim() || !cents || !isRealDate(first)}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}
