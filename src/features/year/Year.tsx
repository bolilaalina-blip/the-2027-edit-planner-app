import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { Summary } from './Summary';
import { Greenhouse } from '@/features/garden/Greenhouse';
import { YearStamps } from '@/features/garden/YearStamps';
import { Icon } from '@/components/Icon';
import { PageTitle } from '@/components/PageTitle';
import { Button, Card, Segmented, Select } from '@/components/ui';
import { COUNTRIES, holidayOn } from '@/data/holidays';
import { EventSheet, KINDS, kindOf } from '@/features/events/EventSheet';
import { FIRST_DAY, MONTHS, clampToYear, daysInMonth, formatShort, leadingBlanks, toISO, weekday, type WeekStart } from '@/lib/dates';
import type { CalendarEvent } from '@/lib/model';
import { eventsOn } from '@/lib/tasks';
import { update, useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

type View = 'greenhouse' | 'stamps' | 'calendar';
const LINES: Record<View, string> = { greenhouse: 'One flower for every month.', stamps: 'Every day leaves a mark.', calendar: 'Twelve months, all in one view.' };

export default function Year() {
  const { view: param } = useParams();
  const navigate = useNavigate();
  const bloom = useData((d) => d.settings.bloom);
  const options = [...(bloom ? [{ id: 'greenhouse' as const, label: 'Greenhouse' }] : []), { id: 'stamps' as const, label: 'Stamps' }, { id: 'calendar' as const, label: 'Calendar' }];
  const view = options.find((o) => o.id === param)?.id ?? options[0]!.id;
  if (param === 'summary') return <Summary />;
  return (
    <>
      <PageTitle line={LINES[view]}>Your 2027</PageTitle>
      <div className="mb-5 max-w-[480px] [&_legend]:sr-only"><Segmented label="View" value={view} onChange={(v) => navigate(`/year/${v}`, { replace: true })} options={options} /></div>
      {view === 'greenhouse' ? <Greenhouse /> : view === 'stamps' ? <YearStamps /> : <Calendar />}
      <Link to="/year/summary" className="mt-6 flex items-center gap-3 rounded-card bg-soft p-4 hover:brightness-97 md:max-w-[480px]"><span className="min-w-0 flex-1"><span className="block font-display text-[21px]">Your year in one picture</span><span className="block text-[15px]">Flowers, books, habits and good things, as far as you are.</span></span><Icon name="right" size={20} /></Link>
    </>
  );
}

function Calendar() {
  const settings = useData((d) => d.settings);
  const events = useData((d) => d.events);
  const today = useDeviceToday();
  const [sheet, setSheet] = useState<{ event?: CalendarEvent } | null>(null);
  const country = COUNTRIES.find((c) => c.id === settings.holidays);
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <>
      <ul className="grid grid-cols-2 gap-2.5 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {MONTHS.map((name, i) => <li key={name}><Mini m={i + 1} name={name} start={settings.weekStart} events={events} country={settings.holidays} today={today} /></li>)}
      </ul>
      <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">{KINDS.map((k) => <span key={k.id} className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{ background: k.dot }} />{k.label}</span>)}{country && <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full bg-soft outline outline-control" />Holiday</span>}</p>

      <div className="mt-6 grid items-start gap-5 md:grid-cols-2 lg:gap-6">
        <Card title="Key dates" aside={<Button variant="quiet" className="-mr-3 px-3 text-[15px]" onClick={() => setSheet({})}>Add a date</Button>}>
          {sorted.length ? (
            <ul className="divide-y divide-dashed divide-line">
              {sorted.map((e) => <li key={e.id}><button type="button" onClick={() => setSheet({ event: e })} className="flex min-h-12 w-full items-center gap-3 rounded-control text-left"><span style={{ color: kindOf(e.kind).dot }}><Icon name={kindOf(e.kind).icon} size={20} /></span><span className="min-w-0 flex-1 break-words">{e.title}</span><span className="shrink-0 text-sm text-muted">{formatShort(e.date)}{e.endDate && ` to ${formatShort(e.endDate).slice(4)}`}</span></button></li>)}
            </ul>
          ) : <p className="text-muted">Start with birthdays. Future you will be grateful.</p>}
        </Card>
        <Card title="Public holidays">
          <Select label="Country" value={settings.holidays ?? ''} onChange={(e) => update((d) => { d.settings.holidays = e.target.value || null; })}>
            <option value="">Do not show</option>
            {COUNTRIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
          {country && <ul className="mt-3 divide-y divide-dashed divide-line">{country.days.map(([d, n]) => <li key={d} className="flex min-h-11 items-center justify-between gap-3"><span>{n}</span><span className="shrink-0 text-sm text-muted">{formatShort(d)}</span></li>)}</ul>}
          {country && <p className="mt-2 text-sm text-muted">National holidays only. Regions can have their own.</p>}
        </Card>
      </div>
      {sheet && <EventSheet event={sheet.event} date={today < FIRST_DAY ? FIRST_DAY : clampToYear(today)} onClose={() => setSheet(null)} />}
    </>
  );
}

function Mini({ m, name, start, events, country, today }: { m: number; name: string; start: WeekStart; events: CalendarEvent[]; country: string | null; today: string }) {
  const blanks = leadingBlanks(m, start);
  return (
    <Link to={`/month/${String(m).padStart(2, '0')}`} className="block h-full rounded-card bg-paper p-3 shadow-card hover:bg-soft/40">
      <h2 className="mb-1.5 font-display text-lg">{name}</h2>
      <div aria-hidden="true" className="grid grid-cols-7 text-center text-[11px] leading-none md:text-xs">
        {Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
        {Array.from({ length: daysInMonth(m) }, (_, i) => {
          const date = toISO(2027, m, i + 1);
          const e = eventsOn(events, date)[0];
          return (
            <span key={date} className={`relative grid h-6 place-items-center rounded-full ${date === today ? 'bg-accent text-on-accent' : holidayOn(country, date) ? 'bg-soft font-bold' : weekday(date) > 4 ? 'text-muted' : ''}`}>
              {i + 1}
              {e && <span className="absolute bottom-0 h-1 w-1 rounded-full" style={{ background: kindOf(e.kind).dot }} />}
            </span>
          );
        })}
      </div>
    </Link>
  );
}
