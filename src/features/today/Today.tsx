import { BackupReminder } from '@/features/settings/Backup';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { Banner, goToField } from '@/components/Banner';
import { FlowerCard } from '@/components/FlowerCard';
import { Icon } from '@/components/Icon';
import { SectionTitle } from '@/components/SectionTitle';
import { Ring, toneFor } from '@/components/Ring';
import { Button, Card, Lines, QuickAdd } from '@/components/ui';
import { holidayOn } from '@/data/holidays';
import { EventSheet, kindOf } from '@/features/events/EventSheet';
import { TaskList, addTask } from '@/features/tasks/TaskList';
import { FIRST_DAY, LAST_DAY, MONTHS, WEEKDAYS, addDays, clampToYear, diffDays, formatShort, formatTime, isRealDate, isoWeek, parts, weekday, type ISODate } from '@/lib/dates';
import type { CalendarEvent } from '@/lib/model';
import { eventsOn, isDone, openBefore, tasksOn } from '@/lib/tasks';
import { dayIn, update, useData } from '@/state/store';
import { toast, useDeviceToday } from '@/state/ui';
import { QuestCard } from '@/features/garden/QuestCard';
import { SundayReport } from '@/features/garden/Report';
import { playOn } from '@/lib/play';
import { CheckInCard } from './CheckInCard';
import { LaterCard } from '@/features/tasks/LaterCard';
import { HabitTiles } from './HabitTiles';
import { Schedule } from './Schedule';
import { TopThree } from './TopThree';

