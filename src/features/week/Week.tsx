import { useEffect, useRef } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { Banner, goToField } from '@/components/Banner';
import { CheckLine } from '@/components/Check';
import { Icon } from '@/components/Icon';
import { Button, Card, Field, Lines, QuickAdd } from '@/components/ui';
import { holidayOn } from '@/data/holidays';
import { kindOf } from '@/features/events/EventSheet';
import { PrintWeek } from '@/features/print/PrintWeek';
import { TaskList, addTask } from '@/features/tasks/TaskList';
import { toggleHabit } from '@/features/today/HabitTiles';
import { toggleTop } from '@/features/today/TopThree';
import { FIRST_DAY, LAST_DAY, MONTHS, WEEKDAYS, addDays, clampToYear, deviceToday, inYear, isRealDate, isoWeek, parts, weekDates, weekKey, weekday, type ISODate } from '@/lib/dates';
import { award, weekAwardId } from '@/lib/growth';
import { emptyWeek, type AppData, type Week as WeekData } from '@/lib/model';
import { eventsOn, habitsOn, isDone, moveUnfinished, tasksOn } from '@/lib/tasks';
import { update, useData, useStore, weekIn } from '@/state/store';
import { toast, useDeviceToday } from '@/state/ui';

const BLANK = emptyWeek();

export default function Week() {
  const { date: param } = useParams();
  const today = clampToYear(useDeviceToday());
  const start = useData((d) => d.settings.weekStart);
  const strip = useRef<HTMLOListElement>(null);
  const valid = !param || isRealDate(param);
  const dates = weekDates(valid && param ? param : today, start);
  const key = weekKey(dates[0]!, start);
  const week = useData((d) => d.weeks[key]) ?? BLANK;
  const data = useStore((s) => s.data);

  // On a phone the strip opens on today.
  useEffect(() => {
    const el = strip.current?.querySelector<HTMLElement>('[data-today]');
    if (el && strip.current) strip.current.scrollLeft = el.offsetLeft - strip.current.offsetLeft - (strip.current.clientWidth - el.offsetWidth) / 2;
  }, [key]);
  if (!valid) return <Navigate to="/week" replace />;

  const write = (patch: Partial<WeekData>) => update((d) => {
    const w = weekIn(d, key);
    Object.assign(w, patch);
    if (w.worked.trim().length > 2 || w.carry.trim().length > 2 || w.grateful.trim().length > 2) {
      const now = deviceToday();
      if (dates.includes(now)) award(d, { source: 'review', id: weekAwardId(key), date: now }, now);
    }
  });
  const open = dates.filter(inYear).reduce((n, x) => n + tasksOn(data.tasks, x).filter((t) => !t.repeat && !isDone(t, x)).length + (data.days[x]?.top3.filter((p) => !p.done && p.text.trim()).length ?? 0), 0);
  const inWeek = dates.filter(inYear).flatMap((x) => [...tasksOn(data.tasks, x).map((t) => isDone(t, x)), ...(data.days[x]?.top3.filter((p) => p.text.trim()).map((p) => p.done) ?? [])]);
  const move = () => {
    const { tasks, days } = data;
    let n = 0;
    update((d) => { n = moveUnfinished(d, dates); });
    toast(`${n} moved to next week`, () => update((d) => { d.tasks = tasks; for (const x of dates) if (days[x]) d.days[x] = days[x]!; }));
  };
  const n = isoWeek(key);
  const [a, b] = [parts(clampToYear(dates[0]!)), parts(clampToYear(dates[6]!))];
  const range = a.m === b.m ? `${a.d} to ${b.d} ${MONTHS[a.m - 1]}` : `${a.d} ${MONTHS[a.m - 1]!.slice(0, 3)} to ${b.d} ${MONTHS[b.m - 1]!.slice(0, 3)}`;
  const over = n.year < 2027 ? 'The first days of the year' : `Week ${n.week} of 52`;
  const arrow = 'grid h-11 w-11 place-items-center rounded-full bg-paper shadow-card hover:bg-soft';

  return (
    <>
      <Banner
        over={over}
        line="Seven days, side by side. Leave some of them open."
        stat={inWeek.length ? { value: `${inWeek.filter(Boolean).length} of ${inWeek.length}`, label: 'done' } : { value: 0, label: 'plans so far' }}
        art="diary"
        action={<Button onClick={() => goToField(`ol[aria-label="Days"] ${dates.includes(today) ? '[data-today] ' : ''}input[aria-label="Add a task"]`)}><Icon name="plus" size={18} />Add a task</Button>}
        nav={<nav aria-label="Change week" className="flex shrink-0 gap-2">
          {dates[0]! > FIRST_DAY && <Link to={`/week/${clampToYear(addDays(dates[0]!, -7))}`} aria-label="Previous week" className={arrow}><Icon name="left" size={20} /></Link>}
          {dates[6]! < LAST_DAY && <Link to={`/week/${dates[6]! < LAST_DAY ? addDays(dates[6]!, 1) : LAST_DAY}`} aria-label="Next week" className={arrow}><Icon name="right" size={20} /></Link>}
        </nav>}
      >
        {range}
      </Banner>
      {!dates.includes(today) && <Link to="/week" className="-mt-2 mb-2 inline-flex min-h-11 items-center font-semibold text-accent hover:underline">Back to this week</Link>}

      <div className="mb-5 max-w-[640px]"><Field label="Weekly focus" placeholder="If only one thing goes well, let it be…" maxLength={140} value={week.focus} onChange={(e) => write({ focus: e.target.value })} /></div>

      <ol ref={strip} aria-label="Days" tabIndex={0} className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pt-1 pb-4 md:-mx-8 md:px-8 lg:-mx-10 lg:px-10 xl:-mx-8 xl:grid xl:grid-cols-7 xl:gap-2 xl:overflow-visible xl:px-0 min-[1600px]:-mx-28">
        {dates.map((x) => <DayColumn key={x} date={x} today={x === today} data={data} />)}
      </ol>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button variant="outline" disabled={!open} onClick={move}>Move unfinished to next week</Button>
        <span className="text-muted">{open ? `${open} still open. They can wait.` : 'Nothing left open.'}</span>
        <Button variant="quiet" className="px-4 text-[15px] md:ml-auto" onClick={() => print()}><Icon name="print" size={18} />Print the week</Button>
      </div>

      <Card title="Weekly review" className="mt-6">
        <p className="mb-3 text-muted">A few quiet minutes on Sunday.</p>
        <div className="grid gap-5 md:grid-cols-3">
          <Lines label="What worked" value={week.worked} onChange={(e) => write({ worked: e.target.value })} rows={3} />
          <Lines label="What to carry over" value={week.carry} onChange={(e) => write({ carry: e.target.value })} rows={3} />
          <Lines label="One thing I am grateful for" value={week.grateful} onChange={(e) => write({ grateful: e.target.value })} rows={3} />
        </div>
      </Card>
      <PrintWeek title={range} over={over} dates={dates} week={week} data={data} />
    </>
  );
}

