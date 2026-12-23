import { Link, Navigate, useParams } from 'react-router';
import { usePrefs } from '@/app/prefs';
import { Icon } from '@/components/Icon';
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
  const turn = 'flex min-h-11 items-center gap-1 text-[15px] hover:text-accent';

  return (
    <>
      <div className="flex items-start gap-4 md:gap-8">
        <span aria-hidden="true" className="font-display text-[112px] leading-[0.8] tracking-[-0.05em] text-accent md:text-[210px]">{mm(m)}</span>
        <div className="min-w-0 pt-1 md:pt-4">
          <h1 className="font-display text-[clamp(30px,9.5vw,40px)] leading-none tracking-[-0.02em] md:text-[72px]">{MONTHS[m - 1]}</h1>
          <p className="mt-3 max-w-[22ch] font-serif text-xl leading-snug text-muted italic md:text-[28px]">{EPIGRAPHS[m - 1]}</p>
        </div>
      </div>

      <table className="mt-10 w-full table-fixed border-collapse">
        <caption className="sr-only">{MONTHS[m - 1]} 2027</caption>
        <thead>
          <tr className="border-b border-accent">
            {days.map((w) => <th key={w} scope="col" className="pb-2 text-left text-[13px] font-normal text-muted"><abbr title={w} className="no-underline">{w!.slice(0, 3)}</abbr></th>)}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: Math.ceil((leadingBlanks(m, weekStart) + daysInMonth(m)) / 7) }, (_, r) => (
            <tr key={r} className="border-b border-line">
              {days.map((_, c) => {
                const d = r * 7 + c - leadingBlanks(m, weekStart) + 1;
                const inside = d >= 1 && d <= daysInMonth(m);
                const date = toISO(2027, m, d);
                return (
                  <td key={c} className={`h-14 p-1.5 align-top md:h-24 md:p-2 ${inside && weekday(date) > 4 ? 'bg-weekend' : ''}`}>
                    {inside && <span aria-current={date === today ? 'date' : undefined} className={`font-display text-xl md:text-[28px] ${date === today ? 'border-b-2 border-accent text-accent' : ''}`}>{d}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="mt-4 flex justify-between">
        {m > 1 ? <Link to={`/month/${mm(m - 1)}`} className={turn}><Icon name="left" size={18} />{MONTHS[m - 2]}</Link> : <span />}
        {m < 12 && <Link to={`/month/${mm(m + 1)}`} className={turn}>{MONTHS[m]}<Icon name="right" size={18} /></Link>}
      </div>
    </>
  );
}
