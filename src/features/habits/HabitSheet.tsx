import { useState } from 'react';
import { Picture } from '@/components/Picture';
import { Sheet } from '@/components/Sheet';
import { Button, Field, IconButton, Segmented } from '@/components/ui';
import { DayPicker } from '@/features/tasks/TaskSheet';
import type { ISODate } from '@/lib/dates';
import { HABIT_COLORS, HABIT_ICONS, newId, type Habit } from '@/lib/model';
import { update } from '@/state/store';
import { toast } from '@/state/ui';

const ICON_NAMES: Record<Habit['icon'], string> = { drop: 'Drop', walk: 'Steps', book: 'Book', sun: 'Sun', leaf: 'Leaf', wellbeing: 'Heart', notes: 'Page', moon: 'Moon' };
const ALL = [0, 1, 2, 3, 4, 5, 6];

export function HabitSheet({ habit, date, onClose }: { habit?: Habit; date: ISODate; onClose: () => void }) {
  const [name, setName] = useState(habit?.name ?? '');
  const [icon, setIcon] = useState<Habit['icon']>(habit?.icon ?? 'leaf');
  const [color, setColor] = useState<Habit['color']>(habit?.color ?? 'rose');
  const [often, setOften] = useState<'daily' | 'days' | 'times'>(habit?.perWeek ? 'times' : habit && habit.days.length < 7 ? 'days' : 'daily');
  const [days, setDays] = useState(habit?.days ?? ALL);
  const [times, setTimes] = useState(habit?.perWeek ?? 3);
  const [reminder, setReminder] = useState(habit?.reminder ?? '');

  const save = () => {
    const next = { name: name.trim(), icon, color, days: often === 'days' ? [...days].sort() : ALL, perWeek: often === 'times' ? times : undefined, reminder: reminder.trim() || undefined };
    update((d) => {
      const h = d.habits.find((x) => x.id === habit?.id);
      if (h) Object.assign(h, next);
      else d.habits.push({ id: newId(), startedOn: date, ...next });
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
        <Segmented label="How often" value={often} onChange={setOften} options={[{ id: 'daily', label: 'Daily' }, { id: 'days', label: 'Set days' }, { id: 'times', label: 'Per week' }]} />
        {often === 'days' && <DayPicker days={days} onChange={setDays} />}
        {often === 'times' && (
          <div role="group" aria-label="Times a week" className="flex items-center justify-between rounded-control bg-bg p-1.5">
            <IconButton label="Fewer times" icon="minus" disabled={times <= 1} onClick={() => setTimes(times - 1)} />
            <p aria-live="polite"><span className="font-display text-2xl">{times}</span> {times === 1 ? 'time' : 'times'} a week</p>
            <IconButton label="More times" icon="plus" disabled={times >= 6} onClick={() => setTimes(times + 1)} />
          </div>
        )}
        <div role="group" aria-label="Icon" className="grid grid-cols-4 gap-1.5 md:grid-cols-8">
          {HABIT_ICONS.map((i) => <button key={i} type="button" aria-label={ICON_NAMES[i]} aria-pressed={icon === i} onClick={() => setIcon(i)} className="grid h-12 place-items-center rounded-control border border-transparent aria-pressed:border-control aria-pressed:bg-soft"><Picture name={i} size={30} /></button>)}
        </div>
        <div role="group" aria-label="Colour" className="flex justify-between">
          {HABIT_COLORS.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={color === c} onClick={() => setColor(c)} className="grid h-11 w-11 place-items-center rounded-full border-2 border-transparent aria-pressed:border-ink"><span className="h-8 w-8 rounded-full" style={{ background: `var(--h-${c})` }} /></button>)}
        </div>
        <Field label="A note to yourself (optional)" placeholder="After lunch" value={reminder} maxLength={60} onChange={(e) => setReminder(e.target.value)} />
        <div className="flex justify-between gap-2.5 pt-1">
          {habit ? <Button variant="danger" onClick={stop}>Stop from this day</Button> : <span />}
          <Button type="submit" disabled={!name.trim() || (often === 'days' && !days.length)}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}
