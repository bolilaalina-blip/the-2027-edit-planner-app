import { useState } from 'react';
import { Banner } from '@/components/Banner';
import { Icon } from '@/components/Icon';
import { Button, Card, IconButton, Segmented } from '@/components/ui';
import { HABIT_TEMPLATES } from '@/data/habitTemplates';
import { toggleHabit } from '@/features/today/HabitTiles';
import { FIRST_DAY, LAST_DAY, MONTHS, WEEKDAYS, addDays, clampToYear, formatShort, inYear, leadingBlanks, monthKey, parts, toISO, weekDates, type ISODate } from '@/lib/dates';
import { newId, type Habit } from '@/lib/model';
import { completion, gentleUsed, monthRange, streaks } from '@/lib/stats';
import { habitsOn } from '@/lib/tasks';
import { dayIn, update, useData } from '@/state/store';
import { toast, useDeviceToday } from '@/state/ui';
import { HabitSheet } from './HabitSheet';

const often = (h: Habit) => (h.perWeek ? `${h.perWeek} ${h.perWeek === 1 ? 'time' : 'times'} a week` : h.days.length === 7 ? 'Every day' : h.days.map((d) => WEEKDAYS[d]!.slice(0, 3)).join(', '));

export default function Habits() {
  const device = useDeviceToday();
  const today = clampToYear(device);
  const all = useData((d) => d.habits);
  const [view, setView] = useState<'week' | 'month'>('week');
  const [at, setAt] = useState(today);
  const start = useData((d) => d.settings.weekStart);
  const [editing, setEditing] = useState<Habit | 'new' | null>(null);
  const active = all.filter((h) => !h.archivedOn);
  const stopped = all.filter((h) => h.archivedOn);
  const due = habitsOn(active, today);
  const done = useData((d) => d.days[today]?.habits)?.filter((id) => due.some((h) => h.id === id)).length ?? 0;
  const unused = HABIT_TEMPLATES.filter((t) => !active.some((h) => h.name === t.name));

  const { m } = parts(at);
  const dates = view === 'week' ? weekDates(at, start) : Array.from({ length: parts(monthRange(m)[1]).d }, (_, i) => toISO(2027, m, i + 1));
  const go = (n: 1 | -1) => setAt(clampToYear(view === 'week' ? addDays(at, 7 * n) : toISO(2027, Math.min(12, Math.max(1, m + n)), 1)));
  const [first, last] = [clampToYear(dates[0]!), clampToYear(dates.at(-1)!)];
  const title = view === 'month' ? MONTHS[m - 1] : dates.includes(today) ? 'This week' : `${formatShort(first).slice(4)} to ${formatShort(last).slice(4)}`;

  return (
    <>
      <Banner over="Habits" line="Tap a day to mark it. Any pace is a good pace." stat={{ value: `${done} of ${due.length}`, label: 'today' }} art="flower" action={<Button onClick={() => setEditing('new')}><Icon name="plus" size={18} />New habit</Button>}>Small steps count</Banner>
      {active.length > 0 && (
        <>
          <GentleDay today={today} started={device >= FIRST_DAY} />
          <div className="mt-5 mb-4 flex flex-wrap items-end justify-between gap-3">
            <div className="flex items-center gap-1">
              <IconButton label={`Previous ${view}`} icon="left" disabled={first === FIRST_DAY} onClick={() => go(-1)} className="-ml-3" />
              <h2 aria-live="polite" className="min-w-28 text-center font-display text-[21px]">{title}</h2>
              <IconButton label={`Next ${view}`} icon="right" disabled={last === LAST_DAY} onClick={() => go(1)} />
            </div>
            <div className="w-full sm:w-56 [&_legend]:sr-only"><Segmented label="Show" value={view} onChange={setView} options={[{ id: 'week', label: 'Week' }, { id: 'month', label: 'Month' }]} /></div>
          </div>
          <ul className="grid items-start gap-4 md:grid-cols-2 lg:gap-5">
            {active.map((h) => <li key={h.id}><HabitCard h={h} dates={dates} view={view} today={today} device={device} onEdit={() => setEditing(h)} /></li>)}
          </ul>
        </>
      )}

      {unused.length > 0 && (
        <Card title={active.length ? 'Ideas' : 'Ten to start from'} className="mt-6">
          <p className="mb-2 text-muted">One or two is plenty. You can change every detail later.</p>
          <ul className="grid gap-x-8 md:grid-cols-2">
            {unused.map((t) => (
              <li key={t.name}>
                <button type="button" onClick={() => { const id = newId(); update((d) => { d.habits.push({ id, startedOn: today, ...t, days: [...t.days] }); }); toast(`${t.name}: added`, () => update((d) => { d.habits = d.habits.filter((h) => h.id !== id); })); }} className="flex min-h-14 w-full items-center gap-3 rounded-control border-b border-dashed border-line text-left hover:bg-bg">
                  <span style={{ color: `var(--h-${t.color})` }}><Icon name={t.icon} /></span>
                  <span className="min-w-0 flex-1 leading-tight"><span className="block">{t.name}</span><span className="text-sm text-muted">{often(t as Habit)}</span></span>
                  <span className="text-accent"><Icon name="plus" size={20} /></span>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {stopped.length > 0 && (
        <Card title="Stopped" className="mt-5">
          <ul className="divide-y divide-dashed divide-line">
            {stopped.map((h) => (
              <li key={h.id} className="flex min-h-13 items-center gap-2">
                <span className="min-w-0 flex-1 break-words">{h.name}</span>
                <Button variant="quiet" className="px-3 text-[15px]" onClick={() => update((d) => { delete d.habits.find((x) => x.id === h.id)!.archivedOn; })}>Bring back</Button>
                <IconButton label={`Delete ${h.name} and its history`} icon="trash" className="text-muted" onClick={() => { update((d) => { d.habits = d.habits.filter((x) => x.id !== h.id); }); toast('Habit deleted', () => update((d) => { d.habits.push(h); })); }} />
              </li>
            ))}
          </ul>
        </Card>
      )}
      {editing && <HabitSheet habit={editing === 'new' ? undefined : editing} date={today} onClose={() => setEditing(null)} />}
    </>
  );
}

function GentleDay({ today, started }: { today: ISODate; started: boolean }) {
  const days = useData((d) => d.days);
  const limit = useData((d) => d.settings.gentleDays);
  const on = days[today]?.gentle === true;
  const left = limit - gentleUsed(days, monthKey(today));
  const text = on ? 'Today is a gentle day. Your streaks are safe.' : left > 0 ? `Need a pause? ${left === 1 ? 'One gentle day' : 'Two gentle days'} left this month. Your streaks stay.` : 'Your gentle days for this month are used. Next month brings new ones.';
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-card bg-soft px-4 py-2.5">
      <p className="min-w-0 flex-[1_1_220px]">{text}</p>
      {(on || left > 0) && started && <Button variant="outline" className="border-transparent" aria-pressed={on} onClick={() => update((d) => { const day = dayIn(d, today); if (on) delete day.gentle; else day.gentle = true; })}>{on ? 'Undo' : 'Take one today'}</Button>}
    </div>
  );
}

function HabitCard({ h, dates, view, today, device, onEdit }: { h: Habit; dates: ISODate[]; view: 'week' | 'month'; today: ISODate; device: ISODate; onEdit: () => void }) {
  const days = useData((d) => d.days);
  const start = useData((d) => d.settings.weekStart);
  const s = streaks(h, days, today);
  const { m } = parts(dates.find(inYear)!);
  const week = weekDates(view === 'week' ? dates[0]! : today, start);
  const share = [
    { label: week.includes(today) ? 'This week' : 'Week', v: completion(h, days, week[0]!, week[6]!, today) },
    { label: MONTHS[m - 1]!, v: completion(h, days, ...monthRange(m), today) },
    { label: 'Year', v: completion(h, days, FIRST_DAY, LAST_DAY, today) },
  ];
  const heads = start === 'mon' ? WEEKDAYS : [WEEKDAYS[6]!, ...WEEKDAYS.slice(0, 6)];
  const plural = (n: number) => `${n} ${s.unit}${n === 1 ? '' : 's'}`;
  return (
    <article className="rounded-card bg-paper p-2.5 shadow-card md:p-4" style={{ '--h': `var(--h-${h.color})` } as React.CSSProperties}>
      <div className="flex items-start gap-3 px-1">
        <span className="mt-1 text-(--h)"><Icon name={h.icon} size={24} /></span>
        <div className="min-w-0 flex-1"><h3 className="font-display text-[19px] leading-snug break-words">{h.name}</h3><p className="text-sm text-muted">{often(h)}{h.reminder && ` · ${h.reminder}`}</p></div>
        <Button variant="quiet" className="-mt-1 -mr-1 px-3 text-[15px]" aria-label={`Edit ${h.name}`} onClick={onEdit}>Edit</Button>
      </div>
      <div className="mt-2 grid grid-cols-7">
        {heads.map((w) => <span key={w} aria-hidden="true" className="text-center text-[13px] text-muted">{w!.slice(0, view === 'week' ? 3 : 1)}</span>)}
        {view === 'month' && Array.from({ length: leadingBlanks(m, start) }, (_, i) => <span key={`b${i}`} />)}
        {dates.map((d) => {
          if (!inYear(d)) return <span key={d} />;
          const done = days[d]?.habits.includes(h.id) ?? false;
          const gentle = days[d]?.gentle;
          const due = habitsOn([h], d).length > 0;
          const off = !done && (d > (device < FIRST_DAY ? FIRST_DAY : today) || !due);
          return (
            <button key={d} type="button" role="checkbox" aria-checked={done} aria-label={`${formatShort(d)}${gentle ? ', gentle day' : ''}`} disabled={off} onClick={() => toggleHabit(h.id, d, !done)} className="grid h-11 place-items-center">
              <span className={`grid h-9 w-9 place-items-center rounded-full text-sm ${done ? 'bg-(--h) text-on-accent shadow-[inset_0_0_0_2px_var(--h),inset_0_0_0_3.5px_var(--paper)]' : off ? 'text-muted' : gentle ? 'bg-soft' : 'border-[1.5px] border-control'} ${d === today ? 'outline-2 outline-offset-1 outline-ink' : ''}`}>
                {done ? <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 11l4 4 8-10" /></svg> : gentle && due ? <Icon name="leaf" size={16} /> : parts(d).d}
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 px-1">{s.now ? <><strong className="font-semibold">{plural(s.now)}</strong> in a row</> : s.best ? 'Ready when you are' : 'A fresh start'}{s.best > s.now && <span className="text-muted">, best {plural(s.best)}</span>}</p>
      <dl className="mt-2 grid grid-cols-3 gap-3 px-1">
        {share.map((x) => (
          <div key={x.label}>
            <dt className="text-[13px] text-muted">{x.label}</dt>
            <dd><span className="font-semibold">{x.v === null ? 'Not yet' : `${Math.round(x.v * 100)}%`}</span><span aria-hidden="true" className="mt-0.5 block h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full bg-(--h)" style={{ width: `${(x.v ?? 0) * 100}%` }} /></span></dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
