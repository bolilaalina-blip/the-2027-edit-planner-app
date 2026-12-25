import type { ReactNode } from 'react';
import { clampToYear, dayOfYear } from '@/lib/dates';
import { playOn } from '@/lib/play';
import { useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

const NOTES = ['look how far', 'no rush', 'this counts', 'one thing first', 'soft start', 'good enough is good', 'breathe here', 'keep this one', 'you were here', 'small is fine', 'leave some room', 'tea, then this', 'nearly spring somewhere', 'be kind to yourself'];

const pen = { fill: 'none', stroke: 'var(--accent)', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };

/** Handwritten marks around a page title. Decoration only, so screen readers skip them. */
export function Ink({ children }: { children: ReactNode }) {
  const play = useData((d) => d.play);
  const on = useData((d) => playOn(d.settings));
  const day = dayOfYear(clampToYear(useDeviceToday()));
  const ink = on && play.wear.ink && play.owned.includes(play.wear.ink) ? play.wear.ink : 'none';
  return (
    <>
      <span className={ink === 'none' ? undefined : `relative inline-block ${ink === 'swash' ? 'mb-1.5' : ''}`}>
        {children}
        {ink === 'swash' && <svg {...pen} viewBox="0 0 200 14" preserveAspectRatio="none" strokeWidth="2.4" className="absolute -bottom-2.5 left-0 h-3 w-full"><path d="M3 8C40 2 86 3 122 6S182 9 197 4M30 12C70 7 120 9 158 11" vectorEffect="non-scaling-stroke" /></svg>}
        {ink === 'doodles' && <svg {...pen} viewBox="0 0 44 40" strokeWidth="2" className="absolute -top-3 -right-11 h-9 w-10"><path d="M12 12l3 6 6 1-5 4 1 6-5-3-6 3 1-6-4-5 6-1zM32 6q1 5 5 5-4 1-5 5-1-4-5-5 4 0 5-5M31 26c-5-5 2-7 3-3 2-4 8-1 3 4l-3 3z" /></svg>}
      </span>
      {ink === 'margin' && <span aria-hidden="true" className="ml-3 inline-block -rotate-4 font-hand text-[25px] leading-none font-semibold whitespace-nowrap text-accent">{NOTES[day % NOTES.length]}</span>}
    </>
  );
}
