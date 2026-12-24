import { Bloom, GrowthBar, STAGE_NAMES } from '@/components/bloom/Bloom';
import { Card } from '@/components/ui';
import { flowerOf } from '@/data/flowers';
import { showPostcard } from '@/state/ui';
import { Link } from 'react-router';
import { FIRST_DAY, MONTHS, clampToYear, monthKey, parts, type ISODate } from '@/lib/dates';
import { isResting, stageOf } from '@/lib/growth';
import { useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

export function FlowerCard({ date }: { date: ISODate }) {
  const hidden = useData((d) => d.settings.hidden);
  const garden = useData((d) => d.garden);
  const today = useDeviceToday();
  const { m } = parts(date);
  const flower = flowerOf(m);
  const stage = stageOf(garden, monthKey(date));
  const current = monthKey(date) === monthKey(clampToYear(today));
  const resting = current && today >= FIRST_DAY && isResting(garden, today);
  const line = today < FIRST_DAY ? 'It starts growing on 1 January.' : stage === 5 ? 'In full bloom. Look what you grew.' : resting ? 'Resting. Your bloom is waiting for you.' : `${STAGE_NAMES[stage]}. Every small step feeds it.`;
  return (
    <Card className="grid grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-3 md:gap-5">
      <div className="mx-auto w-full max-w-[170px] [&_svg]:h-auto [&_svg]:w-full"><Bloom flower={flower.id} stage={stage} resting={resting} /></div>
      <div aria-live="polite">
        <h2 className="font-display text-[21px] leading-tight md:text-2xl">Your {MONTHS[m - 1]} {flower.name.toLowerCase()}</h2>
        <p className="mt-1 mb-3 text-[15px] text-muted">{line}</p>
        <GrowthBar stage={stage} />
        <div className="-mb-2 -ml-3 mt-1 flex flex-wrap">
          {stage === 5 && <button type="button" onClick={() => showPostcard(monthKey(date))} className="min-h-11 rounded-full px-3 font-semibold text-accent hover:bg-soft">See the postcard</button>}
          <Link to={hidden.includes('year') ? `/month/${monthKey(date).slice(5)}` : '/year'} className="flex min-h-11 items-center rounded-full px-3 font-semibold text-accent hover:bg-soft">{hidden.includes('year') ? 'Open the month' : 'Open the greenhouse'}</Link>
        </div>
      </div>
    </Card>
  );
}
