import { useId } from 'react';
import { GROWTH } from '@/growth.config';
import type { ISODate } from '@/lib/dates';
import { care, caresIn, isBalanced, type Care } from '@/lib/growth';
import { useStore } from '@/state/store';

export const CARE: Record<keyof Care, { label: string; color: string; path: string }> = {
  water: { label: 'Water', color: 'var(--h-teal)', path: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z' },
  sun: { label: 'Sun', color: 'var(--h-amber)', path: 'M12 7a5 5 0 1 0 0 10 5 5 0 0 0 0-10zM12 1.500v2.500M12 20v2.500M1.500 12H4M20 12h2.500M4.600 4.600l1.700 1.700M17.700 17.700l1.700 1.700M19.400 4.600l-1.700 1.700M6.300 17.700l-1.700 1.700' },
  nutrients: { label: 'Food', color: 'var(--h-green)', path: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15z' },
};

/** The outline fills from below as the day goes on. */
export function CareIcon({ kind, share = 1, size = 26 }: { kind: keyof Care; share?: number; size?: number }) {
  const id = useId();
  const { color, path } = CARE[kind];
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0" stroke={color} strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round">
      <clipPath id={id}><rect x="0" y={21 - 18 * share} width="24" height="24" /></clipPath>
      <path d={path} fill={color} stroke="none" clipPath={`url(#${id})`} />
      <path d={path} fill="none" />
    </svg>
  );
}

/** Drop, sun and leaf next to the flower. */
export function CareTrio({ date }: { date: ISODate }) {
  const data = useStore((s) => s.data);
  const now = care(data.garden, date);
  const used = caresIn(data);
  const balanced = used.length > 1 && isBalanced(data.garden, date, now, used);
  return (
    <div className="mt-3">
      <ul className="flex gap-5">
        {used.map((k) => {
          const share = Math.min(1, now[k] / GROWTH.balanced.norm[k]);
          return <li key={k} className="grid justify-items-center gap-0.5 text-sm"><CareIcon kind={k} share={share} size={26} /><span>{CARE[k].label}<span className="sr-only">: {Math.round(share * 100)} percent of the day</span></span></li>;
        })}
      </ul>
      {balanced && <p className="mt-1 text-sm font-semibold text-accent">A balanced day. The flower gets a little extra.</p>}
    </div>
  );
}
