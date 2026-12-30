import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { CheckLine } from '@/components/Check';
import { Progress } from '@/components/garden/Progress';
import { Icon } from '@/components/Icon';
import { Picture } from '@/components/Picture';
import { Button, QuickAdd } from '@/components/ui';
import { dreamOf } from '@/data/dreams';
import { VisionPhotos } from '@/features/goals/VisionPhotos';
import { LetterSheet, longDate } from '@/features/letters/LetterSheet';
import { JarMoney } from '@/features/money/MoneyMoves';
import { TaskList, addTask } from '@/features/tasks/TaskList';
import { toggleHabit } from '@/features/today/HabitTiles';
import { actForRitual } from '@/lib/acts';
import { careOn, momentOf, setMoment } from '@/lib/care';
import { deviceToday, type ISODate } from '@/lib/dates';
import { arrived, waiting } from '@/lib/letters';
import type { Jar, Letter } from '@/lib/model';
import { formatMoney, savedIn } from '@/lib/money';
import { habitsOn, tasksOn } from '@/lib/tasks';
import { update, useData } from '@/state/store';
import { perform } from '@/state/ui';
import { Mirror } from './Mirror';
import type { SPOTS, SpotId } from './spots';

const Empty = ({ children }: { children: ReactNode }) => <p className="text-muted">{children}</p>;
const LIST = 'divide-y divide-dashed divide-line';

function Habits({ date }: { date: ISODate }) {
  const habits = habitsOn(useData((d) => d.habits), date);
  const done = useData((d) => d.days[date]?.habits);
  if (!habits.length) return <Empty>Plant the first one. Something small is perfect.</Empty>;
  return <ul className={LIST}>{habits.map((h) => <CheckLine key={h.id} text={h.name} done={!!done?.includes(h.id)} onToggle={(v) => toggleHabit(h.id, date, v)} />)}</ul>;
}

function Tasks({ date }: { date: ISODate }) {
  const tasks = useData((d) => d.tasks);
  return <><TaskList tasks={tasksOn(tasks, date)} date={date} /><QuickAdd label="Add a task from the desk" hint="Add a task" onAdd={(t) => addTask(t, date)} /></>;
}

function Books() {
  const books = useData((d) => d.library.books);
  const reading = books.filter((b) => b.status === 'reading');
  const read = books.filter((b) => b.status === 'finished').length;
  return (
    <>
      {reading.length ? <ul className={LIST}>{reading.slice(0, 4).map((b) => <li key={b.id} className="py-2.5"><p className="break-words">{b.title}</p><p className="mb-1.5 text-sm text-muted">{b.author ? `${b.author}, ` : ''}{b.percent}%</p><Progress label={b.title} value={b.percent} max={100} /></li>)}</ul> : <Empty>No book open right now.</Empty>}
      {read > 0 && <p className="mt-2 text-[15px] text-muted">{read} {read === 1 ? 'book' : 'books'} finished this year.</p>}
    </>
  );
}

function Savings() {
  const { jars } = useData((d) => d.money);
  const cur = useData((d) => d.settings.currency);
  const [adding, setAdding] = useState<Jar | null>(null);
  if (!jars.length) return <Empty>What would you love to save for? Start a jar.</Empty>;
  return (
    <>
      <ul className={LIST}>
        {jars.slice(0, 5).map((j) => {
          const saved = savedIn(j);
          return (
            <li key={j.id} className="py-2.5">
              <p className="flex items-baseline justify-between gap-3"><span className="min-w-0 break-words">{j.name}</span><span className="shrink-0 text-sm text-muted">{formatMoney(saved, cur)}{j.target ? ` of ${formatMoney(j.target, cur)}` : ''}</span></p>
              {!!j.target && <div className="mt-1.5"><Progress label={j.name} value={Math.min(saved, j.target)} max={j.target} /></div>}
              <div className="mt-1 -mb-1 flex flex-wrap items-center justify-between gap-x-3">
                <Button variant="quiet" className="-ml-3 px-3 text-[15px]" onClick={() => setAdding(j)}><Icon name="plus" size={17} />Add money<span className="sr-only"> to {j.name}</span></Button>
                {j.doneOn && <span className="inline-flex items-center gap-1.5 text-sm text-muted"><Picture name={dreamOf(j.dream).picture} size={24} />In your room</span>}
              </div>
            </li>
          );
        })}
      </ul>
      {adding && <JarMoney jar={adding} onClose={() => setAdding(null)} />}
    </>
  );
}

function Vision() {
  const { words, intention } = useData((d) => d.vision);
  const own = words.filter((w) => w.trim());
  return <>{!own.length && !intention.trim() && <Empty>Three words for 2027 and what you are making room for.</Empty>}{own.length > 0 && <p className="font-display text-[25px] leading-tight break-words text-accent">{own.join(', ')}</p>}{intention.trim() && <p className="mt-1.5 line-clamp-5 break-words">{intention}</p>}<div className="mt-3"><VisionPhotos small /></div></>;
}

function Care() {
  const care = useData((d) => d.care);
  const today = deviceToday();
  const day = careOn(care, today);
  if (!care.rituals.length) return <Empty>Your tray is empty. Add something you love.</Empty>;
  return <ul className={LIST}>{care.rituals.slice(0, 6).map((r) => <CheckLine key={r.id} text={r.name} done={momentOf(day, r.id) === 'done'} onToggle={(v) => { update((d) => setMoment(d, r.id, today, v ? 'done' : 'idle')); if (v) perform(actForRitual(r)); }} />)}</ul>;
}

function Mail() {
  const letters = useData((d) => d.letters);
  const today = deviceToday();
  const [reading, setReading] = useState<Letter | null>(null);
  const [due, sleeping] = [arrived(letters, today), waiting(letters, today)];
  return (
    <>
      {due.length > 0 ? <><p>A letter from you has arrived. You sealed it on {longDate(due[0]!.writtenOn)}.</p><Button className="mt-3" onClick={() => setReading(due[0]!)}>Open it</Button></>
        : sleeping.length ? <p>{sleeping.length === 1 ? 'One letter is' : `${sleeping.length} letters are`} on the way. The next one opens on {longDate(sleeping[0]!.opensOn)}.</p>
          : <Empty>Write to the you of a later day. It stays sealed until then.</Empty>}
      {reading && <LetterSheet letter={reading} onClose={() => setReading(null)} />}
    </>
  );
}

const INSIDE: Record<SpotId, (p: { date: ISODate; onFace: (close: boolean) => void }) => ReactNode> = { mirror: Mirror, planter: Habits, desk: Tasks, shelf: Books, jar: Savings, board: Vision, armchair: Care, letter: Mail };

export function RoomPanel({ spot, date, onFace }: { spot: (typeof SPOTS)[number]; date: ISODate; onFace: (close: boolean) => void }) {
  const Inside = INSIDE[spot.id];
  return (
    <div key={spot.id} className="anim-page">
      <h2 className="mb-1 font-display text-[23px]">{spot.name}</h2>
      <Inside date={date} onFace={onFace} />
      {spot.path && <Link to={spot.path} className="mt-2 -ml-1 inline-flex min-h-11 items-center gap-1.5 rounded-full px-1 font-semibold text-accent hover:underline">{spot.id === 'desk' ? 'See the whole week' : spot.id === 'letter' ? 'Write a letter' : `Open ${spot.name.toLowerCase()}`}<Icon name="right" size={18} /></Link>}
    </div>
  );
}
