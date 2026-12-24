import { Link } from 'react-router';
import { STAGE_NAMES } from '@/components/bloom/Bloom';
import { MonthBloom, monthFlower } from '@/components/garden/MonthBloom';
import { FIRST_DAY, MONTHS, clampToYear, parts } from '@/lib/dates';
import { isResting, stageOf } from '@/lib/growth';
import { useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

/** Twelve pots on shelves under a glass roof. */
export function Greenhouse() {
  const garden = useData((d) => d.garden);
  const play = useData((d) => d.play);
  const today = useDeviceToday();
  const now = parts(clampToYear(today)).m;
  const open = MONTHS.filter((_, i) => stageOf(garden, `2027-${String(i + 1).padStart(2, '0')}`) === 5).length;
  const line = today < FIRST_DAY ? 'Twelve seeds are waiting. The first one wakes on 1 January.' : open ? `${open} ${open === 1 ? 'flower' : 'flowers'} in full bloom so far.` : 'Every small step feeds the flower of the month.';
  return (
    <section aria-label="Greenhouse">
      <p className="mb-4 text-[17px] text-muted">{line}</p>
      <div className="mx-auto max-w-[1000px]">
        <svg viewBox="0 0 1000 150" preserveAspectRatio="none" aria-hidden="true" className="block h-20 w-full md:h-32 lg:h-36">
          <path d="M4 150L500 8L996 150Z" fill="var(--paper)" />
          <g fill="none" stroke="var(--stem)" vectorEffect="non-scaling-stroke">
            {[172, 336, 500, 664, 828].map((x) => <path key={x} d={`M${x} 150V${x <= 500 ? 150 - (x - 4) * 0.2863 : 150 - (996 - x) * 0.2863}`} strokeWidth="2" vectorEffect="non-scaling-stroke" />)}
            <path d="M172 102H828" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <path d="M4 150L500 8L996 150" strokeWidth="6" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>
        <ul className="grid grid-cols-3 border-6 border-t-[5px] border-(--stem) bg-paper md:grid-cols-4 lg:grid-cols-6">
          {MONTHS.map((name, i) => {
            const m = i + 1;
            const key = `2027-${String(m).padStart(2, '0')}`;
            const stage = stageOf(garden, key);
            const flower = monthFlower(play, key);
            const current = m === now;
            const resting = current && today >= FIRST_DAY && isResting(garden, today);
            return (
              <li key={name} className="border-line [&:not(:nth-child(3n))]:border-r md:[&:nth-child(3n)]:border-r md:[&:nth-child(4n)]:border-r-0! lg:[&:nth-child(4n)]:border-r! lg:[&:nth-child(6n)]:border-r-0!">
                <Link to={`/month/${key.slice(5)}`} aria-label={`${name}: ${flower.golden ? 'golden ' : ''}${flower.name}, ${STAGE_NAMES[stage]}${resting ? ', resting' : ''}`} className="group flex h-full flex-col text-center">
                  <span className="mx-auto block w-full max-w-[150px] flex-1 px-1 pt-3 transition-transform duration-200 group-hover:-translate-y-1 md:px-3 [&_svg]:-mb-[5%] [&_svg]:h-auto [&_svg]:w-full"><MonthBloom month={key} stage={stage} resting={resting} label="" /></span>
                  <span className="relative border-t-[7px] border-(--pot-rim) bg-(--soft)/60 px-1 py-2 leading-tight">
                    <span className={`inline-block rounded-full px-2 font-display text-[17px] ${current ? 'bg-accent text-on-accent' : ''}`}><span className="sm:hidden">{name.slice(0, 3)}</span><span className="hidden sm:inline">{name}</span></span>
                    <span className="mt-0.5 block text-[13px] text-balance text-ink">{flower.name}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
