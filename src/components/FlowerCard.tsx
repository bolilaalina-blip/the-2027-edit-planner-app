import { GrowthBar, STAGE_NAMES } from '@/components/bloom/Bloom';
import { CareTrio } from '@/components/garden/Care';
import { MonthBloom, monthFlower } from '@/components/garden/MonthBloom';
import { Card } from '@/components/ui';
import { showPostcard } from '@/state/ui';
import { Link } from 'react-router';
import { FIRST_DAY, MONTHS, clampToYear, monthKey, parts, type ISODate } from '@/lib/dates';
import { isResting, stageOf } from '@/lib/growth';
import { playOn } from '@/lib/play';
import { useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

export function FlowerCard({ date }: { date: ISODate }) {
  const settings = useData((d) => d.settings);
  const { hidden } = settings;
  const play = useData((d) => d.play);
  const on = playOn(settings);
  const garden = useData((d) => d.garden);
  const today = useDeviceToday();
  const { m } = parts(date);
  const flower = monthFlower(play, monthKey(date));
  const stage = stageOf(garden, monthKey(date));
  const current = monthKey(date) === monthKey(clampToYear(today));
  const resting = current && today >= FIRST_DAY && isResting(garden, today);
  const line = today < FIRST_DAY ? 'It starts growing on 1 January.' : stage === 5 ? 'In full bloom. Look what you grew.' : garden.easy.includes(date) && playOn(settings) ? 'Slow days count too. Resting is part of growing.' : resting ? 'Resting. Your bloom is waiting for you.' : `${STAGE_NAMES[stage]}. Every small step feeds it.`;
  return (
    <Card className="grid grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-3 md:gap-5">
      <div className="mx-auto w-full max-w-[170px] [&_svg]:h-auto [&_svg]:w-full"><MonthBloom month={monthKey(date)} stage={stage} resting={resting} /></div>
      <div aria-live="polite">
        <h2 className="font-display text-[21px] leading-tight md:text-2xl">Your {MONTHS[m - 1]} <i className="text-accent italic">{flower.name.toLowerCase()}</i></h2>
        <p className="mt-1 mb-3 text-[15px] text-muted">{line}</p>
        <GrowthBar stage={stage} />
        {on && today >= FIRST_DAY && date <= today && <CareTrio date={date} />}
        <div className="-mb-2 -ml-3 mt-1 flex flex-wrap">
          {stage === 5 && <button type="button" onClick={() => showPostcard(monthKey(date))} className="min-h-11 rounded-full px-3 font-semibold text-accent hover:bg-soft hover:text-ink">See the postcard</button>}
          <Link to={hidden.includes('year') ? `/month/${monthKey(date).slice(5)}` : '/year'} className="flex min-h-11 items-center rounded-full px-3 font-semibold text-accent hover:bg-soft hover:text-ink">{hidden.includes('year') ? 'Open the month' : 'Open the greenhouse'}</Link>
        </div>
      </div>
    </Card>
  );
}