function DayColumn({ date, today, data }: { date: ISODate; today: boolean; data: AppData }) {
  const card = `w-[78vw] max-w-[300px] shrink-0 snap-center rounded-card p-3 xl:w-auto xl:max-w-none ${today ? 'bg-paper shadow-card outline-2 outline-accent' : 'bg-paper shadow-card'}`;
  const head = <><span className="text-sm text-muted">{WEEKDAYS[weekday(date)]!.slice(0, 3)}</span> <span className="font-display text-2xl">{parts(date).d}</span></>;
  if (!inYear(date)) return <li className="w-28 shrink-0 snap-center rounded-card border-2 border-dashed border-line p-3 text-muted xl:w-auto">{head}<p className="text-sm">{date < FIRST_DAY ? 'Still 2026' : 'Already 2028'}</p></li>;
  const { settings, habits, days } = data;
  const holiday = holidayOn(settings.holidays, date);
  const day = days[date];
  const due = settings.hidden.includes('habits') ? [] : habitsOn(habits, date);
  return (
    <li data-today={today || undefined} className={card}>
      <Link to={`/day/${date}`} className="flex min-h-11 items-baseline gap-2 rounded-control hover:text-accent">{head}{today && <span className="ml-auto text-sm font-semibold text-accent">Today</span>}</Link>
      {holiday && <p className="mb-1 rounded-[9px] bg-soft px-2 py-1 text-sm">{holiday}</p>}
      {eventsOn(data.events, date).map((e) => <p key={e.id} className="mb-1 flex gap-1.5 rounded-[9px] bg-soft px-2 py-1 text-sm"><Icon name={kindOf(e.kind).icon} size={16} /><span className="min-w-0 break-words">{e.title}</span></p>)}
      <ul className="divide-y divide-dashed divide-line text-[15px]">{day?.top3.filter((p) => p.text.trim()).map((p) => <CheckLine key={p.id} text={p.text} meta={<span className="font-semibold text-accent">Top 3</span>} done={p.done} onToggle={(v) => toggleTop(p.id, date, v)} />)}</ul>
      <div className="text-[15px]"><TaskList tasks={tasksOn(data.tasks, date)} date={date} /></div>
      <QuickAdd label="Add a task" hint="Add" onAdd={(t) => addTask(t, date)} />
      {due.length > 0 && (
        <div role="group" aria-label="Habits" className="mt-1 flex flex-wrap border-t border-dashed border-line pt-1">
          {due.map((h) => {
            const on = day?.habits.includes(h.id) ?? false;
            return <button key={h.id} type="button" role="checkbox" aria-checked={on} aria-label={h.name} title={h.name} onClick={() => toggleHabit(h.id, date, !on)} className="grid h-11 w-11 place-items-center"><span className={`grid h-9 w-9 place-items-center rounded-full ${on ? 'bg-accent text-on-accent' : 'bg-bg text-muted'}`}><Icon name={h.icon} size={18} /></span></button>;
          })}
        </div>
      )}
    </li>
  );
}
