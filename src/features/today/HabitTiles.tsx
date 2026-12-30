import type { CSSProperties } from 'react';
import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Picture } from '@/components/Picture';
import { SectionTitle } from '@/components/PageTitle';
import { Button } from '@/components/ui';
import { HabitSheet } from '@/features/habits/HabitSheet';
import { Worth } from '@/features/room/Coins';
import { deviceToday, type ISODate } from '@/lib/dates';
import { actForHabit } from '@/lib/acts';
import { earn, takeBack } from '@/lib/coins';
import { award } from '@/lib/growth';
import type { Habit } from '@/lib/model';
import { justFull } from '@/lib/punch';
import { dueWeight, habitsOn } from '@/lib/tasks';
import { dayIn, update, useData, useStore } from '@/state/store';
import { perform, toast } from '@/state/ui';

const NONE: string[] = [];

/** The habit's drawing on a disc of its own colour. */
export const HabitPicture = ({ habit, size = 44 }: { habit: Pick<Habit, 'icon' | 'color'>; size?: number }) => <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: `color-mix(in srgb, var(--h-${habit.color}) 14%, var(--paper))`, '--tone': `var(--h-${habit.color})` } as CSSProperties}><Picture name={habit.icon} size={size * 0.68} /></span>;

export function toggleHabit(id: string, date: ISODate, done: boolean) {
  const before = useStore.getState().data;
  update((d) => {
    const day = dayIn(d, date);
    day.habits = day.habits.filter((x) => x !== id);
    if (!done) { takeBack(d, `habit:${id}:${date}`); return; }
    earn(d, `habit:${id}:${date}`, deviceToday());
    day.habits.push(id);
    award(d, { source: 'habit', id, date, due: dueWeight(habitsOn(d.habits, date)) }, deviceToday());
  });
  if (!done) return;
  const { data } = useStore.getState();
  perform(actForHabit(data.habits.find((h) => h.id === id)));
  const [card] = justFull(before, data);
  if (card) toast(`${card.name}: the card is full. ${card.treat ? `${card.treat} is` : 'A treat is'} waiting.`);
}

export function HabitTiles({ date }: { date: ISODate }) {
  const habits = habitsOn(useData((d) => d.habits), date);
  const done = useData((d) => d.days[date]?.habits) ?? NONE;
  const [editing, setEditing] = useState<Habit | 'new' | null>(null);
  const [managing, setManaging] = useState(false);
  return (
    <section>
      <div className="flex items-center justify-between gap-3"><SectionTitle aside={habits.length > 0 && <Worth of="habit" />}>Habits</SectionTitle>{habits.length > 0 && <Button variant="quiet" className="-mr-3 px-3 text-[15px]" aria-pressed={managing} onClick={() => setManaging(!managing)}>{managing ? 'Done' : 'Edit'}</Button>}</div>
      <div className="grid grid-cols-3 gap-2.5">
        {habits.map((h) => (
          <button key={h.id} type="button" {...(managing ? { 'aria-label': `Edit ${h.name}` } : { role: 'checkbox', 'aria-checked': done.includes(h.id) })} onClick={() => (managing ? setEditing(h) : toggleHabit(h.id, date, !done.includes(h.id)))} className={`grid min-h-22 content-center justify-items-center gap-1.5 rounded-card bg-paper px-2 py-3 text-center shadow-card transition-colors duration-150 aria-checked:bg-soft aria-checked:font-semibold ${managing ? 'outline-2 outline-dashed outline-control' : ''}`}>
            <HabitPicture habit={h} /><span className="w-full leading-tight break-words">{h.name}</span>{h.reminder && <span className="w-full text-[13px] leading-tight font-normal break-words">{h.reminder}</span>}
          </button>
        ))}
        <button type="button" onClick={() => setEditing('new')} className="grid min-h-22 content-center justify-items-center gap-1.5 rounded-card border-2 border-dashed border-control px-2 text-center text-muted hover:bg-paper"><Icon name="plus" /><span className="leading-tight">{habits.length ? 'Add' : 'Add a habit'}</span></button>
      </div>
      {editing && <HabitSheet habit={editing === 'new' ? undefined : editing} date={date} onClose={() => setEditing(null)} />}
    </section>
  );
}
