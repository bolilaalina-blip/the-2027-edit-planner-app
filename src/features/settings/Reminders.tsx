import { Button, Field, Select, Toggle } from '@/components/ui';
import { itemsOf } from '@/lib/ics';
import type { Settings } from '@/lib/model';
import { isApple } from '@/state/app';
import { update, useStore } from '@/state/store';
import { useDeviceToday } from '@/state/ui';
import { toCalendar } from './calendar';

export function Reminders() {
  const data = useStore((s) => s.data);
  const today = useDeviceToday();
  const { reminders: r, hidden } = data.settings;
  const set = (patch: Partial<Settings['reminders']>) => update((d) => { Object.assign(d.settings.reminders, patch); if (!d.settings.reminders.daily) delete d.settings.reminders.daily; });
  const items = itemsOf(data, today);
  return (
    <div className="max-w-[60ch]">
      <p>The planner makes no sound when it is closed, but your calendar can. Save one file with everything below and open it: your calendar adds the days and reminds you.</p>
      <div className="mt-3 divide-y divide-dashed divide-line">
        <Toggle label="Birthdays, trips and other dates" checked={r.dates} onChange={(dates) => set({ dates })} />
        <Toggle label="Tasks with a time" checked={r.tasks} onChange={(tasks) => set({ tasks })} />
        {!hidden.includes('letters') && <Toggle label="Letters that can be opened" checked={r.letters} onChange={(letters) => set({ letters })} />}
        {!hidden.includes('money') && <Toggle label="Subscriptions, a day before" checked={r.charges} onChange={(charges) => set({ charges })} />}
        <Toggle label="A daily minute for the planner" checked={!!r.daily} onChange={(v) => set({ daily: v ? '20:30' : undefined })} />
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {r.dates && <Select label="Remind me of dates" value={String(r.before)} onChange={(e) => set({ before: Number(e.target.value) as 0 | 1 | 7 })}><option value="0">On the day</option><option value="1">A day before</option><option value="7">A week before</option></Select>}
        {r.daily && <Field label="Daily minute at" type="time" value={r.daily} required onChange={(e) => e.target.value && set({ daily: e.target.value })} />}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2"><Button disabled={!items.length} onClick={() => void toCalendar(items)}>Save the calendar file</Button><span className="text-[15px] text-muted">{items.length ? `${items.length} ${items.length === 1 ? 'reminder' : 'reminders'} from today on` : 'Nothing to be reminded of yet.'}</span></div>
      {isApple() && <p className="mt-3 text-[15px]">On an iPhone or iPad the surest way is Mail: share the file to Mail, send it to yourself and tap it in the message.</p>}
      <p className="mt-3 text-[15px] text-muted">The file is a copy of today. After changes in the planner, save it again. What you deleted here, delete in your calendar, too.</p>
    </div>
  );
}
