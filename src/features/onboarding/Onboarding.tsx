import { useEffect, useRef, useState } from 'react';
import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/ui';
import { Mirror } from '@/features/room/Mirror';
import { roomOf, RoomStyles } from '@/features/room/RoomStyles';
import { ImportButton } from '@/features/settings/Backup';
import { AppleSteps } from '@/features/settings/HomeScreen';
import { RegionOptions, SectionOptions } from '@/features/settings/Options';
import { ThemePicker } from '@/features/settings/ThemePicker';
import { deviceToday } from '@/lib/dates';
import { isApple, isInstalled } from '@/state/app';
import { update, useData } from '@/state/store';
import { Stage } from './Stage';

const STEPS = ['Name', 'Room', 'You'];
const TITLES = ['Hello! What should we call you?', 'Choose your room', 'And this is you'];

/** The first page: a name, a room and a figure. The room on the stage answers to every choice. */
export function Onboarding({ hidden }: { hidden: boolean }) {
  const [step, setStep] = useState(0);
  const [face, setFace] = useState(false);
  const [more, setMore] = useState(false);
  const name = useData((d) => d.settings.name);
  const style = useData((d) => d.settings.roomStyle);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => { if (!hidden) title.current?.focus({ preventScroll: true }); }, [step, hidden]);

  const go = (to: number) => { setFace(false); setStep(to); };
  const finish = () => {
    update((d) => { d.settings.name = d.settings.name.trim(); d.settings.onboarded = true; d.settings.startedOn = deviceToday(); });
    void navigator.storage?.persist?.().catch(() => false);
  };
  const who = name.trim();
  const whose = who ? `${who}’s` : 'My';
  return (
    <div inert={hidden} role="region" aria-label="Set up" className="fixed inset-0 z-30 bg-bg">
      <div className="flex h-full flex-col landscape:flex-row">
        <Stage view={step < 2 ? 'room' : face ? 'face' : 'me'} title={[`${whose} year`, `${whose} room`, who || 'My mirror'][step]!} />
        <Button variant="quiet" onClick={finish} className="absolute! top-[calc(0.6rem+env(safe-area-inset-top))] right-2 text-[#fff6ef]! outline-[#fff6ef]! hover:bg-[#fff6ef]/12! landscape:right-auto landscape:left-2">Skip</Button>
        <div className="relative flex min-h-0 flex-1 flex-col bg-bg portrait:-mt-6 portrait:rounded-t-[28px] landscape:w-[min(50vw,500px)] landscape:flex-none">
          <ol className="mx-auto flex w-full max-w-[620px] gap-2 px-5 pt-3 landscape:px-8 landscape:pt-[min(5vh,2.5rem)]">
            {STEPS.map((s, i) => (
              <li key={s} className="flex-1"><button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => go(i)} className="flex min-h-11 w-full flex-col justify-end gap-1.5 text-left text-[15px] text-muted aria-[current=step]:font-medium aria-[current=step]:text-ink"><span>{s}</span><span className={`h-1 rounded-full ${i <= step ? 'bg-accent' : 'bg-line'}`} /></button></li>
            ))}
          </ol>
          <div key={step} className="anim-page min-h-0 flex-1 overflow-y-auto">
            <div className="mx-auto max-w-[620px] px-5 pt-5 pb-4 landscape:px-8 landscape:pt-[min(5vh,2.5rem)]">
              <h1 ref={title} tabIndex={-1} className="font-display text-[30px] leading-[1.1] text-balance outline-none md:text-[40px] landscape:[@media(max-height:480px)]:text-[26px]">{TITLES[step]}</h1>
              {step === 0 && (
                <>
                  <input value={name} maxLength={40} autoComplete="given-name" enterKeyHint="next" aria-label="What should we call you?" placeholder="Your first name" onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) go(1); }} onChange={(e) => update((d) => { d.settings.name = e.target.value; })} className="mt-4 min-h-14 w-full rounded-none border-b-2 border-control bg-transparent pb-1 font-display text-[28px] outline-none placeholder:text-muted focus:border-accent md:mt-7 md:text-[34px]" />
                  <p className="mt-4 text-muted">Everything you write stays on this device. No account needed.</p>
                  {isApple() && !isInstalled() && <section className="mt-5 rounded-card bg-paper p-4 shadow-card"><h2 className="font-display text-[21px]">First, a place on your home screen</h2><AppleSteps /><p className="mt-2 text-[15px] text-muted">The planner there keeps its own pages, so it is best to start from the icon.</p></section>}
                  <div className="mt-5 flex flex-wrap items-center gap-3"><span className="text-muted">Used it before?</span><ImportButton /></div>
                </>
              )}
              {step === 1 && <><p className="mt-1.5 mb-4 text-muted">{roomOf(style).note}. You can move at any time.</p><RoomStyles strip /></>}
              {step === 2 && <div className="mt-4"><Mirror named={false} onFace={setFace} /></div>}
            </div>
          </div>
          <div className="border-t border-line">
            <div className="mx-auto flex max-w-[620px] items-center justify-between gap-2 px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] landscape:px-8">
              {step === 0 ? <Button variant="quiet" className="-ml-3 px-3!" onClick={() => setMore(true)}>Colours and more</Button> : <Button variant="quiet" className="-ml-3 px-3!" onClick={() => go(step - 1)}>Back</Button>}
              <Button className="min-h-12 min-w-32" onClick={() => (step < 2 ? go(step + 1) : finish())}>{step < 2 ? 'Next' : 'Open my planner'}</Button>
            </div>
          </div>
        </div>
      </div>
      <Sheet open={more} onClose={() => setMore(false)} title="Colours and more">
        {more && <div className="space-y-6"><ThemePicker /><RegionOptions /><section><h3 className="font-display text-[21px]">Sections</h3><SectionOptions /></section><p className="text-sm text-muted">All of this is in Settings too.</p><Button className="w-full" onClick={() => setMore(false)}>Done</Button></div>}
      </Sheet>
    </div>
  );
}
