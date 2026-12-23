import { useEffect, useRef, useState } from 'react';
import { Bloom } from '@/components/bloom/Bloom';
import { Button } from '@/components/ui';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Cover({ onOpened }: { onOpened: () => void }) {
  const [turning, setTurning] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" style={{ perspective: '2200px' }}>
      <div
        ref={ref}
        tabIndex={-1}
        role="region"
        aria-label="Cover"
        onAnimationEnd={(e) => e.target === e.currentTarget && turning && onOpened()}
        className={`grain absolute inset-0 overflow-y-auto bg-bg p-3 shadow-paper outline-none md:p-6 ${turning ? 'anim-cover' : ''}`}
      >
        <div className="relative z-2 flex min-h-full flex-col border border-accent px-4 py-5 md:px-8 md:py-7">
          <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3 text-[13px] text-muted">
            <span>HerPlanToBloom</span>
            <span className="font-serif text-[17px] italic">January to December</span>
          </div>

          <div className="pointer-events-none relative flex flex-1 items-center justify-center py-4">
            <h1 className="font-display leading-[0.8] font-medium tracking-[-0.045em] text-accent">
              <span className="sr-only">2027</span>
              <span aria-hidden="true" className="hidden text-[min(37vw,68vh)] md:block">2027</span>
              <span aria-hidden="true" className="block text-[min(68vw,36vh)] md:hidden"><span className="block">20</span><span className="block">27</span></span>
            </h1>
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 [&_svg]:h-[min(62vh,440px)] [&_svg]:w-auto [&_svg]:max-w-none md:[&_svg]:h-[min(76vh,660px)]">
              <Bloom stage={5} label="A rose in full bloom" />
            </div>
          </div>

          <div className="relative z-1 flex flex-col gap-5 border-t border-line pt-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-display text-[28px] leading-tight md:text-4xl">The Edit — Issue 01</p>
              <p className="font-serif text-xl text-muted italic">A year, written by you.</p>
            </div>
            <Button className="min-h-13 w-full md:w-auto md:px-10" onClick={() => (reduced() ? onOpened() : setTurning(true))} disabled={turning}>
              Open the issue
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
