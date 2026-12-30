import { useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button, Field } from '@/components/ui';
import { FIRST_DAY, LAST_DAY, clampToYear, deviceToday, isRealDate, type ISODate } from '@/lib/dates';
import { earn, takeBack } from '@/lib/coins';
import { addToJar, fillOf, formatMoney, markPassed, parseMoney, savedIn, typed } from '@/lib/money';
import { newId, type Jar } from '@/lib/model';
import { play } from '@/lib/sound';
import { update, useData, useStore } from '@/state/store';
import { perform, toast } from '@/state/ui';
import { Amount } from './Amount';

const SAY = { 0.25: 'A quarter of the way', 0.5: 'Halfway there', 0.75: 'Three quarters in', 1: '' } as const;

/** Money goes in or comes out. Both are fine, and both can be undone. */
function move(jar: Jar, cents: number, date: ISODate) {
  const id = newId();
  const was = { full: false, mark: null as ReturnType<typeof markPassed> };
  update((d) => {
    const j = d.money.jars.find((x) => x.id === jar.id);
    if (!j) return;
    const before = fillOf(j);
    was.full = addToJar(d, j.id, cents, date, id);
    if (cents > 0) earn(d, `jar:${id}`, deviceToday());
    was.mark = j.target ? markPassed(before, fillOf(j)) : null;
  });
  if (cents > 0) perform('coin');
  const { full, mark } = was;
  if (useStore.getState().data.settings.sounds && cents > 0) play(mark ? 'chime' : 'coin');
  toast(full ? `${jar.name} is full. It is in your Hall of Wins.` : mark === 1 ? `${jar.name} is full again` : mark ? SAY[mark] : cents > 0 ? 'In the jar' : 'Taken out', () => update((d) => {
    const x = d.money.jars.find((y) => y.id === jar.id);
    if (!x) return;
    x.adds = x.adds.filter((a) => a.id !== id);
    takeBack(d, `jar:${id}`);
    if (full) { delete x.doneOn; d.vision.wins = d.vision.wins.filter((w) => w.id !== jar.id); }
  }));
}

export function JarMoney({ jar, onClose }: { jar: Jar; onClose: () => void }) {
  const cur = useData((d) => d.settings.currency);
  const max = savedIn(jar);
  return <MoveSheet title={jar.name} note={`In the jar now: ${formatMoney(max, cur)}`} start={clampToYear(deviceToday())} out onClose={onClose} onSave={(cents, date) => move(jar, cents, date)} max={max} />;
}

export function MoveSheet({ title, note, start, amount: first, out, max = 0, onSave, onClose }: { title: string; note?: string; start: ISODate; amount?: number; out?: boolean; max?: number; onSave: (cents: number, date: ISODate) => void; onClose: () => void }) {
  const [amount, setAmount] = useState(typed(first));
  const [date, setDate] = useState(start);
  const cents = parseMoney(amount);
  const ok = cents && isRealDate(date);
  return (
    <Sheet open onClose={onClose} title={title}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (ok) { onSave(cents, date); onClose(); } }}>
        {note && <p className="text-muted">{note}</p>}
        <Amount label="Amount" big autoFocus value={amount} onChange={setAmount} bad={amount.trim() !== '' && !cents} />
        <Field label="Date" type="date" min={FIRST_DAY} max={LAST_DAY} value={date} required onChange={(e) => setDate(e.target.value)} />
        <div className="flex justify-between gap-2.5 pt-1">{out && max > 0 ? <Button variant="outline" disabled={!ok || cents > max} onClick={() => { onSave(-cents!, date); onClose(); }}>Take out</Button> : <span />}<Button type="submit" disabled={!ok}>{out ? 'Put in' : 'Save'}</Button></div>
      </form>
    </Sheet>
  );
}
