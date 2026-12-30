import { useState } from 'react';
import { PageTitle } from '@/components/PageTitle';
import { Button, Card, Field, IconButton, Lines } from '@/components/ui';
import { diffDays, parts, toISO, type ISODate } from '@/lib/dates';
import { arrived, opened, soonest, waiting } from '@/lib/letters';
import { newId, type Letter } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast, useDeviceToday } from '@/state/ui';
import { Envelope, LetterSheet, longDate } from './LetterSheet';
import { keepDraft, readDraft } from './draft';

/** The same day some months from now, or the last day of that month. */
const later = (date: ISODate, months: number) => { const { y, m, d } = parts(date); const n = m - 1 + months; const [yy, mm] = [y + Math.floor(n / 12), (n % 12) + 1]; return toISO(yy, mm, Math.min(d, new Date(Date.UTC(yy, mm, 0)).getUTCDate())); };
const away = (days: number) => (days === 1 ? 'tomorrow' : `in ${days} days`);

const LAST = '2099-12-31';

export default function Letters() {
  const today = useDeviceToday();
  const letters = useData((d) => d.letters);
  const [text, setText] = useState(readDraft);
  const [date, setDate] = useState('');
  const [reading, setReading] = useState<Letter | null>(null);
  const [sealed, setSealed] = useState('');
  const first = soonest(today);
  const good = date >= first && date <= LAST;
  const write = (t: string) => { setText(t); keepDraft(t); };
  const seal = () => {
    const id = newId();
    update((d) => { d.letters.push({ id, text: text.trim(), writtenOn: today, opensOn: date }); });
    toast(`Sealed until ${longDate(date)}`);
    write(''); setDate(''); setSealed(id);
  };
  const remove = (l: Letter) => { update((d) => { d.letters = d.letters.filter((x) => x.id !== l.id); }); toast('Letter deleted', () => update((d) => { d.letters.push(l); })); };
  const quick: [string, ISODate][] = [['In a month', later(today, 1)], ['In six months', later(today, 6)], ['In a year', later(today, 12)]];
  const [due, sleeping, read] = [arrived(letters, today), waiting(letters, today), opened(letters)];
  return (
    <>
      <PageTitle line="From you, to you.">Letters</PageTitle>
      {due.length > 0 && (
        <ul aria-label="Arrived today" className="mb-5 grid gap-3 lg:mb-6">
          {due.map((l) => <li key={l.id}><button type="button" onClick={() => setReading(l)} className="flex w-full items-center gap-4 rounded-card bg-paper p-4 text-left shadow-card hover:bg-soft/50"><Envelope size={84} /><span className="min-w-0"><span className="block font-display text-[21px] leading-tight">A letter from you has arrived</span><span className="mt-0.5 block text-[15px] text-muted">Sealed on {longDate(l.writtenOn)}. Tap to open it.</span></span></button></li>)}
        </ul>
      )}
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-6">
        <Card title="Dear me,">
          <Lines hideLabel label="Your letter" rows={8} maxLength={20000} value={text} placeholder="What do you hope is true by the time you read this?" onChange={(e) => write(e.target.value)} />
          <div className="mt-4"><Field label="Open it on" type="date" min={first} max={LAST} value={date} onChange={(e) => setDate(e.target.value)} hint={date && !good ? 'Pick a day after today.' : 'It stays sealed until then.'} /></div>
          <div className="mt-2.5 flex flex-wrap gap-2">{quick.map(([label, d]) => <button key={label} type="button" aria-pressed={date === d} onClick={() => setDate(d)} className="min-h-11 rounded-full border border-control px-3.5 text-[15px] hover:bg-soft aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent">{label}</button>)}</div>
          <Button className="mt-4 w-full" disabled={!text.trim() || !good} onClick={seal}>Seal the letter</Button>
        </Card>
        <div className="grid gap-5 lg:gap-6">
          <Card title="On their way">
            {sleeping.length ? <ul className="divide-y divide-dashed divide-line">{sleeping.map((l) => <li key={l.id} className="flex items-center gap-3 py-2.5"><span className={l.id === sealed ? 'anim-seal' : ''}><Envelope size={52} /></span><span className="min-w-0 flex-1"><span className="block">{longDate(l.opensOn)}</span><span className="block text-sm text-muted">Opens {away(diffDays(today, l.opensOn))}</span></span><IconButton label={`Delete the letter for ${longDate(l.opensOn)}`} icon="trash" className="-mr-2 text-muted" onClick={() => remove(l)} /></li>)}</ul>
              : <p className="text-muted">Sealed letters wait here. A quiet hello for a day you cannot see yet.</p>}
          </Card>
          {read.length > 0 && <Card title="Opened"><ul className="divide-y divide-dashed divide-line">{read.map((l) => <li key={l.id} className="flex items-center gap-1"><button type="button" onClick={() => setReading(l)} className="min-h-14 min-w-0 flex-1 py-2 text-left hover:text-accent"><span className="line-clamp-1 break-words">{l.text}</span><span className="block text-sm text-muted">Written on {longDate(l.writtenOn)}</span></button><IconButton label={`Delete the letter from ${longDate(l.writtenOn)}`} icon="trash" className="-mr-2 text-muted" onClick={() => remove(l)} /></li>)}</ul></Card>}
        </div>
      </div>
      {reading && <LetterSheet letter={reading} onClose={() => setReading(null)} />}
    </>
  );
}
