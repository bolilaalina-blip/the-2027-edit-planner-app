import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { SectionTitle } from '@/components/SectionTitle';
import { Button } from '@/components/ui';
import { HabitSheet } from '@/features/habits/HabitSheet';
import { deviceToday, type ISODate } from '@/lib/dates';
import { award } from '@/lib/growth';
import type { Habit } from '@/lib/model';
import { dueWeight, habitsOn } from '@/lib/tasks';
import { dayIn, update, useData } from '@/state/store';

const NONE: string[] = [];

export function toggleHabit(id: string, date: ISODate, done: boolean) {
  update((d) => {
    const day = dayIn(d, date);
    day.habits = day.habits.filter((x) => x !== id);
    if (!done) return;
    day.habits.push(id);
    award(d, { source: 'habit', id, date, due: dueWeight(habitsOn(d.habits, date)) }, deviceToday());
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
            <span style={{ color: `var(--h-${h.color})` }}><Icon name={h.icon} size={26} /></span><span className="w-full leading-tight break-words">{h.name}</span>{h.reminder && <span className="w-full text-[13px] leading-tight font-normal break-words">{h.reminder}</span>}
          </button>
        ))}
        <button type="button" onClick={() => setEditing('new')} className="grid min-h-22 content-center justify-items-center gap-1.5 rounded-card border-2 border-dashed border-control px-2 text-center text-muted hover:bg-paper"><Icon name="plus" /><span className="leading-tight">{habits.length ? 'Add' : 'Add a habit'}</span></button>
      </div>
      {editing && <HabitSheet habit={editing === 'new' ? undefined : editing} date={date} onClose={() => setEditing(null)} />}
    </section>
  );
}
