import { useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button, Field, Segmented } from '@/components/ui';
import { Icon, type IconName } from '@/components/Icon';
import { FIRST_DAY, LAST_DAY, isRealDate, type ISODate } from '@/lib/dates';
import { toCalendar } from '@/features/settings/calendar';
import { ofEvent } from '@/lib/ics';
import { newId, type CalendarEvent } from '@/lib/model';
import { update, useStore } from '@/state/store';
import { toast } from '@/state/ui';

export const KINDS: { id: CalendarEvent['kind']; label: string; icon: IconName; dot: string }[] = [
  { id: 'event', label: 'Event', icon: 'month', dot: 'var(--accent)' },
  { id: 'deadline', label: 'Deadline', icon: 'goals', dot: 'var(--urgent)' },
  { id: 'birthday', label: 'Birthday', icon: 'gift', dot: 'var(--petal-2)' },
  { id: 'key', label: 'Key date', icon: 'star', dot: 'var(--soon)' },
];
export const kindOf = (id: CalendarEvent['kind']) => KINDS.find((k) => k.id === id)!;

/** Opens for an existing event, or for a new one on `date`. */
export function EventSheet({ event, date: start, onClose }: { event?: CalendarEvent; date: ISODate; onClose: () => void }) {
  const [title, setTitle] = useState(event?.title ?? '');
  const [date, setDate] = useState(event?.date ?? start);
  const [endDate, setEndDate] = useState(event?.endDate ?? '');
  const [time, setTime] = useState(event?.time ?? '');
  const [kind, setKind] = useState<CalendarEvent['kind']>(event?.kind ?? 'event');
  const badDate = !isRealDate(date);
  const badEnd = kind === 'event' && endDate !== '' && (!isRealDate(endDate) || endDate < date);

  const save = () => {
    const next: CalendarEvent = { id: event?.id ?? newId(), title: title.trim(), date, kind, ...(time && kind !== 'birthday' && { time }), ...(kind === 'event' && endDate > date && { endDate }) };
    update((d) => { d.events = [...d.events.filter((e) => e.id !== next.id), next]; });
    if (!event) toast('Date added', () => remind(next), 'Remind me');
    onClose();
  };
  const remind = (e: CalendarEvent) => void toCalendar([ofEvent(e, useStore.getState().data.settings.reminders.before)], e.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'date');
  const remove = () => {
    update((d) => { d.events = d.events.filter((e) => e.id !== event!.id); });
    toast('Date deleted', () => update((d) => { d.events.push(event!); }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={event ? 'Edit date' : 'Add a date'}>
      <form onSubmit={(e) => { e.preventDefault(); save(); }} className="space-y-4">
        <Field label="Title" value={title} maxLength={120} required placeholder={kind === 'birthday' ? 'Whose birthday?' : 'What is happening?'} onChange={(e) => setTitle(e.target.value)} />
        <Segmented label="Kind" value={kind} onChange={setKind} options={KINDS} />
        <div className="grid grid-cols-2 gap-3">
          <Field label={kind === 'event' ? 'Starts' : 'Date'} type="date" min={FIRST_DAY} max={LAST_DAY} value={date} required onChange={(e) => setDate(e.target.value)} hint={badDate ? 'Pick a day in 2027.' : undefined} />
          {kind === 'event' && <Field label="Ends (optional)" type="date" min={date} max={LAST_DAY} value={endDate} onChange={(e) => setEndDate(e.target.value)} hint={badEnd ? 'Pick a day after the start.' : undefined} />}
          {kind !== 'birthday' && <Field label="Time (optional)" type="time" value={time} onChange={(e) => setTime(e.target.value)} />}
        </div>
        {event && <Button variant="quiet" className="-ml-3 px-3" onClick={() => remind(event)}><Icon name="clock" size={18} />Remind me with my calendar</Button>}
        <div className="flex justify-between gap-2.5 pt-1">
          {event ? <Button variant="danger" onClick={remove}>Delete</Button> : <span />}
          <Button type="submit" disabled={!title.trim() || badDate || badEnd}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}
