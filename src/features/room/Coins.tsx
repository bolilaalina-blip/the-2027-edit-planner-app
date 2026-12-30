import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Coin } from '@/components/Coin';
import { DAY_CAP, gained, purse, WORTH } from '@/lib/coins';
import { deviceToday } from '@/lib/dates';
import type { Settings } from '@/lib/model';
import { playOn } from '@/lib/play';
import { useData, useStore } from '@/state/store';

/** Coins are for the room and the figure in it. Without them there is nothing to collect. */
const coinsOn = (s: Settings) => s.room && playOn(s);

/** What a tick in this list brings. */
export function Worth({ of }: { of: keyof typeof WORTH }) {
  const on = useData((d) => coinsOn(d.settings));
  return on && <span className="flex items-center gap-1 text-sm whitespace-nowrap text-muted"><Coin size={20} /><span><span aria-hidden="true">+</span>{WORTH[of]}<span className="sr-only"> coins</span> each</span></span>;
}

interface Drop { id: number; n: number; from: { x: number; y: number } | null }
let count = 0;

/** After a tick the coins fly from the finger into a small purse at the foot of the screen. */
export function CoinDrop() {
  const total = useData((d) => purse(d.nest));
  const [drop, setDrop] = useState<Drop | null>(null);
  const finger = useRef({ x: 0, y: 0, at: -9999 });
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const touch = (e: PointerEvent) => { finger.current = { x: e.clientX, y: e.clientY, at: e.timeStamp }; };
    const place = () => {
      if (performance.now() - finger.current.at < 1200) return finger.current;
      const b = document.activeElement?.getBoundingClientRect();
      return b && b.width && b.width < innerWidth ? { x: b.left + b.width / 2, y: b.top + b.height / 2 } : null;
    };
    const stop = useStore.subscribe((s, was) => {
      if (!coinsOn(s.data.settings)) return;
      const n = gained(was.data.nest, s.data.nest, deviceToday());
      if (n === null) return;
      setDrop({ id: ++count, n, from: place() });
      clearTimeout(timer);
      timer = setTimeout(() => setDrop(null), 2600);
    });
    addEventListener('pointerup', touch, true);
    return () => { stop(); clearTimeout(timer); removeEventListener('pointerup', touch, true); };
  }, []);
  const way = drop?.from && { '--x': `${drop.from.x - innerWidth / 2 + 58}px`, '--y': `${drop.from.y - innerHeight + (innerWidth < 1000 ? 104 : 48)}px` };
  return (
    <div role="status">
      {drop && (
        <p key={drop.id} data-coins={drop.n} className="anim-purse flex min-h-12 items-center gap-2 rounded-full bg-ink py-1 pr-5 pl-3 text-ground shadow-float">
          <span className="relative grid h-8 w-8 place-items-center">
            <Coin size={30} />
            {way && drop.n > 0 && [0, 1, 2].map((i) => <span key={i} aria-hidden="true" className="anim-fly absolute inset-0 grid place-items-center" style={{ ...way, animationDelay: `${i * 90}ms` } as CSSProperties}><Coin size={26} /></span>)}
          </span>
          {drop.n > 0 ? <><b className="text-lg font-semibold">+{drop.n}</b><span className="sr-only">coins.</span><span>{total} in your purse</span></> : <span>All {DAY_CAP} coins of today are in your purse</span>}
        </p>
      )}
    </div>
  );
}
