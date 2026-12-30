import { useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { Check, CheckLine } from '@/components/Check';
import { Icon } from '@/components/Icon';
import { MonthBloom } from '@/components/garden/MonthBloom';
import { Button, Card, Field, IconButton, Lines, QuickAdd } from '@/components/ui';
import { holidayOn } from '@/data/holidays';
import { EPIGRAPHS } from '@/data/months';
import { EventSheet, KINDS, kindOf } from '@/features/events/EventSheet';
import { toggleStep } from '@/features/goals/actions';
import { PrintMonth } from '@/features/print/PrintMonth';
import { PlanBar } from '@/features/money/PlanBar';
import { LAST_DAY, MONTHS, WEEKDAYS, clampToYear, daysInMonth, formatShort, leadingBlanks, monthKey, parts, toISO, weekday } from '@/lib/dates';
import { stepsIn } from '@/lib/goals';
import { stageOf } from '@/lib/growth';
import { monthMoney } from '@/lib/money';
import { emptyMonth, newId, type CalendarEvent, type Month as MonthData } from '@/lib/model';
import { kindDays, openBook } from '@/lib/play';
import { completion, monthRange } from '@/lib/stats';
import { eventsOn, tasksOn } from '@/lib/tasks';
import { monthIn, update, useData, useStore } from '@/state/store';
import { showPostcard, useDeviceToday } from '@/state/ui';

const mm = (m: number) => String(m).padStart(2, '0');
const BLANK = emptyMonth();

export default function Month() {
  const { mm: param } = useParams();
  const today = useDeviceToday();
  const navigate = useNavigate();
  const settings = useData((d) => d.settings);
  const events = useData((d) => d.events);
  const tasks = useData((d) => d.tasks);
  const habits = useData((d) => d.habits);
  const everything = useStore((s) => s.data);
  const { days: made, garden: grown } = everything;
  // A missed day that became gentle pauses the habits here as well
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const allDays = useMemo(() => kindDays(openBook(everything, clampToYear(today))), [made, grown, today]);
  const garden = useData((d) => d.garden);
  const [sheet, setSheet] = useState<{ event?: CalendarEvent } | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const m = param ? Number(param) : parts(clampToYear(today)).m;
  const ok = Number.isInteger(m) && m >= 1 && m <= 12;
  const key = `2027-${mm(ok ? m : 1)}`;
  const month = useData((d) => d.months[key]) ?? BLANK;
  const data = useStore((s) => s.data);
  const money = useData((d) => d.money);
  const goals = useData((d) => d.goals);
  if (!ok) return <Navigate to="/month" replace />;

  const shown = settings.hidden.includes('habits') ? [] : habits.filter((h) => h.startedOn <= toISO(2027, m, daysInMonth(m)) && (!h.archivedOn || h.archivedOn > toISO(2027, m, 1)));

  const steps = settings.hidden.includes('goals') ? [] : stepsIn(goals, m);
  const write = (patch: Partial<MonthData>) => update((d) => { Object.assign(monthIn(d, key), patch); });
  const start = settings.weekStart;
  const days = start === 'mon' ? WEEKDAYS : [WEEKDAYS[6], ...WEEKDAYS.slice(0, 6)];
  const blanks = leadingBlanks(m, start);
  const last = daysInMonth(m);
  const go = (to: number) => to >= 1 && to <= 12 && navigate(`/month/${mm(to)}`);
  const swiped = (e: React.TouchEvent) => {
    const from = touch.current;
    touch.current = null;
    if (!from) return;
    const dx = e.changedTouches[0]!.clientX - from.x;
    const dy = e.changedTouches[0]!.clientY - from.y;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) go(m + (dx < 0 ? 1 : -1));
  };
  const listed = events.filter((e) => e.date <= toISO(2027, m, last) && (e.endDate ?? e.date) >= toISO(2027, m, 1)).sort((a, b) => a.date.localeCompare(b.date));
  const arrow = 'grid h-11 w-11 place-items-center rounded-full bg-paper shadow-card group-hover:bg-soft';

  return (
    <div key={m} className="anim-page">
      <header className="mb-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] text-muted">Month {m} of 12</p>
          <h1 className="font-display text-[40px] leading-[1.1] md:text-[56px]">{MONTHS[m - 1]}</h1>
          <p className="mt-1.5 max-w-[34ch] text-[17px] text-muted">{EPIGRAPHS[m - 1]}</p>
        </div>
        {settings.bloom && <div className="w-28 shrink-0 md:w-36 [&_svg]:h-auto [&_svg]:w-full text-center"><MonthBloom key={key} month={key} stage={stageOf(garden, key)} />{stageOf(garden, key) === 5 && <button type="button" onClick={() => showPostcard(key)} className="min-h-11 rounded-full px-2 text-[15px] font-semibold text-accent hover:bg-soft hover:text-ink">Postcard</button>}</div>}
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[minmax(0,1fr)_290px] lg:gap-6">
        <div>
          <div className="touch-pan-y" onTouchStart={(e) => { touch.current = { x: e.touches[0]!.clientX, y: e.touches[0]!.clientY }; }} onTouchEnd={swiped}>
            <Card className="px-1! md:px-4!">
              <table className="w-full table-fixed border-separate border-spacing-x-0 border-spacing-y-0.5 md:border-spacing-0.5">
                <caption className="sr-only">{MONTHS[m - 1]} 2027</caption>
                <thead><tr>{days.map((w) => <th key={w} scope="col" className="pb-1 text-center text-[13px] font-medium text-muted"><abbr title={w} className="no-underline">{w!.slice(0, 3)}</abbr></th>)}</tr></thead>
                <tbody>
                  {Array.from({ length: Math.ceil((blanks + last) / 7) }, (_, r) => (
                    <tr key={r}>
                      {days.map((_, c) => {
                        const d = r * 7 + c - blanks + 1;
                        if (d < 1 || d > last) return <td key={c} />;
                        const date = toISO(2027, m, d);
                        const ev = eventsOn(events, date);
                        const holiday = holidayOn(settings.holidays, date);
                        const open = tasksOn(tasks, date).length;
                        const says = [formatShort(date), holiday, ...ev.map((e) => e.title), open ? `${open} ${open === 1 ? 'task' : 'tasks'}` : ''].filter(Boolean).join(', ');
                        return (
                          <td key={c} className="p-0">
                            <Link to={`/day/${date}`} aria-current={date === today ? 'date' : undefined} className={`relative flex h-15 flex-col items-center gap-0.5 overflow-hidden rounded-control p-1 hover:bg-soft md:h-23 md:items-stretch md:p-1.5 ${weekday(date) > 4 || holiday ? 'bg-soft/50' : 'bg-bg/70'}`}>
                              <span className="sr-only">{says}</span>
                              <span aria-hidden="true" className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-lg ${date === today ? 'bg-accent text-on-accent' : holiday ? 'text-accent' : ''}`}>{d}</span>
                              <span aria-hidden="true" className="flex gap-1 md:hidden">{ev.slice(0, 3).map((e) => <span key={e.id} className="h-1.5 w-1.5 rounded-full" style={{ background: kindOf(e.kind).dot }} />)}{open > 0 && <span className="h-1.5 w-1.5 rounded-full border border-control" />}</span>
                              <span aria-hidden="true" className="hidden text-[13px] leading-snug md:block">
                                {holiday && <span className="block truncate text-accent">{holiday}</span>}
                                {ev.slice(0, 2).map((e) => <span key={e.id} className="flex items-center gap-1"><span className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: kindOf(e.kind).dot }} /><span className="truncate">{e.title}</span></span>)}
                                {ev.length > 2 ? <span className="text-muted">{ev.length - 2} more</span> : open > 0 && !(holiday && ev.length > 1) && <span className="text-muted">{open} {open === 1 ? 'task' : 'tasks'}</span>}
                              </span>
                            </Link>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
          <nav aria-label="Change month" className="flex-wrap mt-4 flex items-center justify-between gap-2">
            {m > 1 ? <Link to={`/month/${mm(m - 1)}`} className="group flex items-center gap-3"><span className={arrow}><Icon name="left" size={20} /></span>{MONTHS[m - 2]}</Link> : <span />}
            <Button variant="quiet" className="px-4 text-[15px]" onClick={() => print()}><Icon name="print" size={18} />Print</Button>
            {m < 12 && <Link to={`/month/${mm(m + 1)}`} className="group flex items-center gap-3">{MONTHS[m]}<span className={arrow}><Icon name="right" size={20} /></span></Link>}
            {m === 12 && <span className="w-11" />}
          </nav>
        </div>

        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-5">
          <Card title="Month goal">
            <Field label="This month I want to" maxLength={140} value={month.goal} onChange={(e) => write({ goal: e.target.value })} />
            <h3 className="mt-4 text-[15px] font-medium">Three key results</h3>
            <ul className="divide-y divide-dashed divide-line">
              {month.results.map((r, i) => (
                <li key={r.id} className="flex min-h-12 items-center gap-1">
                  <input value={r.text} aria-label={`Key result ${i + 1}`} maxLength={140} onChange={(e) => write({ results: month.results.map((x) => (x.id === r.id ? { ...x, text: e.target.value } : x)) })} className={`min-h-11 min-w-0 flex-1 rounded-control bg-transparent text-base text-ellipsis ${r.done ? 'text-muted line-through' : ''}`} />
                  <IconButton label={`Delete ${r.text}`} icon="close" className="text-muted" onClick={() => write({ results: month.results.filter((x) => x.id !== r.id) })} />
                  <Check label={r.text} done={r.done} onToggle={(done) => write({ results: month.results.map((x) => (x.id === r.id ? { ...x, done } : x)) })} />
                </li>
              ))}
            </ul>
            {month.results.length < 3 && <QuickAdd label="Add a key result" onAdd={(text) => write({ results: [...month.results, { id: newId(), text, done: false }] })} />}
          </Card>
          <Card title="Dates" aside={<Button variant="quiet" className="-mr-3 px-3 text-[15px]" onClick={() => setSheet({})}>Add a date</Button>}>
            {listed.length ? (
              <ul className="divide-y divide-dashed divide-line">
                {listed.map((e) => <li key={e.id}><button type="button" onClick={() => setSheet({ event: e })} className="flex min-h-12 w-full items-center gap-3 rounded-control text-left"><span style={{ color: kindOf(e.kind).dot }}><Icon name={kindOf(e.kind).icon} size={20} /></span><span className="min-w-0 flex-1 break-words">{e.title}</span><span className="shrink-0 text-sm text-muted">{formatShort(e.date).slice(4)}</span></button></li>)}
              </ul>
            ) : <p className="text-muted">No dates yet. {KINDS.slice(0, 3).map((k) => `${k.label}s`).join(', ')} go here.</p>}
          </Card>
        </div>
      </div>

      {!(settings.hidden.includes('money') && !steps.length) && (
        <div className="mt-5 grid items-start gap-5 md:grid-cols-2 lg:mt-6 lg:gap-6">
          {!settings.hidden.includes('money') && <Card title="Month budget" aside={<Link to={`/money/${mm(m)}`} className="-mr-2 flex min-h-11 items-center rounded-full px-3 text-[15px] font-semibold text-accent hover:bg-soft hover:text-ink">Open money</Link>}><PlanBar month={key} spent={monthMoney(money, key, today).spent} /></Card>}
          {steps.length > 0 && <Card title="Steps this month" aside={<Link to="/goals" className="-mr-2 flex min-h-11 items-center rounded-full px-3 text-[15px] font-semibold text-accent hover:bg-soft hover:text-ink">Open goals</Link>}><ul className="divide-y divide-dashed divide-line">{steps.map(({ goal, step }) => <CheckLine key={step.id} text={step.text} meta={goal.title} done={!!step.doneOn} onToggle={(v) => toggleStep(goal.id, step.id, v)} />)}</ul></Card>}
        </div>
      )}

      {shown.length > 0 && (
        <Card title="Habits this month" className="mt-5 lg:mt-6" aside={<Link to="/habits" className="-mr-2 flex min-h-11 items-center rounded-full px-3 text-[15px] font-semibold text-accent hover:bg-soft hover:text-ink">Open habits</Link>}>
          <ul className="grid gap-x-8 md:grid-cols-2">
            {shown.map((h) => {
              const v = completion(h, allDays, ...monthRange(m), clampToYear(today));
              return <li key={h.id} className="grid min-h-12 grid-cols-[20px_minmax(0,1fr)_56px_auto] items-center gap-2.5 md:grid-cols-[20px_minmax(0,1fr)_110px_52px]"><span style={{ color: `var(--h-${h.color})` }}><Icon name={h.icon} size={20} /></span><span className="truncate">{h.name}</span><span aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-line"><span className="block h-full rounded-full" style={{ width: `${(v ?? 0) * 100}%`, background: `var(--h-${h.color})` }} /></span><span className="text-right text-sm text-muted">{v === null ? 'Not yet' : `${Math.round(v * 100)}%`}</span></li>;
            })}
          </ul>
        </Card>
      )}

      <Card title="Monthly reset" className="mt-5 lg:mt-6">
        <div className="grid gap-5 md:grid-cols-3">
          <Lines label="Wins" rows={3} value={month.wins} onChange={(e) => write({ wins: e.target.value })} />
          <Lines label="Lessons" rows={3} value={month.lessons} onChange={(e) => write({ lessons: e.target.value })} />
          <Lines label="What I am changing" rows={3} value={month.changing} onChange={(e) => write({ changing: e.target.value })} />
        </div>
      </Card>
      <PrintMonth m={m} month={month} data={data} />
      {sheet && <EventSheet event={sheet.event} date={monthKey(today) === key && today <= LAST_DAY ? today : toISO(2027, m, 1)} onClose={() => setSheet(null)} />}
    </div>
  );
}
