import { Bloom, type Stage } from '@/components/bloom/Bloom';
import type { PotKind } from '@/components/bloom/parts';
import { flowerOf } from '@/data/flowers';
import { graftsOf, lookOf, playOn } from '@/lib/play';
import type { Play } from '@/lib/model';
import { useData } from '@/state/store';

/** The name and line a month's flower goes by, rare varieties included. */
export function monthFlower(play: Play, month: string) {
  const plain = flowerOf(Number(month.slice(5)));
  const look = lookOf(play, month);
  return { id: look.flower?.plant ?? plain.id, variety: look.flower && look.flower.plant !== 'orchid' ? look.flower.id : undefined, name: look.flower?.name ?? plain.name, line: plain.line, pot: (look.pot ?? 'terracotta') as PotKind, golden: look.golden };
}

/** The flower of a month in the pot, colours and finish it was given. */
export function MonthBloom({ month, stage, resting, label, still }: { month: string; stage: Stage; resting?: boolean; label?: string; still?: boolean }) {
  const f = monthFlower(useData((d) => d.play), month);
  const garden = useData((d) => d.garden);
  const on = useData((d) => playOn(d.settings));
  const grafts = on ? graftsOf(garden, month) : undefined;
  return <Bloom flower={f.id} variety={f.variety} name={f.name} pot={f.pot} golden={f.golden} {...grafts} stage={stage} resting={resting} label={label} still={still} />;
}
