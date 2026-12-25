import { useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button, Field, Segmented, Select } from '@/components/ui';
import { FIRST_DAY, LAST_DAY, WEEKDAYS, isRealDate, weekday } from '@/lib/dates';
import type { Task } from '@/lib/model';
import { update } from '@/state/store';
import { toast } from '@/state/ui';

type Repeat = 'none' | 'daily' | 'days' | 'weekly' | 'monthly';

export function TaskSheet({ task, onClose }: { task: Task; onClose: () => void }) {
  const [text, setText] = useState(task.text);
  const [date, setDate] = useState(task.date ?? '');
  const [time, setTime] = useState(task.time ?? '');
  const [priority, setPriority] = useState(String(task.priority) as '0' | '1' | '2');
  const [repeat, setRepeat] = useState<Repeat>(task.repeat?.kind ?? 'none');
  const [days, setDays] = useState<number[]>(task.repeat?.days ?? [0, 1, 2, 3, 4]);
  const [until, setUntil] = useState(task.repeat?.until ?? '');
  const badDate = date !== '' && !isRealDate(date);
  const badUntil = until !== '' && (!isRealDate(until) || until < date);

  const save = () => {
    update((d) => {
      const t = d.tasks.find((x) => x.id === task.id);
      if (!t) return;
      t.text = text.trim();
      t.priority = Number(priority) as Task['priority'];
      if (t.date !== (date || null) && !t.repeat) t.doneOn = t.doneOn.length && date ? [date] : [];
      t.date = date || null;
      if (date && time) t.time = time; else delete t.time;
      if (date && repeat !== 'none') t.repeat = { kind: repeat, ...(repeat === 'days' && { days: [...days].sort() }), ...(until && { until }) };
      else delete t.repeat;
    });
    onClose();
  };
  const remove = () => {
    update((d) => { d.tasks = d.tasks.filter((x) => x.id !== task.id); });
    toast('Task deleted', () => update((d) => { d.tasks.push(task); }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title="Task">
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        <Field label="Task" value={text} maxLength={200} required onChange={(e) => setText(e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Date" type="date" min={FIRST_DAY} max={LAST_DAY} value={date} onChange={(e) => setDate(e.target.value)} hint={badDate ? 'Pick a day in 2027.' : date ? undefined : 'No date: kept in Later.'} />
          <Field label="Time" type="time" value={time} disabled={!date} onChange={(e) => setTime(e.target.value)} />
        </div>
        <Segmented label="Priority" value={priority} onChange={setPriority} options={[{ id: '0', label: 'Normal' }, { id: '1', label: 'Important' }, { id: '2', label: 'Must do' }]} />
        {date && !badDate && (
          <>
            <Select label="Repeat" value={repeat} onChange={(e) => setRepeat(e.target.value as Repeat)}>
              <option value="none">Does not repeat</option>
              <option value="daily">Every day</option>
              <option value="days">On chosen days</option>
              <option value="weekly">Every {WEEKDAYS[weekday(date)]}</option>
              <option value="monthly">Every month on this day</option>
            </Select>
            {repeat === 'days' && <DayPicker days={days} onChange={setDays} />}
            {repeat !== 'none' && <Field label="Until (optional)" type="date" min={date} max={LAST_DAY} value={until} onChange={(e) => setUntil(e.target.value)} hint={badUntil ? 'Pick a day after the start.' : undefined} />}
          </>
        )}
        <div className="flex justify-between gap-2.5 pt-1">
          <Button variant="danger" onClick={remove}>{task.repeat ? 'Delete all repeats' : 'Delete'}</Button>
          <Button type="submit" disabled={!text.trim() || badDate || badUntil || (repeat === 'days' && !days.length)}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}

export function DayPicker({ days, onChange }: { days: number[]; onChange: (d: number[]) => void }) {
  return (
    <div role="group" aria-label="Days of the week" className="flex gap-0.5 md:gap-1">
      {WEEKDAYS.map((w, i) => (
        <button key={w} type="button" aria-label={w} aria-pressed={days.includes(i)} onClick={() => onChange(days.includes(i) ? days.filter((x) => x !== i) : [...days, i])} className="min-h-11 min-w-0 flex-1 rounded-control border border-control text-sm aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-on-accent">{w.slice(0, 2)}</button>
      ))}
    </div>
  );
}
