import { holidayOn } from '@/data/holidays';
import { MONTHS, WEEKDAYS, daysInMonth, formatTime, leadingBlanks, toISO } from '@/lib/dates';
import type { AppData, Month } from '@/lib/model';
import { eventsOn, isDone, tasksOn } from '@/lib/tasks';
import { PrintSheet, Tick } from './PrintSheet';

const ROOM = 4;

export function PrintMonth({ m, month, data }: { m: number; month: Month; data: AppData }) {
  const { weekStart, holidays, timeFormat } = data.settings;
  const days = weekStart === 'mon' ? WEEKDAYS : [WEEKDAYS[6], ...WEEKDAYS.slice(0, 6)];
  const blanks = leadingBlanks(m, weekStart);
  const last = daysInMonth(m);
  const rows = Math.ceil((blanks + last) / 7);
  return (
    <PrintSheet>
      <header className="print-head">
        <h1>{MONTHS[m - 1]} <small>2027</small></h1>
        <div className="print-goal">
          <p><b>This month I want to</b> {month.goal || <span className="print-blank" />}</p>
          {month.results.map((r) => <p key={r.id}><Tick done={r.done} /> {r.text}</p>)}
        </div>
      </header>
      <table className="print-month">
        <thead><tr>{days.map((d) => <th key={d}>{d}</th>)}</tr></thead>
        <tbody>
          {Array.from({ length: rows }, (_, r) => (
            <tr key={r} style={{ height: `${146 / rows}mm` }}>
              {days.map((_, c) => {
                const d = r * 7 + c - blanks + 1;
                if (d < 1 || d > last) return <td key={c} className="print-off" />;
                const date = toISO(2027, m, d);
                const holiday = holidayOn(holidays, date);
                const lines = [
                  ...eventsOn(data.events, date).map((e) => <p key={e.id}><b>{e.title}</b></p>),
                  ...tasksOn(data.tasks, date).filter((t) => !t.repeat).map((t) => <p key={t.id}><Tick done={isDone(t, date)} /> {t.time && `${formatTime(t.time, timeFormat)} `}{t.text}</p>),
                ];
                const room = ROOM - (holiday ? 1 : 0);
                return <td key={c}><span className="print-day">{d}</span>{holiday && <p className="print-holiday">{holiday}</p>}{lines.length > room ? <>{lines.slice(0, room - 1)}<p>{lines.length - room + 1} more</p></> : lines}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </PrintSheet>
  );
}
