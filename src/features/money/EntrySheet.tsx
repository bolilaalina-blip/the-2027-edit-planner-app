import { useId, useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button, Field } from '@/components/ui';
import { FIRST_DAY, LAST_DAY, addDays, clampToYear, isRealDate, type ISODate } from '@/lib/dates';
import { parseMoney, typed } from '@/lib/money';
import { newId, type Entry } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';
import { Amount } from './Amount';

/** Amount, category, save. The date is already today. */
export function EntrySheet({ entry, date: start, today, onClose }: { entry?: Entry; date: ISODate; today: ISODate; onClose: () => void }) {
  const categories = useData((d) => d.money.categories);
  const name = useId();
  const [amount, setAmount] = useState(typed(entry?.cents));
  const [category, setCategory] = useState(entry?.category ?? '');
  const [date, setDate] = useState(entry?.date ?? start);
  const [note, setNote] = useState(entry?.note ?? '');
  const [incoming, setIncoming] = useState(categories.find((c) => c.id === entry?.category)?.kind === 'income');
  const [other, setOther] = useState(false);
  const cents = parseMoney(amount);
  const shown = categories.filter((c) => (c.kind === 'income') === incoming && (!c.gone || c.id === entry?.category)).sort((a, b) => Number(b.kind === 'variable') - Number(a.kind === 'variable'));
  const t = clampToYear(today);
  const quick = [{ label: 'Today', date: t }, ...(t > FIRST_DAY ? [{ label: 'Yesterday', date: addDays(t, -1) }] : [])];

  const picking = other || !quick.some((q) => q.date === date);

  const save = () => {
    if (!cents) return;
    const next: Entry = { id: entry?.id ?? newId(), cents, category, date, ...(note.trim() && { note: note.trim() }) };
    update((d) => { d.money.entries = [...d.money.entries.filter((e) => e.id !== next.id), next]; });
    onClose();
  };
  const remove = () => {
    update((d) => { d.money.entries = d.money.entries.filter((e) => e.id !== entry!.id); });
    toast('Entry deleted', () => update((d) => { d.money.entries.push(entry!); }));
    onClose();
  };
  const chip = 'relative flex min-h-11 items-center rounded-full border border-control bg-paper px-4 text-[15px] has-checked:border-accent has-checked:bg-soft has-checked:font-semibold has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent';
  return (
    <Sheet open onClose={onClose} title={entry ? 'Edit entry' : 'Add an entry'}>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        <Amount label="Amount" big autoFocus value={amount} onChange={setAmount} bad={amount.trim() !== '' && !cents} />
        <fieldset>
          <legend className="sr-only">Direction</legend>
          <div className="flex gap-2">
            {[false, true].map((v) => <label key={String(v)} className={chip}><input type="radio" name={`${name}d`} checked={incoming === v} onChange={() => { setIncoming(v); setCategory(''); }} className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-none" />{v ? 'Money in' : 'Money out'}</label>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1.5 text-[15px] font-medium">Category</legend>
          <div className="flex flex-wrap gap-2">
            {shown.map((c) => <label key={c.id} className={chip}><input type="radio" name={name} checked={category === c.id} onChange={() => setCategory(c.id)} className="absolute inset-0 cursor-pointer appearance-none rounded-full outline-none" />{c.name}</label>)}
          </div>
        </fieldset>
        <div>
          <div role="group" aria-label="Date" className="flex flex-wrap gap-2">{quick.map((q) => <Button key={q.label} variant="outline" aria-pressed={!picking && date === q.date} className={`px-4 text-[15px] ${!picking && date === q.date ? 'border-accent bg-soft' : ''}`} onClick={() => { setDate(q.date); setOther(false); }}>{q.label}</Button>)}<Button variant="outline" aria-pressed={picking} className={`px-4 text-[15px] ${picking ? 'border-accent bg-soft' : ''}`} onClick={() => setOther(true)}>Another day</Button></div>
          {picking && <div className="mt-2"><Field label="Date" type="date" min={FIRST_DAY} max={LAST_DAY} value={date} required onChange={(e) => setDate(e.target.value)} hint={isRealDate(date) ? undefined : 'Pick a day in 2027.'} /></div>}
        </div>
        <Field label="Note (optional)" value={note} maxLength={80} onChange={(e) => setNote(e.target.value)} />
        <div className="sticky bottom-0 flex justify-between gap-2.5 bg-sheet py-2">
          {entry ? <Button variant="danger" onClick={remove}>Delete</Button> : <span />}
          <Button type="submit" disabled={!cents || !category || !isRealDate(date)}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}
