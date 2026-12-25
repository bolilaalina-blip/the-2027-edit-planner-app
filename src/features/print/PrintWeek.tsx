import { holidayOn } from '@/data/holidays';
import { MONTHS, WEEKDAYS, formatTime, inYear, parts, weekday, type ISODate } from '@/lib/dates';
import type { AppData, Week } from '@/lib/model';
import { eventsOn, habitsOn, isDone, tasksOn } from '@/lib/tasks';
import { PrintLines, PrintSheet, Tick } from './PrintSheet';

/** Seven boxes and one for notes. Empty room is ruled, so the page also works with a pen. */
export function PrintWeek({ title, over, dates, week, data }: { title: string; over: string; dates: ISODate[]; week: Week; data: AppData }) {
  const { holidays, timeFormat, hidden } = data.settings;
  return (
    <PrintSheet>
      <header className="print-head">
        <h1>{title} <small>{over}</small></h1>
        <div className="print-goal"><p><b>Weekly focus</b> {week.focus || <span className="print-blank" />}</p></div>
      </header>
      <div className="print-week">
        {dates.map((date) => {
          const { d, m } = parts(date);
          const head = <h2>{WEEKDAYS[weekday(date)]} <span>{d} {MONTHS[m - 1]!.slice(0, 3)}</span></h2>;
          if (!inYear(date)) return <section key={date} className="print-off">{head}</section>;
          const day = data.days[date];
          const holiday = holidayOn(holidays, date);
          const top = day?.top3.filter((p) => p.text.trim()) ?? [];
          const events = eventsOn(data.events, date);
          const tasks = tasksOn(data.tasks, date);
          const habits = hidden.includes('habits') ? [] : habitsOn(data.habits, date);
          const free = 9 - (holiday ? 1 : 0) - events.length - top.length - tasks.length;
          return (
            <section key={date}>
              {head}
              {holiday && <p className="print-holiday">{holiday}</p>}
              {events.map((e) => <p key={e.id}><b>{e.title}</b></p>)}
              {top.map((p) => <p key={p.id}><Tick done={p.done} /> <b>{p.text}</b></p>)}
              {tasks.map((t) => <p key={t.id}><Tick done={isDone(t, date)} /> {t.time && `${formatTime(t.time, timeFormat)} `}{t.text}</p>)}
              {Array.from({ length: Math.max(0, free) }, (_, i) => <div key={i} className="print-line" />)}
              {habits.length > 0 && <p className="print-habits">{habits.map((h) => <span key={h.id}><Tick done={day?.habits.includes(h.id) ?? false} /> {h.name}</span>)}</p>}
            </section>
          );
        })}
        <section>
          <h2>Review</h2>
          <PrintLines title="What worked" text={week.worked} rows={2} />
          <PrintLines title="What to carry over" text={week.carry} rows={2} />
          <PrintLines title="Grateful for" text={week.grateful} rows={2} />
        </section>
      </div>
    </PrintSheet>
  );
}
