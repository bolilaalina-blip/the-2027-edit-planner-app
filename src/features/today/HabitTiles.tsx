import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { SectionTitle } from '@/components/PageTitle';
import { Sheet } from '@/components/Sheet';
import { Button, Field } from '@/components/ui';
import { DayPicker } from '@/features/tasks/TaskSheet';
import { deviceToday, type ISODate } from '@/lib/dates';
import { award } from '@/lib/growth';
import { HABIT_ICONS, newId, type Habit } from '@/lib/model';
import { habitsOn } from '@/lib/tasks';
import { dayIn, update, useData } from '@/state/store';
import { toast } from '@/state/ui';

const NAMES: Record<Habit['icon'], string> = { drop: 'Drop', walk: 'Steps', book: 'Book', sun: 'Sun', leaf: 'Leaf', wellbeing: 'Heart', notes: 'Page', moon: 'Moon' };
const NONE: string[] = [];

export function toggleHabit(id: string, date: ISODate, done: boolean) {
  update((d) => {
    const day = dayIn(d, date);
    day.habits = day.habits.filter((x) => x !== id);
    if (!done) return;
    day.habits.push(id);
    award(d, { source: 'habit', id, date, due: habitsOn(d.habits, date).length }, deviceToday());
  });
}

export function HabitTiles({ date }: { date: ISODate }) {
  const habits = habitsOn(useData((d) => d.habits), date);
  const done = useData((d) => d.days[date]?.habits) ?? NONE;
  const [editing, setEditing] = useState<Habit | 'new' | null>(null);
  const [managing, setManaging] = useState(false);
  return (
    <section>
      <div className="flex items-center justify-between"><SectionTitle>Habits</SectionTitle>{habits.length > 0 && <Button variant="quiet" className="-mr-3 px-3 text-[15px]" aria-pressed={managing} onClick={() => setManaging(!managing)}>{managing ? 'Done' : 'Edit'}</Button>}</div>
      <div className="grid grid-cols-3 gap-2.5">
        {habits.map((h) => (
          <button key={h.id} type="button" {...(managing ? { 'aria-label': `Edit ${h.name}` } : { role: 'checkbox', 'aria-checked': done.includes(h.id) })} onClick={() => (managing ? setEditing(h) : toggleHabit(h.id, date, !done.includes(h.id)))} className={`grid min-h-22 content-center justify-items-center gap-1.5 rounded-card bg-paper px-2 py-3 text-center shadow-card transition-colors duration-150 aria-checked:bg-soft aria-checked:font-semibold ${managing ? 'outline-2 outline-dashed outline-control' : ''}`}>
            <Icon name={h.icon} size={26} /><span className="w-full leading-tight break-words">{h.name}</span>
          </button>
        ))}
        <button type="button" onClick={() => setEditing('new')} className="grid min-h-22 content-center justify-items-center gap-1.5 rounded-card border-2 border-dashed border-control px-2 text-center text-muted hover:bg-paper"><Icon name="plus" /><span className="leading-tight">{habits.length ? 'Add' : 'Add a habit'}</span></button>
      </div>
      {editing && <HabitSheet habit={editing === 'new' ? undefined : editing} date={date} onClose={() => setEditing(null)} />}
    </section>
  );
}

function HabitSheet({ habit, date, onClose }: { habit?: Habit; date: ISODate; onClose: () => void }) {
  const [name, setName] = useState(habit?.name ?? '');
  const [icon, setIcon] = useState<Habit['icon']>(habit?.icon ?? 'leaf');
  const [days, setDays] = useState(habit?.days ?? [0, 1, 2, 3, 4, 5, 6]);
  const save = () => {
    update((d) => {
      const h = d.habits.find((x) => x.id === habit?.id);
      if (h) Object.assign(h, { name: name.trim(), icon, days });
      else d.habits.push({ id: newId(), name: name.trim(), icon, days, startedOn: date });
    });
    onClose();
  };
  const stop = () => {
    const id = habit!.id;
    update((d) => { d.habits.find((x) => x.id === id)!.archivedOn = date; });
    toast('Habit stopped. Its history stays.', () => update((d) => { delete d.habits.find((x) => x.id === id)?.archivedOn; }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={habit ? 'Edit habit' : 'New habit'}>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        <Field label="Habit" placeholder="Ten minutes outside" value={name} maxLength={40} required onChange={(e) => setName(e.target.value)} />
        <div role="group" aria-label="Icon" className="flex flex-wrap gap-2">
          {HABIT_ICONS.map((i) => <button key={i} type="button" aria-label={NAMES[i]} aria-pressed={icon === i} onClick={() => setIcon(i)} className="grid h-12 w-12 place-items-center rounded-control border border-control aria-pressed:border-accent aria-pressed:bg-soft"><Icon name={i} /></button>)}
        </div>
        <DayPicker days={days} onChange={setDays} />
        <div className="flex justify-between gap-2.5 pt-1">
          {habit ? <Button variant="danger" onClick={stop}>Stop from this day</Button> : <span />}
          <Button type="submit" disabled={!name.trim() || !days.length}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}
