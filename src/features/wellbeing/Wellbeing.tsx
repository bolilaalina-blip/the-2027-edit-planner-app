import { useState } from 'react';
import { Banner, goToField } from '@/components/Banner';
import { Button, Card, IconButton, Lines, Segmented } from '@/components/ui';
import { LaterCard } from '@/features/tasks/LaterCard';
import { CheckInCard, ENERGY, MOODS } from '@/features/today/CheckInCard';
import { FIRST_DAY, LAST_DAY, MONTHS, WEEKDAYS, addDays, clampToYear, deviceToday, formatShort, parts, weekday } from '@/lib/dates';
import { award } from '@/lib/growth';
import type { CheckIn } from '@/lib/model';
import { lastDays } from '@/lib/stats';
import { dayIn, update, useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';
import { DotLine } from './DotLine';

const NONE: string[] = [];
const PROMPTS = ['Something small', 'Someone', 'Something about you'];

export default function Wellbeing() {
  const today = clampToYear(useDeviceToday());
  const [date, setDate] = useState(today);
  const [span, setSpan] = useState<'7' | '30'>('7');
  const days = useData((d) => d.days);
  const day = days[date];
  const thanks = day?.gratitude ?? NONE;
  const dates = lastDays(date, Number(span));
  const mean = (k: keyof CheckIn) => {
    const v = dates.map((d) => days[d]?.checkIn[k]).filter((x): x is number => typeof x === 'number' && x > 0);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };
  const kept = lastDays(date, 30).reverse().flatMap((d) => (days[d]?.gratitude ?? NONE).filter((t) => t.trim()).map((t, i) => ({ d, t, i }))).filter((x) => x.d !== date).slice(0, 8);

  const thank = (i: number, text: string) => update((d) => {
    const x = dayIn(d, date);
    x.gratitude = [0, 1, 2].map((n) => (n === i ? text : x.gratitude[n] ?? ''));
    while (x.gratitude.length && !x.gratitude.at(-1)) x.gratitude.pop();
    award(d, { source: 'checkin', id: 'thanks', date, text }, deviceToday());
  });
  const checked = lastDays(today, 7).filter((d) => days[d]?.checkIn.mood || days[d]?.checkIn.energy).length;
  const averages = [['Sleep', mean('sleep'), 'hours'], ['Water', mean('water'), 'glasses'], ['Movement', mean('movement'), 'minutes']] as const;

  return (
    <>
      <Banner over="Wellbeing" line="A minute to notice. Nothing here needs fixing." stat={{ value: checked, label: checked === 1 ? 'check-in this week' : 'check-ins this week' }} art="candle" action={<Button onClick={() => { setDate(today); goToField('[role="group"][aria-label="Mood"] button'); }}>Check in</Button>}>How are you, really?</Banner>
      <div className="mb-4 flex items-center gap-1">
        <IconButton label="Previous day" icon="left" className="-ml-3" disabled={date === FIRST_DAY} onClick={() => setDate(addDays(date, -1))} />
        <h2 aria-live="polite" className="min-w-40 text-center font-display text-[21px]">{date === today ? 'Today' : `${WEEKDAYS[weekday(date)]!} ${parts(date).d} ${MONTHS[parts(date).m - 1]!.slice(0, 3)}`}</h2>
        <IconButton label="Next day" icon="right" disabled={date >= today || date === LAST_DAY} onClick={() => setDate(addDays(date, 1))} />
      </div>
      <div className="grid items-start gap-5 md:grid-cols-2 lg:gap-6">
        <div className="grid gap-5 lg:gap-6">
          <CheckInCard date={date} full />
          <Card title="Three good things">
            <ol className="divide-y divide-dashed divide-line">
              {PROMPTS.map((p, i) => (
                <li key={p} className="flex min-h-13 items-center gap-2">
                  <span aria-hidden="true" className="w-6 font-display text-2xl text-accent">{i + 1}</span>
                  <input value={thanks[i] ?? ''} onChange={(e) => thank(i, e.target.value)} aria-label={`Good thing ${i + 1}`} placeholder={p} maxLength={160} className="min-h-11 min-w-0 flex-1 rounded-control bg-transparent text-base text-ellipsis placeholder:text-muted" />
                </li>
              ))}
            </ol>
            {kept.length > 0 && (
              <details className="mt-2">
                <summary className="flex min-h-11 cursor-pointer items-center font-semibold text-accent">Good things you kept</summary>
                <ul className="divide-y divide-dashed divide-line">{kept.map((x) => <li key={`${x.d}${x.i}`} className="flex justify-between gap-4 py-2"><span className="min-w-0 break-words">{x.t}</span><span className="shrink-0 text-sm text-muted">{formatShort(x.d).slice(4)}</span></li>)}</ul>
              </details>
            )}
          </Card>
          <Card>
            <div className="grid gap-5">
              <Lines label="What drained me" value={day?.drained ?? ''} onChange={(e) => update((d) => { dayIn(d, date).drained = e.target.value; })} />
              <Lines label="What filled me" value={day?.filled ?? ''} onChange={(e) => update((d) => { dayIn(d, date).filled = e.target.value; })} />
            </div>
          </Card>
        </div>
        <div className="grid gap-5 lg:gap-6">
          <Card title="Looking back">
            <div className="[&_legend]:sr-only"><Segmented label="Period" value={span} onChange={setSpan} options={[{ id: '7', label: '7 days' }, { id: '30', label: '30 days' }]} /></div>
            <div className="mt-4 space-y-5">
              <DotLine title="Mood" names={MOODS} points={dates.map((d) => ({ date: d, value: days[d]?.checkIn.mood }))} />
              <DotLine title="Energy" names={ENERGY} points={dates.map((d) => ({ date: d, value: days[d]?.checkIn.energy }))} />
            </div>
            <h3 className="mt-4 border-t border-dashed border-line pt-3 text-[15px] font-medium">On average</h3>
            <dl className="mt-1 grid grid-cols-3 gap-2">
              {averages.map(([label, v, unit]) => <div key={label}><dt className="text-[13px] text-muted">{label}</dt><dd><span className="font-display text-2xl">{v === null ? '–' : Math.round(v * 10) / 10}</span> <span className="text-[13px] text-muted">{v === null ? 'no entries' : unit}</span></dd></div>)}
            </dl>
          </Card>
          <LaterCard date={today} title="Brain dump" />
        </div>
      </div>
      <p className="mt-6 text-sm text-muted">This is a personal journal, not medical advice.</p>
    </>
  );
}
