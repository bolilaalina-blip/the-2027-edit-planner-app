import { useState } from 'react';
import { Progress } from '@/components/garden/Progress';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Button, Card, Field } from '@/components/ui';
import { FIRST_DAY, LAST_DAY, MONTHS, clampToYear, formatShort, isRealDate, parts, type ISODate } from '@/lib/dates';
import { addToJar, formatMoney, leftOf, monthlyFor, parseMoney, savedIn, typed } from '@/lib/money';
import { newId, type Debt, type Jar } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';
import { Amount } from './Amount';

type Open = { kind: 'jar'; jar?: Jar } | { kind: 'add'; jar: Jar } | { kind: 'debt'; debt?: Debt } | { kind: 'pay'; debt: Debt };

export function Savings({ today }: { today: ISODate }) {
  const { jars, debts } = useData((d) => d.money);
  const cur = useData((d) => d.settings.currency);
  const [open, setOpen] = useState<Open | null>(null);
  const day = clampToYear(today);
  const close = () => setOpen(null);
  return (
    <div className="space-y-7">
      <section aria-labelledby="jars">
        <div className="mb-3 flex items-center justify-between gap-3"><h2 id="jars" className="font-display text-[24px]">Savings jars</h2><Button onClick={() => setOpen({ kind: 'jar' })}><Icon name="plus" size={18} />New jar</Button></div>
        {jars.length ? (
          <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            {jars.map((j) => {
              const saved = savedIn(j);
              const each = monthlyFor(j, day);
              return (
                <li key={j.id} className="flex gap-4 rounded-card bg-paper p-4 shadow-card">
                  <JarArt share={j.target ? saved / j.target : saved > 0 ? 0.5 : 0} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <h3 className="font-display text-xl leading-tight break-words">{j.name}</h3>
                    <p className="mt-1"><span className="font-semibold">{formatMoney(saved, cur)}</span>{j.target && <span className="text-muted"> of {formatMoney(j.target, cur)}</span>}</p>
                    <p className="text-sm text-muted">{j.doneOn ? 'Full. Well done.' : each ? `${formatMoney(each, cur)} a month fills it by ${parts(j.deadline!).d} ${MONTHS[parts(j.deadline!).m - 1]}` : j.target ? `${formatMoney(Math.max(0, j.target - saved), cur)} to go` : 'No goal, just growing'}</p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-3"><Button variant="outline" className="px-4 text-[15px]" onClick={() => setOpen({ kind: 'add', jar: j })}>Add<span className="sr-only"> to {j.name}</span></Button><Button variant="quiet" className="px-3 text-[15px]" onClick={() => setOpen({ kind: 'jar', jar: j })}>Edit<span className="sr-only"> {j.name}</span></Button></div>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <p className="rounded-card bg-paper p-4 text-muted shadow-card">A trip, a rainy day, a good coat. Give it a jar and a name.</p>}
      </section>
      <Card title="Debt, getting smaller" aside={<Button variant="quiet" className="-mr-3 px-3 text-[15px]" onClick={() => setOpen({ kind: 'debt' })}>Add</Button>}>
        {debts.length ? (
          <ul className="divide-y divide-dashed divide-line">
            {debts.map((x) => {
              const left = Math.max(0, leftOf(x));
              const months = x.payment ? Math.ceil(left / x.payment) : 0;
              return (
                <li key={x.id} className="py-3">
                  <div className="flex items-baseline justify-between gap-3"><h3 className="min-w-0 font-medium break-words">{x.name}</h3><p className="shrink-0"><span className="font-semibold">{formatMoney(left, cur)}</span> <span className="text-muted">left</span></p></div>
                  <div className="my-2"><Progress label={`${x.name}: paid back`} value={x.start - left} max={x.start} /></div>
                  <div className="flex flex-wrap items-center justify-between gap-x-3"><p className="text-sm text-muted">{left === 0 ? 'Paid off. That is done.' : `${Math.floor(((x.start - left) / x.start) * 100)}% paid back${months ? `, about ${months} more ${months === 1 ? 'payment' : 'payments'}` : ''}`}</p><div className="flex">{left > 0 && <Button variant="outline" className="px-4 text-[15px]" onClick={() => setOpen({ kind: 'pay', debt: x })}>Payment<span className="sr-only"> for {x.name}</span></Button>}<Button variant="quiet" className="px-3 text-[15px]" onClick={() => setOpen({ kind: 'debt', debt: x })}>Edit<span className="sr-only"> {x.name}</span></Button></div></div>
                </li>
              );
            })}
          </ul>
        ) : <p className="text-muted">Optional. Write down a balance and watch it shrink.</p>}
      </Card>
      {open?.kind === 'jar' && <JarSheet jar={open.jar} onClose={close} />}
      {open?.kind === 'debt' && <DebtSheet debt={open.debt} onClose={close} />}
      {open?.kind === 'add' && <MoveSheet title={open.jar.name} start={day} out onClose={close} onSave={(cents, date) => {
        const id = newId();
        let full = false;
        update((d) => { full = addToJar(d, open.jar.id, cents, date, id); });
        const j = open.jar;
        toast(full ? `${j.name} is full. It is in your Hall of Wins.` : cents > 0 ? 'In the jar' : 'Taken out', () => update((d) => { const x = d.money.jars.find((y) => y.id === j.id); if (!x) return; x.adds = x.adds.filter((a) => a.id !== id); if (full) { delete x.doneOn; d.vision.wins = d.vision.wins.filter((w) => w.id !== j.id); } }));
      }} max={savedIn(open.jar)} />}
      {open?.kind === 'pay' && <MoveSheet title={open.debt.name} start={day} amount={open.debt.payment && Math.min(open.debt.payment, leftOf(open.debt))} onClose={close} onSave={(cents, date) => {
        const id = newId();
        const x = open.debt;
        update((d) => { d.money.debts.find((y) => y.id === x.id)?.pays.push({ id, cents, date }); });
        toast(cents >= leftOf(x) ? `${x.name} is paid off` : 'Payment saved', () => update((d) => { const y = d.money.debts.find((z) => z.id === x.id); if (y) y.pays = y.pays.filter((p) => p.id !== id); }));
      }} />}
    </div>
  );
}

/** A glass jar that fills from the bottom. */
function JarArt({ share }: { share: number }) {
  const h = 84 * Math.max(0, Math.min(1, share));
  return (
    <svg width="84" height="118" viewBox="0 0 84 118" aria-hidden="true" className="shrink-0">
      <clipPath id="jar-shape"><path d="M14 30C8 34 7 40 7 46v54q0 12 12 12h46q12 0 12-12V46c0-6-1-12-7-16z" /></clipPath>
      <g clipPath="url(#jar-shape)"><rect x="7" y="28" width="70" height="86" fill="var(--bg)" />{h > 0 && <><path d={`M7 ${113 - h}q17-5 35 0t35 0v90H7z`} fill="var(--m-save)" className="transition-[d] duration-300" /><path d={`M16 ${121 - h}v90`} stroke="var(--paper)" strokeWidth="3" opacity="0.35" /></>}</g>
      <path d="M14 30C8 34 7 40 7 46v54q0 12 12 12h46q12 0 12-12V46c0-6-1-12-7-16z" fill="none" stroke="var(--control)" strokeWidth="2" />
      <rect x="11" y="12" width="62" height="17" rx="5" fill="var(--pot)" /><path d="M15 18h54M15 23h54" stroke="var(--pot-2)" strokeWidth="1.500" />
    </svg>
  );
}

function MoveSheet({ title, start, amount: first, out, max = 0, onSave, onClose }: { title: string; start: ISODate; amount?: number; out?: boolean; max?: number; onSave: (cents: number, date: ISODate) => void; onClose: () => void }) {
  const [amount, setAmount] = useState(typed(first));
  const [date, setDate] = useState(start);
  const cents = parseMoney(amount);
  const ok = cents && isRealDate(date);
  return (
    <Sheet open onClose={onClose} title={title}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (ok) { onSave(cents, date); onClose(); } }}>
        <Amount label="Amount" big autoFocus value={amount} onChange={setAmount} bad={amount.trim() !== '' && !cents} />
        <Field label="Date" type="date" min={FIRST_DAY} max={LAST_DAY} value={date} required onChange={(e) => setDate(e.target.value)} />
        <div className="flex justify-between gap-2.5 pt-1">{out && max > 0 ? <Button variant="outline" disabled={!ok || cents > max} onClick={() => { onSave(-cents!, date); onClose(); }}>Take out</Button> : <span />}<Button type="submit" disabled={!ok}>{out ? 'Put in' : 'Save'}</Button></div>
      </form>
    </Sheet>
  );
}

function JarSheet({ jar, onClose }: { jar?: Jar; onClose: () => void }) {
  const [name, setName] = useState(jar?.name ?? '');
  const [target, setTarget] = useState(typed(jar?.target));
  const [start, setStart] = useState(typed(jar?.start));
  const [deadline, setDeadline] = useState(jar?.deadline ?? '');
  const goal = parseMoney(target);
  const had = parseMoney(start);
  const badDate = deadline !== '' && !isRealDate(deadline);
  const save = () => {
    update((d) => {
      const j = d.money.jars.find((x) => x.id === jar?.id) ?? d.money.jars[d.money.jars.push({ id: newId(), name: '', start: 0, adds: [] }) - 1]!;
      j.name = name.trim();
      j.start = had ?? 0;
      if (goal) j.target = goal; else delete j.target;
      if (deadline) j.deadline = deadline; else delete j.deadline;
      // A higher goal opens the jar again.
      if (j.doneOn && j.target && savedIn(j) < j.target) { delete j.doneOn; d.vision.wins = d.vision.wins.filter((w) => w.id !== j.id); }
    });
    onClose();
  };
  const remove = () => { update((d) => { d.money.jars = d.money.jars.filter((x) => x.id !== jar!.id); }); toast('Jar deleted', () => update((d) => { d.money.jars.push(jar!); })); onClose(); };
  return (
    <Sheet open onClose={onClose} title={jar ? 'Edit jar' : 'New jar'}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Field label="What is it for?" value={name} maxLength={40} required placeholder="A week by the sea" onChange={(e) => setName(e.target.value)} />
        <Amount label="Goal (optional)" value={target} onChange={setTarget} bad={target.trim() !== '' && !goal} />
        <Amount label="Already saved before 2027 (optional)" value={start} onChange={setStart} bad={!['', '0'].includes(start.trim()) && !had} />
        <Field label="Ready by (optional)" type="date" min={FIRST_DAY} max={LAST_DAY} value={deadline} onChange={(e) => setDeadline(e.target.value)} hint={badDate ? 'Pick a day in 2027.' : undefined} />
        {jar && jar.adds.length > 0 && <details><summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">History</summary><History list={jar.adds} /></details>}
        <div className="flex justify-between gap-2.5 pt-1">{jar ? <Button variant="danger" onClick={remove}>Delete</Button> : <span />}<Button type="submit" disabled={!name.trim() || badDate || (target.trim() !== '' && !goal)}>Save</Button></div>
      </form>
    </Sheet>
  );
}

function DebtSheet({ debt, onClose }: { debt?: Debt; onClose: () => void }) {
  const [name, setName] = useState(debt?.name ?? '');
  const [start, setStart] = useState(typed(debt?.start));
  const [payment, setPayment] = useState(typed(debt?.payment));
  const all = parseMoney(start);
  const each = parseMoney(payment);
  const save = () => {
    update((d) => {
      const x = d.money.debts.find((y) => y.id === debt?.id) ?? d.money.debts[d.money.debts.push({ id: newId(), name: '', start: 0, pays: [] }) - 1]!;
      x.name = name.trim();
      x.start = all!;
      if (each) x.payment = each; else delete x.payment;
    });
    onClose();
  };
  const remove = () => { update((d) => { d.money.debts = d.money.debts.filter((x) => x.id !== debt!.id); }); toast('Debt deleted', () => update((d) => { d.money.debts.push(debt!); })); onClose(); };
  return (
    <Sheet open onClose={onClose} title={debt ? 'Edit debt' : 'New debt'}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Field label="Name" value={name} maxLength={40} required onChange={(e) => setName(e.target.value)} />
        <Amount label={debt ? 'Balance at the start' : 'Balance today'} value={start} onChange={setStart} bad={start.trim() !== '' && !all} />
        <Amount label="Usual payment (optional)" value={payment} onChange={setPayment} bad={payment.trim() !== '' && !each} />
        {debt && debt.pays.length > 0 && <details><summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">Payments</summary><History list={debt.pays} /></details>}
        <div className="flex justify-between gap-2.5 pt-1">{debt ? <Button variant="danger" onClick={remove}>Delete</Button> : <span />}<Button type="submit" disabled={!name.trim() || !all}>Save</Button></div>
      </form>
    </Sheet>
  );
}

function History({ list }: { list: Jar['adds'] }) {
  const cur = useData((d) => d.settings.currency);
  return <ul className="divide-y divide-dashed divide-line">{[...list].sort((a, b) => b.date.localeCompare(a.date)).map((x) => <li key={x.id} className="flex min-h-10 items-center justify-between"><span className="text-muted">{formatShort(x.date)}</span>{formatMoney(x.cents, cur)}</li>)}</ul>;
}
