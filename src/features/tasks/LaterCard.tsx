import { Card, QuickAdd } from '@/components/ui';
import type { ISODate } from '@/lib/dates';
import { useData } from '@/state/store';
import { TaskList, addTask } from './TaskList';

/** Thoughts without a date. Today and Wellbeing show the same list. */
export function LaterCard({ date, title = 'Later' }: { date: ISODate; title?: string }) {
  const later = useData((d) => d.tasks).filter((t) => t.date === null && (!t.doneOn.length || t.doneOn.includes(date)));
  return (
    <Card title={title}>
      <p className="text-[15px] text-muted">Thoughts without a date. Tap one to give it a day.</p>
      <TaskList tasks={later} date={date} />
      <QuickAdd label="Get it out of your head" onAdd={(t) => addTask(t, null)} />
    </Card>
  );
}
