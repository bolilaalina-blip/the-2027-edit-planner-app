import type { CSSProperties } from 'react';

export type Stage = 0 | 1 | 2 | 3 | 4 | 5;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Stem with leaves', 'Bud', 'Half-bloom', 'Full bloom'] as const;

interface Props {
  stage: Stage;
  resting?: boolean;
  size?: number;
  label?: string;
}

const outline = { stroke: 'var(--petal-line)', strokeWidth: 1.1, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const at = (origin: string, delay = 0): CSSProperties => ({ transformOrigin: origin, animationDelay: `${delay}ms` });

function Leaf({ x, y, side, len = 30, turn = 0, delay = 0 }: { x: number; y: number; side: 1 | -1; len?: number; turn?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${(side * len) / 30} ${len / 30}) rotate(${turn - 14})`}>
      <g className="anim-unfurl" style={at('0% 80%', delay)}>
        <path d="M0 0C6-15 21-17 30-10C25 3 11 6 0 0Z" fill="var(--leaf)" />
        <path d="M0 0C11 6 25 3 30-10C20-8 9-5 0 0Z" fill="var(--leaf-2)" />
      </g>
    </g>
  );
}

/** Wild rose: five open petals and a golden middle. */
function OpenRose({ x, y, scale = 1, turn = 0, delay = 0 }: { x: number; y: number; scale?: number; turn?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      {[0, 72, 144, 216, 288].map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <g className="anim-unfurl" style={at('50% 100%', delay + i * 60)}>
            <path d="M0 0C-21-8-22-30-9-33Q-3-34 0-29Q3-34 9-33C22-30 21-8 0 0Z" fill="var(--petal)" {...outline} />
            <path d="M0-2C-6-7-6-15 0-21C6-15 6-7 0-2Z" fill="var(--petal-2)" opacity="0.65" />
          </g>
        </g>
      ))}
      <g className="anim-unfurl" style={at('50% 50%', delay + 300)}>
        <circle r="7.500" fill="var(--heart)" />
        <path d="M-3-2h.01M2-3h.01M3 2h.01M-2 3h.01M0 0h.01" stroke="var(--pot-2)" strokeWidth="1.800" strokeLinecap="round" />
      </g>
    </g>
  );
}

function Bud({ x, y, scale = 1, turn = 0, delay = 0 }: { x: number; y: number; scale?: number; turn?: number; delay?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${scale})`}>
      <g className="anim-unfurl" style={at('50% 100%', delay)}>
        <path d="M0 0C-13-7-10-21 0-28C10-21 13-7 0 0Z" fill="var(--petal)" {...outline} />
        <path d="M0-28C4-19 3-9 0 0C13-7 10-21 0-28Z" fill="var(--petal-2)" />
        <path d="M0 2C-8 0-10-7-8-12Q-4-7 0-13Q4-7 8-12C10-7 8 0 0 2Z" fill="var(--leaf-2)" />
      </g>
    </g>
  );
}

function HalfRose({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {[[-46, 'petal'], [46, 'petal'], [0, 'petal-2'], [-23, 'petal'], [23, 'petal']].map(([a, c], i) => (
        <g key={i} transform={`rotate(${a})`}>
          <path d="M0 0C-17-7-18-26-8-30Q-3-31 0-27Q3-31 8-30C18-26 17-7 0 0Z" fill={`var(--${c})`} {...outline} className="anim-unfurl" style={at('50% 100%', i * 60)} />
        </g>
      ))}
      <path d="M0 4C-9 2-13-5-12-11Q-6-6 0-13Q6-6 12-11C13-5 9 2 0 4Z" fill="var(--leaf-2)" />
    </g>
  );
}

const TIP = [140, 116, 88, 68, 58, 50];

/** The rose. The other eleven flowers join it in phase 3a behind the same props. */
export function Bloom({ stage, resting = false, size = 160, label }: Props) {
  const top = TIP[stage]!;
  const h = 144 - top;
  return (
    <svg width={size} height={size * 1.42} viewBox="14 6 132 188" role="img" aria-label={label ?? `Rose, ${STAGE_NAMES[stage]}${resting ? ', resting' : ''}`} className="max-w-full">
      <ellipse cx="80" cy="190" rx="40" ry="4" fill="var(--dot)" />
      <g className="anim-sway" style={{ transformOrigin: '80px 144px' }}>
        <g key={stage}>
          {stage > 0 && <path d={`M80 146C74 ${146 - h * 0.35} 87 ${146 - h * 0.68} 80 ${top}`} fill="none" stroke="var(--stem)" strokeWidth={stage > 1 ? 4 : 3.4} strokeLinecap="round" />}
          {stage === 1 && <><Leaf x={80} y={118} side={-1} len={20} turn={-12} /><Leaf x={80} y={118} side={1} len={24} turn={-12} delay={90} /></>}
          {stage >= 2 && <><Leaf x={79} y={130} side={-1} len={31} /><Leaf x={80} y={119} side={1} len={33} delay={70} /><Leaf x={82} y={105} side={-1} len={29} delay={140} /></>}
          {stage === 2 && <Leaf x={81} y={93} side={1} len={24} turn={-24} delay={210} />}
          {stage >= 3 && <Leaf x={81} y={92} side={1} len={25} delay={210} />}
          <g transform={resting ? `rotate(7 80 ${top}) translate(${80 * 0.1} ${top * 0.1}) scale(0.9)` : undefined}>
            {stage === 3 && <Bud x={80} y={top + 3} scale={1.1} />}
            {stage === 4 && <HalfRose x={80} y={top + 4} />}
            {stage === 5 && (
              <>
                <path d="M82 96Q101 90 108 76M79 88Q60 86 51 74" fill="none" stroke="var(--stem)" strokeWidth="2.600" strokeLinecap="round" />
                <Bud x={51} y={76} scale={0.72} turn={-24} delay={200} />
                <OpenRose x={113} y={70} scale={0.56} turn={24} delay={260} />
                <OpenRose x={78} y={top - 1} scale={1.08} />
              </>
            )}
          </g>
        </g>
      </g>
      <rect x="46" y="138" width="68" height="14" rx="4.500" fill="var(--pot-rim)" />
      <ellipse cx="80" cy="140.500" rx="29" ry="3.800" fill="var(--soil)" />
      {stage === 0 ? <path d="M80 129c-6 0-8 6-6 11h12c2-5 0-11-6-11z" fill="var(--petal-2)" {...outline} /> : <path d="M72 140h16" stroke="var(--soil)" strokeWidth="5" strokeLinecap="round" />}
      <path d="M50 143h60v5q0 4-4 4H54q-4 0-4-4z" fill="var(--pot-rim)" />
      <path d="M52 152h56l-6.500 33q-1 5-6 5H64.500q-5 0-6-5z" fill="var(--pot)" />
      <path d="M90 152h18l-6.500 33q-1 5-6 5H87z" fill="var(--pot-2)" />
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
