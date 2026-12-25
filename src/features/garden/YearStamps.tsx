import { useState } from 'react';
import { Card, Segmented } from '@/components/ui';
import { MONTHS, clampToYear, daysInMonth, formatShort, toISO } from '@/lib/dates';
import { stampOf, type StampMode } from '@/lib/stats';
import { MOODS } from '@/features/today/CheckInCard';
import { useStore } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

const LABELS: Record<StampMode, string[]> = {
  mood: MOODS,
  habits: ['Up to 20%', '40%', '60%', '80%', 'All of them'],
  productivity: ['Up to 20%', '40%', '60%', '80%', 'All done'],
};
const NOTES: Record<StampMode, string> = { mood: 'Your mood, day by day.', habits: 'How many of the day’s habits got their stamp.', productivity: 'How much of your Top 3 and tasks got done.' };
/** One hue, from pale to full. Bigger stamps mean more, so colour is never the only sign. */
const ink = (n: number) => `color-mix(in oklab, var(--accent) ${[0, 26, 44, 62, 81, 100][n]}%, var(--paper))`;
const size = (n: number) => `${[0, 56, 65, 74, 83, 92][n]}%`;

function Stamp({ n }: { n: number }) {
  if (!n) return <span className="block h-1 w-1 rounded-full bg-control/60" />;
  return <span className="block aspect-square rounded-full" style={{ width: size(n), background: ink(n), boxShadow: `inset 0 0 0 1.5px ${ink(n)}, inset 0 0 0 2.5px var(--paper)` }} />;
}

export function YearStamps() {
  const data = useStore((s) => s.data);
  const today = clampToYear(useDeviceToday());
  const { hidden } = data.settings;
  const modes = ([{ id: 'mood', label: 'Mood' }, { id: 'habits', label: 'Habits' }, { id: 'productivity', label: 'Done' }] as { id: StampMode; label: string }[]).filter((m) => !(m.id === 'mood' && hidden.includes('wellbeing')) && !(m.id === 'habits' && hidden.includes('habits')));
  const [picked, setMode] = useState<StampMode>('mood');
  const mode = modes.some((m) => m.id === picked) ? picked : modes[0]!.id;
  const all = MONTHS.map((_, i) => Array.from({ length: daysInMonth(i + 1) }, (_, d) => stampOf(data, toISO(2027, i + 1, d + 1), mode)));
  const count = all.flat().filter(Boolean).length;
  return (
    <section aria-label="Year in Stamps">
      <div className="mb-4 max-w-[420px] [&_legend]:sr-only"><Segmented label="Show" value={mode} onChange={setMode} options={modes} /></div>
      <Card className="px-3!">
        <p className="mb-3 px-1 text-muted">{NOTES[mode]} {count ? `${count} ${count === 1 ? 'stamp' : 'stamps'} so far.` : 'The first stamp is yours to make.'}</p>
        {/* Months run across on a phone and down on a wide screen. */}
        <div role="img" aria-label={`Year in Stamps, ${modes.find((m) => m.id === mode)!.label}. ${all.map((d, i) => [MONTHS[i], d.filter(Boolean).length] as const).filter(([, n]) => n).map(([m, n]) => `${m}: ${n} ${n === 1 ? 'stamp' : 'stamps'}`).join(', ') || 'No stamps yet'}`} className="grid grid-flow-col grid-cols-[20px_repeat(12,minmax(0,1fr))] grid-rows-[20px_repeat(31,minmax(0,auto))] lg:grid-flow-row lg:grid-cols-[84px_repeat(31,minmax(0,1fr))] lg:grid-rows-[20px_repeat(12,auto)]">
          <span />
          {Array.from({ length: 31 }, (_, d) => <span key={d} className="grid place-items-center text-[11px] text-muted">{d + 1}</span>)}
          {all.map((days, i) => [
            <span key={i} className="self-center text-center text-[13px] font-medium lg:text-left lg:text-[15px]"><span className="lg:hidden">{MONTHS[i]![0]}</span><span className="hidden lg:inline">{MONTHS[i]}</span></span>,
            ...Array.from({ length: 31 }, (_, d) => {
              const date = toISO(2027, i + 1, d + 1);
              const n = days[d];
              return <span key={`${i}-${d}`} title={n === undefined ? undefined : `${formatShort(date)}: ${n ? LABELS[mode][n - 1] : 'no stamp'}`} className={`grid aspect-square place-items-center ${date === today && n !== undefined ? 'rounded-full outline-2 -outline-offset-1 outline-ink' : ''}`}>{n !== undefined && <Stamp n={n} />}</span>;
            }),
          ])}
        </div>
        <ul aria-label="Legend" className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 px-1 text-sm">{LABELS[mode].map((l, i) => <li key={l} className="flex items-center gap-1.5"><span className="grid h-5 w-5 place-items-center"><Stamp n={i + 1} /></span>{l}</li>)}</ul>
      </Card>
    </section>
  );
}
