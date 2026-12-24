import { Bloom, GrowthBar, STAGE_NAMES } from '@/components/bloom/Bloom';
import { Card } from '@/components/ui';
import { FIRST_DAY, MONTHS, clampToYear, monthKey, parts, type ISODate } from '@/lib/dates';
import { isResting, stageOf } from '@/lib/growth';
import { useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

export function FlowerCard({ date }: { date: ISODate }) {
  const garden = useData((d) => d.garden);
  const today = useDeviceToday();
  const stage = stageOf(garden, monthKey(date));
  const current = monthKey(date) === monthKey(clampToYear(today));
  const resting = current && today >= FIRST_DAY && isResting(garden, today);
  const line = today < FIRST_DAY ? 'It starts growing on 1 January.' : stage === 5 ? 'In full bloom. Look what you grew.' : resting ? 'Resting. Your bloom is waiting for you.' : `${STAGE_NAMES[stage]}. Every small step feeds it.`;
  return (
    <Card className="grid grid-cols-[minmax(0,4fr)_minmax(0,7fr)] items-center gap-3 md:gap-5">
      <div className="mx-auto w-full max-w-[170px] [&_svg]:h-auto [&_svg]:w-full"><Bloom stage={stage} resting={resting} /></div>
      <div aria-live="polite">
        <h2 className="font-display text-[21px] leading-tight md:text-2xl">Your {MONTHS[parts(date).m - 1]} rose</h2>
        <p className="mt-1 mb-3 text-[15px] text-muted">{line}</p>
        <GrowthBar stage={stage} />
      </div>
    </Card>
  );
}
