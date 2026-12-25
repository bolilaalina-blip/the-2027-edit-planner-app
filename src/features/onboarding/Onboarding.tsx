import { useEffect, useRef, useState } from 'react';
import { Bloom, type Stage } from '@/components/bloom/Bloom';
import { Button, Field } from '@/components/ui';
import { ImportButton } from '@/features/settings/Backup';
import { AppleSteps } from '@/features/settings/HomeScreen';
import { RegionOptions, SectionOptions } from '@/features/settings/Options';
import { ThemePicker } from '@/features/settings/ThemePicker';
import { deviceToday } from '@/lib/dates';
import { isApple, isInstalled } from '@/state/app';
import { update, useData } from '@/state/store';

const TIPS = [
  ['Three things a day', 'Today has room for your Top 3. The rest can wait in Later.'],
  ['Everything grows the flower', 'Tasks, habits and check-ins help it open. It never wilts.'],
  ['Turn the page', 'Week, Month and Year show the same plans from further away.'],
  ['Keep a copy', 'Your planner lives on this device. Save a backup in Settings.'],
];
const TITLES = ['Hello! Let’s set up your planner', 'Dates and money', 'Choose your sections', 'Welcome to your year'];

export function Onboarding({ hidden }: { hidden: boolean }) {
  const [step, setStep] = useState(0);
  const name = useData((d) => d.settings.name);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (!hidden) title.current?.focus(); }, [step, hidden]);

  const finish = () => {
    update((d) => { d.settings.onboarded = true; d.settings.startedOn = deviceToday(); });
    void navigator.storage?.persist?.().catch(() => false);
  };
  return (
    <div inert={hidden} role="region" aria-label="Set up" className="dotted fixed inset-0 z-30 overflow-y-auto">
      <form onSubmit={(e) => { e.preventDefault(); step < 3 ? setStep(step + 1) : finish(); }} className="mx-auto flex min-h-full max-w-[680px] flex-col px-5 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))]">
        <div className="flex gap-1.5" role="img" aria-label={`Step ${step + 1} of 4`}>{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-accent' : 'bg-line'}`} />)}</div>
        <div className="mt-6 flex items-end justify-between gap-3">
          <h1 ref={title} tabIndex={-1} className="font-display text-[32px] leading-[1.12] text-balance outline-none md:text-[42px]">{TITLES[step]}</h1>
          <div className="w-20 shrink-0 md:w-28 [&_svg]:h-auto [&_svg]:w-full"><Bloom stage={[1, 2, 3, 5][step] as Stage} still label="" /></div>
        </div>
        <div key={step} className="anim-page flex-1 py-6">
          {step === 0 && (
            <div className="space-y-5">
              <p className="text-muted">It takes about a minute. Everything stays on this device. No account, no sign-up.</p>
              {isApple() && !isInstalled() && <section className="rounded-card bg-paper p-4 shadow-card"><h2 className="font-display text-[21px]">First, a place on your home screen</h2><AppleSteps /><p className="mt-2 text-[15px] text-muted">The planner there keeps its own pages, so it is best to start from the icon.</p></section>}
              <Field label="What should we call you?" placeholder="Your first name" value={name} maxLength={40} autoComplete="given-name" onChange={(e) => update((d) => { d.settings.name = e.target.value; })} />
              <ThemePicker />
              <div className="flex flex-wrap items-center gap-3"><span className="text-muted">Used it before?</span><ImportButton /></div>
            </div>
          )}
          {step === 1 && <RegionOptions />}
          {step === 2 && <><p className="mb-3 text-muted">Start with less if you like. You can bring any section back in Settings.</p><SectionOptions /></>}
          {step === 3 && <ul className="grid gap-3 md:grid-cols-2">{TIPS.map(([t, p]) => <li key={t} className="rounded-card bg-paper p-4 shadow-card"><h2 className="font-display text-[21px]">{t}</h2><p className="mt-1 text-muted">{p}</p></li>)}</ul>}
        </div>
        <div className="flex items-center justify-between gap-3">
          {step > 0 ? <Button variant="quiet" onClick={() => setStep(step - 1)}>Back</Button> : <Button variant="quiet" onClick={finish}>Skip setup</Button>}
          <Button type="submit" className="min-w-32">{step < 3 ? 'Next' : 'Open Today'}</Button>
        </div>
      </form>
    </div>
  );
}
