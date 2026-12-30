import { useState } from 'react';
import { CheckLine } from '@/components/Check';
import { Icon } from '@/components/Icon';
import { deviceToday, formatShort, formatTime, type ISODate } from '@/lib/dates';
import { actForTask } from '@/lib/acts';
import { earn, takeBack, type CoinKey } from '@/lib/coins';
import { award } from '@/lib/growth';
import { newId, type Task } from '@/lib/model';
import { isDone } from '@/lib/tasks';
import { update, useData } from '@/state/store';
import { perform } from '@/state/ui';
import { TaskSheet } from './TaskSheet';

export function addTask(text: string, date: ISODate | null) {
  update((d) => { d.tasks.push({ id: newId(), text, date, priority: 0, doneOn: [], createdAt: Date.now() }); });
}

export function toggleTask(id: string, date: ISODate, done: boolean) {
  let text = '';
  update((d) => {
    const t = d.tasks.find((x) => x.id === id);
    if (!t) return;
    text = t.text;
    const coin: CoinKey = t.repeat ? `task:${id}:${date}` : `task:${id}`;
    t.doneOn = t.repeat ? t.doneOn.filter((x) => x !== date) : [];
    if (!done) { takeBack(d, coin); return; }
    earn(d, coin, deviceToday());
    t.doneOn.push(date);
    award(d, { source: 'task', id, date, text: t.text, createdAt: t.createdAt }, deviceToday());
  });
  if (done) perform(actForTask(text));
}

const PRIORITY = ['', 'Important', 'Must do'];

export function TaskList({ tasks, date, showDate }: { tasks: Task[]; date: ISODate; showDate?: boolean }) {
  const format = useData((d) => d.settings.timeFormat);
  const goals = useData((d) => d.goals);
  const goalOf = (step?: string) => step && goals.find((g) => g.milestones.some((m) => m.steps.some((s) => s.id === step)))?.title;
  const [open, setOpen] = useState<Task | null>(null);
  return (
    <>
      <ul className="divide-y divide-dashed divide-line">
        {tasks.map((t) => (
          <CheckLine
            key={t.id}
            text={t.text}
            done={isDone(t, date)}
            onToggle={(v) => toggleTask(t.id, date, v)}
            onOpen={() => setOpen(t)}
            meta={(t.time || t.priority || t.repeat || goalOf(t.step) || (showDate && t.date)) ? (
              <>
                {t.priority > 0 && <span className={t.priority === 2 ? 'font-semibold text-accent' : 'font-semibold'}>{PRIORITY[t.priority]}</span>}
                {showDate && t.date && <span>{formatShort(t.date)}</span>}
                {t.time && <span>{formatTime(t.time, format)}</span>}
                {t.repeat && <span className="flex items-center gap-1"><Icon name="repeat" size={14} />Repeats</span>}
                {goalOf(t.step) && <span className="flex min-w-0 items-center gap-1"><Icon name="goals" size={14} /><span className="truncate">{goalOf(t.step)}</span></span>}
              </>
            ) : undefined}
          />
        ))}
      </ul>
      {open && <TaskSheet task={open} onClose={() => setOpen(null)} />}
    </>
  );
}
