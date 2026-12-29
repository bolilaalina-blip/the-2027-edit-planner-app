import { useEffect, useRef, useState } from 'react';
import { Bloom, type Stage } from '@/components/bloom/Bloom';
import { Button } from '@/components/ui';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Cover({ onOpened }: { onOpened: () => void }) {
  const [leaving, setLeaving] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      role="region"
      aria-label="Cover"
      onAnimationEnd={(e) => e.target === e.currentTarget && leaving && onOpened()}
      className={`bg-room text-on-room fixed inset-0 z-50 flex flex-col overflow-x-hidden overflow-y-auto shadow-float outline-none ${leaving ? 'anim-lift' : ''}`}
    >
      <p className="px-6 pt-6 text-center text-[15px]">HerPlanToBloom</p>
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-6 text-center">
        <h1 className="font-display text-[clamp(112px,34vw,260px)] leading-[0.95] tracking-[-0.03em]">2027</h1>
        <p className="mt-4 text-balance font-script text-[40px] leading-none md:text-[56px]">A year that grows with you</p>
        <p className="mt-4 max-w-[34ch]">Plan your days, tend your habits, and watch a flower open every month.</p>
        <Button className="mt-6 min-h-13 bg-on-room! px-9 text-[17px] text-room! outline-on-room!" disabled={leaving} onClick={() => (reduced() ? onOpened() : setLeaving(true))}>Open my planner</Button>
      </div>
      <div aria-hidden="true" className="shrink-0">
        <div className="relative z-1 mx-auto flex max-w-[1000px] items-end justify-center gap-[1.500vw] px-3 md:gap-8 [&_svg]:h-auto [&_svg]:w-full">
          {([1, 2, 5, 3, 4] as Stage[]).map((s) => <div key={s} className={s === 5 ? 'w-[30%] max-w-[230px]' : 'w-[17%] max-w-[140px]'}><Bloom stage={s} /></div>)}
        </div>
        <div className="-mt-[6px] h-14 border-t-[10px] border-(--pot-rim) bg-(--pot) md:h-18" />
      </div>
    </div>
  );
}
