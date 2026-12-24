import { useState } from 'react';
import { Bloom, GrowthBar, STAGE_NAMES, type Stage } from '@/components/bloom/Bloom';
import { CheckRow } from '@/components/Check';
import { Icon, type IconName } from '@/components/Icon';
import { PageTitle, SectionTitle } from '@/components/PageTitle';
import { Ring, toneFor } from '@/components/Ring';
import { Card } from '@/components/ui';
import { FIRST_DAY, MONTHS, WEEKDAYS, dayOfYear, deviceToday, isoWeek, parts, plannerToday, weekday } from '@/lib/dates';

const greeting = (h: number) => (h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');

// Sample content for the design preview. Phase 2 replaces it with saved data.
const TASKS = ['Send the project draft', 'Call mum', 'Book a yoga class'];
const HABITS: { name: string; icon: IconName }[] = [{ name: 'Water', icon: 'drop' }, { name: 'Walk', icon: 'walk' }, { name: 'Read', icon: 'book' }];
const COMING = [{ name: 'Dentist', days: 3 }, { name: 'Rent', days: 5 }, { name: 'Lena’s birthday', days: 12 }];

export default function Today() {
  const date = plannerToday();
  const { d, m } = parts(date);
  const [done, setDone] = useState([true, false, false, true, false, false]);
  const set = (i: number, v: boolean) => setDone((x) => x.map((y, j) => (i === j ? v : y)));
  const count = done.filter(Boolean).length;
  const stage = Math.min(5, count) as Stage;

  return (
    <>
      <PageTitle over={`${WEEKDAYS[weekday(date)]} ${d} ${MONTHS[m - 1]} · Week ${isoWeek(date).week} · Day ${dayOfYear(date)} of 365`}>{greeting(new Date().getHours())}, Mia</PageTitle>
      {deviceToday() < FIRST_DAY && <p className="mb-5 rounded-control bg-soft px-4 py-3">Your year opens on 1 January. Until then, plan ahead and take your time.</p>}

      <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
        <Card className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-3 md:row-span-2 md:grid-cols-1 md:place-items-center md:content-center md:text-center">
          <div className="w-full max-w-[210px] md:max-w-[230px] [&_svg]:h-auto [&_svg]:w-full"><Bloom stage={stage} /></div>
          <div className="w-full max-w-[320px]" aria-live="polite">
            <h2 className="font-display text-[21px] leading-tight md:text-2xl">Your {MONTHS[m - 1]} rose</h2>
            <p className="mt-1 mb-3 text-[15px] text-muted">{stage === 5 ? 'In full bloom. Look what you grew.' : `${STAGE_NAMES[stage]}. Tick a task or a habit and it grows.`}</p>
            <GrowthBar stage={stage} />
          </div>
        </Card>

        <Card title="Top 3 today">
          <div className="divide-y divide-dashed divide-line">{TASKS.map((t, i) => <CheckRow key={t} text={t} done={done[i]!} onToggle={(v) => set(i, v)} />)}</div>
        </Card>

        <section>
          <SectionTitle>Habits</SectionTitle>
          <div className="grid grid-cols-3 gap-2.5">
            {HABITS.map((h, i) => (
              <button key={h.name} type="button" role="checkbox" aria-checked={done[i + 3]} onClick={() => set(i + 3, !done[i + 3])} className="grid min-h-22 place-content-center justify-items-center gap-1.5 rounded-card bg-paper shadow-card transition-colors duration-150 aria-checked:bg-soft aria-checked:font-semibold">
                <Icon name={h.icon} size={26} />{h.name}
              </button>
            ))}
          </div>
        </section>

        <section className="md:col-span-2 md:order-first">
          <SectionTitle aside="Sample entries">Coming up</SectionTitle>
          <ul className="grid grid-cols-3 gap-2.5 md:gap-4">
            {COMING.map((c) => (
              <li key={c.name} className="rounded-card bg-paper p-3 shadow-card md:flex md:items-center md:gap-4 md:p-4">
                <Ring days={c.days} />
                <p className="mt-1.5 leading-snug md:mt-0"><span className="font-display text-2xl" style={{ color: toneFor(c.days) }}>{c.days}</span> <span className="text-sm text-muted">days</span><span className="block text-[15px] font-medium">{c.name}</span></p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