const greeting = (h: number) => (h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');

export default function Today() {
  const { date: param } = useParams();
  const deviceDate = useDeviceToday();
  const today = clampToYear(deviceDate);
  if (param && !isRealDate(param)) return <Navigate to="/today" replace />;
  return <DayPage key={param ?? today} date={param ?? today} today={today} deviceDate={deviceDate} />;
}

function DayPage({ date, today, deviceDate }: { date: ISODate; today: ISODate; deviceDate: ISODate }) {
  const settings = useData((d) => d.settings);
  const tasks = useData((d) => d.tasks);
  const events = useData((d) => d.events);
  const line = useData((d) => d.days[date]?.line) ?? '';
  const top = useData((d) => d.days[date]?.top3)?.filter((p) => p.text.trim()) ?? [];
  const [sheet, setSheet] = useState<{ event?: CalendarEvent } | null>(null);
  const { d, m } = parts(date);
  const isToday = date === today;
  const wk = isoWeek(date);

  const here = eventsOn(events, date);
  const holiday = holidayOn(settings.holidays, date);
  const plans = tasksOn(tasks, date);
  const all = top.length + plans.length;
  const ready = top.filter((p) => p.done).length + plans.filter((t) => isDone(t, date)).length;
  const early = isToday ? openBefore(tasks, date) : [];
  const coming = [1, 2, 3, 4, 5, 6, 7]
    .map((n) => addDays(date, n))
    .filter((x) => x <= LAST_DAY)
    .flatMap((x) => [...(holidayOn(settings.holidays, x) ? [{ key: `h${x}`, name: holidayOn(settings.holidays, x)!, date: x, event: undefined }] : []), ...events.filter((e) => e.date === x).map((e) => ({ key: e.id, name: e.title, date: x, event: e }))]);

  const bringOver = () => {
    const before = early.filter((t) => !t.doneOn.length).map((t) => [t.id, t.date] as const);
    update((x) => { for (const [id] of before) x.tasks.find((t) => t.id === id)!.date = date; });
    toast('Moved to today', () => update((x) => { for (const [id, was] of before) { const t = x.tasks.find((y) => y.id === id); if (t) t.date = was; } }));
  };
  const arrow = 'grid h-11 w-11 place-items-center rounded-full bg-paper shadow-card hover:bg-soft';

  return (
    <>
      <Banner
        over={`${isToday ? `${WEEKDAYS[weekday(date)]} ${d} ${MONTHS[m - 1]}` : MONTHS[m - 1]}${wk.year < 2027 ? '' : `, week ${wk.week}`}`}
        line={isToday ? 'Pick what matters. The rest can wait.' : 'One page, one day.'}
        stat={all ? { value: `${ready} of ${all}`, label: 'done' } : { value: 0, label: 'plans so far' }}
        art="morning"
        action={<Button onClick={() => goToField('input[aria-label="Add a task"]')}><Icon name="plus" size={18} />Add a task</Button>}
        nav={(
          <nav aria-label="Change day" className="flex shrink-0 gap-2">
            {date > FIRST_DAY && <Link to={`/day/${addDays(date, -1)}`} aria-label="Previous day" className={arrow}><Icon name="left" size={20} /></Link>}
            {date < LAST_DAY && <Link to={`/day/${addDays(date, 1)}`} aria-label="Next day" className={arrow}><Icon name="right" size={20} /></Link>}
          </nav>
        )}
      >
        {isToday ? `${greeting(new Date().getHours())}${settings.name.trim() ? `, ${settings.name.trim()}` : ''}` : `${WEEKDAYS[weekday(date)]} ${d}`}
      </Banner>
      {!isToday && <Link to="/today" className="-mt-2 mb-3 inline-flex min-h-11 items-center font-semibold text-accent hover:underline">Back to today</Link>}
      {isToday && deviceDate < FIRST_DAY && <p className="mb-5 rounded-control bg-soft px-4 py-3">Your year opens in {diffDays(deviceDate, FIRST_DAY)} {diffDays(deviceDate, FIRST_DAY) === 1 ? 'day' : 'days'}. Until then, plan ahead and take your time.</p>}
      {isToday && deviceDate > LAST_DAY && <p className="mb-5 rounded-control bg-soft px-4 py-3">Your 2027 is complete. Look back whenever you like.</p>}

      <div className="grid items-start gap-5 md:grid-cols-2 lg:gap-6">
        <div className="grid gap-5 lg:gap-6">
          {settings.bloom && <FlowerCard date={date} />}
          {(here.length > 0 || holiday) && (
            <ul aria-label="On this day" className="grid gap-2">
              {holiday && <li className="flex min-h-11 items-center gap-3 rounded-control bg-soft px-4"><Icon name="sun" size={20} />{holiday}</li>}
              {here.map((e) => <li key={e.id}><button type="button" onClick={() => setSheet({ event: e })} className="flex min-h-11 w-full items-center gap-3 rounded-control bg-soft px-4 py-2 text-left"><Icon name={kindOf(e.kind).icon} size={20} /><span className="min-w-0 flex-1 break-words">{e.title}</span>{e.time && <span className="text-sm">{formatTime(e.time, settings.timeFormat)}</span>}</button></li>)}
            </ul>
          )}
          <TopThree date={date} title={date === deviceDate ? 'Top 3 today' : 'Top 3'} />
          <Card title="Tasks">
            <TaskList tasks={plans} date={date} />
            <QuickAdd label="Add a task" onAdd={(t) => addTask(t, date)} />
            {early.length > 0 && (
              <div className="mt-2 rounded-control bg-bg px-3 py-2">
                <div className="flex items-center justify-between gap-2"><h3 className="font-medium">From earlier</h3><Button variant="quiet" className="-mr-2 px-3 text-[15px]" onClick={bringOver}>Move to today</Button></div>
                <TaskList tasks={early} date={date} showDate />
              </div>
            )}
          </Card>
          <Schedule date={date} />
        </div>

        <div className="grid gap-5 lg:gap-6">
          {isToday && <BackupReminder today={deviceDate} />}
          {isToday && deviceDate >= '2027-12-01' && !settings.hidden.includes('goals') && <Link to="/goals/reviews/year" className="flex items-center gap-3 rounded-card bg-soft p-4 hover:brightness-97"><span className="min-w-0 flex-1"><span className="block font-display text-[21px]">Look back at 2027</span><span className="block text-[15px]">Eight gentle questions for the end of the year.</span></span><Icon name="right" size={20} /></Link>}
          {isToday && playOn(settings) && <><SundayReport today={deviceDate} /><QuestCard today={deviceDate} /></>}
          {!settings.hidden.includes('habits') && <HabitTiles date={date} />}
          {!settings.hidden.includes('wellbeing') && <CheckInCard date={date} />}
          <section>
            <div className="flex items-center justify-between"><SectionTitle>Coming up</SectionTitle><Button variant="quiet" className="-mr-3 px-3 text-[15px]" onClick={() => setSheet({})}>Add a date</Button></div>
            {coming.length ? (
              <ul className="grid gap-2.5">
                {coming.map((c) => {
                  const days = diffDays(date, c.date);
                  const body = <><Ring days={days} span={8} size={40} /><span className="min-w-0 flex-1"><span className="block font-medium break-words">{c.name}</span><span className="text-sm text-muted">{formatShort(c.date)}{c.event?.time && `, ${formatTime(c.event.time, settings.timeFormat)}`}</span></span><span className="text-right leading-none"><span className="font-display text-2xl" style={{ color: toneFor(days) }}>{days}</span><span className="block text-[13px] text-muted">{days === 1 ? 'day' : 'days'}</span></span></>;
                  const cls = 'flex w-full items-center gap-3 rounded-card bg-paper px-4 py-2.5 text-left shadow-card';
                  return <li key={c.key}>{c.event ? <button type="button" className={cls} onClick={() => setSheet({ event: c.event })}>{body}</button> : <div className={cls}>{body}</div>}</li>;
                })}
              </ul>
            ) : <p className="rounded-card bg-paper px-4 py-3.5 text-muted shadow-card">Nothing in the next seven days. Birthdays, trips and deadlines will show up here.</p>}
          </section>
          <LaterCard date={date} />
          <Card title="One line about today"><Lines hideLabel label="One line about today" rows={2} placeholder="Small is fine." value={line} onChange={(e) => update((x) => { dayIn(x, date).line = e.target.value; })} /></Card>
        </div>
      </div>
      {sheet && <EventSheet event={sheet.event} date={date} onClose={() => setSheet(null)} />}
    </>
  );
}
