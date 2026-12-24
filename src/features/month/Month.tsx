import { Link, Navigate, useParams } from 'react-router';
import { usePrefs } from '@/app/prefs';
import { Bloom } from '@/components/bloom/Bloom';
import { Icon } from '@/components/Icon';
import { Card } from '@/components/ui';
import { EPIGRAPHS } from '@/data/months';
import { MONTHS, WEEKDAYS, daysInMonth, deviceToday, leadingBlanks, parts, plannerToday, toISO, weekday } from '@/lib/dates';

const mm = (m: number) => String(m).padStart(2, '0');

export default function Month() {
  const { mm: param } = useParams();
  const weekStart = usePrefs((s) => s.weekStart);
  const m = param ? Number(param) : parts(plannerToday()).m;
  if (!(Number.isInteger(m) && m >= 1 && m <= 12)) return <Navigate to="/month" replace />;
  const days = weekStart === 'mon' ? WEEKDAYS : [WEEKDAYS[6], ...WEEKDAYS.slice(0, 6)];
  const today = deviceToday();
  const arrow = 'grid h-11 w-11 place-items-center rounded-full bg-paper shadow-card hover:bg-soft';

  return (
    <>
      <header className="mb-5 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[15px] text-muted">Month {m} of 12</p>
          <h1 className="font-display text-[40px] leading-[1.1] md:text-[56px]">{MONTHS[m - 1]}</h1>
          <p className="mt-1.5 max-w-[34ch] text-[17px] text-muted">{EPIGRAPHS[m - 1]}</p>
        </div>
        <div className="w-20 shrink-0 md:w-28 [&_svg]:h-auto [&_svg]:w-full"><Bloom stage={0} label="This month’s flower, still a seed" /></div>
      </header>

      <Card className="px-2 md:px-5">
        <table className="w-full table-fixed border-separate border-spacing-[3px]">
          <caption className="sr-only">{MONTHS[m - 1]} 2027</caption>
          <thead>
            <tr>{days.map((w) => <th key={w} scope="col" className="pb-1 text-center text-[13px] font-medium text-muted"><abbr title={w} className="no-underline">{w!.slice(0, 3)}</abbr></th>)}</tr>
          </thead>
          <tbody>
            {Array.from({ length: Math.ceil((leadingBlanks(m, weekStart) + daysInMonth(m)) / 7) }, (_, r) => (
              <tr key={r}>
                {days.map((_, c) => {
                  const d = r * 7 + c - leadingBlanks(m, weekStart) + 1;
                  if (d < 1 || d > daysInMonth(m)) return <td key={c} />;
                  const date = toISO(2027, m, d);
                  return (
                    <td key={c} className={`h-14 rounded-control p-1 text-center align-top md:h-21 md:p-2 md:text-left ${weekday(date) > 4 ? 'bg-soft/45' : 'bg-bg/70'}`}>
                      <span aria-current={date === today ? 'date' : undefined} className={`inline-grid h-8 w-8 place-items-center rounded-full font-display text-lg md:text-xl ${date === today ? 'bg-accent text-on-accent' : ''}`}>{d}</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </Card>

      <nav aria-label="Change month" className="mt-4 flex items-center justify-between">
        {m > 1 ? <Link to={`/month/${mm(m - 1)}`} className="flex items-center gap-3"><span className={arrow}><Icon name="left" size={20} /></span>{MONTHS[m - 2]}</Link> : <span />}
        {m < 12 && <Link to={`/month/${mm(m + 1)}`} className="flex items-center gap-3">{MONTHS[m]}<span className={arrow}><Icon name="right" size={20} /></span></Link>}
      </nav>
    </>
  );
}
