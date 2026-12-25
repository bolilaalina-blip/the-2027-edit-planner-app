import { useState } from 'react';
import { FLOWERS } from '@/data/flowers';
import { Blade, Glints, Grafts, Leaf, Pot, Stem, outline, type PotKind } from './parts';
import { BLADED, PLANTS, type PlantId } from './plants';

export type Stage = 0 | 1 | 2 | 3 | 4 | 5;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Stem with leaves', 'Bud', 'Half-bloom', 'Full bloom'] as const;

interface Props {
  stage: Stage;
  flower?: PlantId;
  /** A rare colouring of the plant, see flowers.css. */
  variety?: string;
  /** Its name, when it is not the everyday one. */
  name?: string;
  pot?: PotKind;
  golden?: boolean;
  /** Milestones of a goal, as extra branches, and the petal of a finished one. */
  branches?: number;
  petal?: boolean;
  resting?: boolean;
  size?: number;
  /** An empty string marks it as decoration. */
  label?: string;
  still?: boolean;
}

/** The whole plant from props alone. It unfurls when its stage changes while it is on screen. */
export function Bloom({ stage, flower = 'rose', variety, name: rare, pot = 'terracotta', golden = false, branches = 0, petal = false, resting = false, size = 160, label, still }: Props) {
  const [first] = useState(stage);
  const [grown, setGrown] = useState(false);
  if (stage !== first && !grown) setGrown(true);
  const Plant = PLANTS[flower];
  const name = rare ?? FLOWERS.find((f) => f.id === flower)?.name ?? 'Orchid';
  const rest = (y: number) => (resting ? `rotate(7 80 ${y}) translate(8 ${y * 0.1}) scale(0.9)` : undefined);
  return (
    <svg data-flower={flower} data-variety={variety} data-pot={pot} data-golden={golden || undefined} width={size} height={size * 1.42} viewBox="14 6 132 188" {...(label === '' ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label ?? `${golden ? 'Golden ' : ''}${name}, ${STAGE_NAMES[stage]}${resting ? ', resting' : ''}${branches || petal ? `, with ${[branches && `${branches} grafted ${branches === 1 ? 'branch' : 'branches'}`, petal && 'a milestone petal'].filter(Boolean).join(' and ')}` : ''}` })} className={`max-w-full ${grown ? 'grow' : ''}`}>
      <ellipse cx="80" cy="190" rx="40" ry="4" fill="var(--dot)" />
      <g className={still ? undefined : 'anim-sway'} style={{ transformOrigin: '80px 144px' }}>
        <g key={stage}>
          {stage === 1 && (BLADED.includes(flower) ? <><Blade x={76} lean={-10} h={28} /><Blade x={84} lean={10} h={36} delay={90} /></> : <><Stem d="M80 146C78 136 82 126 80 116" w={3.4} /><Leaf x={80} y={118} left s={0.66} r={-12} /><Leaf x={80} y={118} s={0.8} r={-12} delay={90} /></>)}
          {stage >= 2 && <Plant stage={stage as 2 | 3 | 4 | 5} rest={rest} />}
        </g>
      </g>
      <rect x="46" y="138" width="68" height="14" rx="4.500" fill="var(--pot-rim)" />
      <ellipse cx="80" cy="140.500" rx="29" ry="3.800" fill="var(--soil)" />
      {stage === 0 ? <path d="M80 129c-6 0-8 6-6 11h12c2-5 0-11-6-11z" fill="var(--petal-2)" {...outline} /> : <path d="M64 140h32" stroke="var(--soil)" strokeWidth="5" strokeLinecap="round" />}
      <Grafts branches={branches} petal={petal} />
      <Pot kind={pot} />
      {golden && stage === 5 && <Glints />}
    </svg>
  );
}

/** A quiet bar with one step per stage after the seed. */
export function GrowthBar({ stage }: { stage: Stage }) {
  return (
    <div className="flex gap-1" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((i) => <span key={i} className={`h-[7px] flex-1 rounded-full ${i <= stage ? 'bg-leaf' : 'bg-line'}`} />)}
    </div>
  );
}
