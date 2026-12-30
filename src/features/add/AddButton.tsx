import { Suspense, lazy, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { Icon } from '@/components/Icon';
import { Picture, type PictureName } from '@/components/Picture';
import { Sheet } from '@/components/Sheet';
import { Button, Segmented } from '@/components/ui';
import { EventSheet } from '@/features/events/EventSheet';
import { LAST_DAY, addDays, clampToYear, formatShort, isRealDate, type ISODate } from '@/lib/dates';
import { newId } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast, useDeviceToday } from '@/state/ui';

const EntrySheet = lazy(() => import('@/features/money/EntrySheet').then((m) => ({ default: m.EntrySheet })));
type What = 'task' | 'money' | 'date';

/** One button on every page: a task, an expense, a date or a note in two taps. */
export function AddButton({ hidden }: { hidden: boolean }) {
  const { pathname } = useLocation();
  const [what, setWhat] = useState<What | null>(null);
  const device = useDeviceToday();
  const today = clampToYear(device);
  const day = /^\/day\/(.+)$/.exec(pathname)?.[1];
  const seen = day && isRealDate(day) ? day : today;
  const close = () => setWhat(null);
  // A note fills the page, so nothing floats over the writing
  if (hidden || /^\/library\/notes\/./.test(pathname)) return null;
  return (
    <>
      <button type="button" aria-label="Add something" aria-haspopup="dialog" onClick={() => setWhat('task')} className="no-print fixed right-4 bottom-[calc(5.5rem+env(safe-area-inset-bottom))] z-20 grid h-14 w-14 place-items-center rounded-full bg-accent text-on-accent shadow-float outline-2 outline-bg hover:brightness-110 focus-visible:outline-ink lg:right-8 lg:bottom-8"><Icon name="plus" size={28} /></button>
      {what === 'task' && <AddSheet today={today} seen={seen} onPick={setWhat} onClose={close} />}
      {what === 'date' && <EventSheet date={seen} onClose={close} />}
      {what === 'money' && <Suspense fallback={null}><EntrySheet date={seen} today={device} onClose={close} /></Suspense>}
    </>
  );
}

function AddSheet({ today, seen, onPick, onClose }: { today: ISODate; seen: ISODate; onPick: (w: What) => void; onClose: () => void }) {
  const navigate = useNavigate();
  const hidden = useData((d) => d.settings.hidden);
  const [text, setText] = useState('');
  const [date, setDate] = useState<string>(seen);
  const tomorrow = addDays(today, 1);
  const days = [
    ...(seen !== today && seen !== tomorrow ? [{ id: seen, label: formatShort(seen) }] : []),
    { id: today, label: 'Today' },
    ...(tomorrow <= LAST_DAY ? [{ id: tomorrow, label: 'Tomorrow' }] : []),
    { id: 'later', label: 'Later' },
  ];
  const add = () => {
    if (!text.trim()) return;
    const id = newId();
    update((d) => { d.tasks.push({ id, text: text.trim(), date: date === 'later' ? null : date, priority: 0, doneOn: [], createdAt: Date.now() }); });
    toast(date === 'later' ? 'Kept in Later' : date === today ? 'On today’s page' : `On the page for ${formatShort(date)}`, () => update((d) => { d.tasks = d.tasks.filter((t) => t.id !== id); }));
    onClose();
  };
  const tiles: { label: string; icon: PictureName; go: () => void }[] = [
    ...(hidden.includes('money') ? [] : [{ label: 'Expense', icon: 'money' as const, go: () => onPick('money') }]),
    { label: 'Date', icon: 'month', go: () => onPick('date') },
    ...(hidden.includes('library') ? [] : [{ label: 'Note', icon: 'notes' as const, go: () => { onClose(); void navigate('/library/notes/new'); } }]),
  ];
  return (
    <Sheet open onClose={onClose} title="Add">
      <div className="space-y-3">
        <input data-first value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) add(); }} aria-label="New task" placeholder="What would you like to do?" maxLength={200} enterKeyHint="done" className="min-h-13 w-full rounded-control border border-control bg-paper px-3.5 text-base placeholder:text-muted" />
        <div className="[&_legend]:sr-only"><Segmented label="When" value={date} onChange={setDate} options={days} /></div>
        <Button className="w-full" disabled={!text.trim()} onClick={add}>Add the task</Button>
      </div>
      <div role="group" aria-label="Something else" className="mt-4 flex gap-2.5 border-t border-dashed border-line pt-4">
        {tiles.map((t) => <button key={t.label} type="button" onClick={t.go} className="flex min-h-20 flex-1 flex-col items-center justify-center gap-1 rounded-control bg-bg hover:bg-soft"><Picture name={t.icon} size={32} />{t.label}</button>)}
      </div>
    </Sheet>
  );
}
