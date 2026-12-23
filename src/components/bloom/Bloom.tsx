import type { CSSProperties } from 'react';

export type Stage = 0 | 1 | 2 | 3 | 4 | 5;
export const STAGE_NAMES = ['Seed', 'Sprout', 'Stem with leaves', 'Bud', 'Half-bloom', 'Full bloom'] as const;

interface Props {
  stage: Stage;
  /** 0-1 inside the current stage: the plant stretches slightly between thresholds. */
  progress?: number;
  resting?: boolean;
  size?: number;
  /** Crop to the plant, so early stages stay visible at small sizes. */
  close?: boolean;
  label?: string;
}

const line = { stroke: 'var(--petal-line)', strokeWidth: 0.9, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
const from = (x: number, y: number, delay = 0): CSSProperties => ({ transformOrigin: `${x}px ${y}px`, animationDelay: `${delay}ms` });

/** A leaf growing from (0,0) towards -y, with midrib and side veins. */
function Leaf({ x, y, angle, len, delay = 0 }: { x: number; y: number; angle: number; len: number; delay?: number }) {
  const w = len * 0.31;
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <g className="anim-unfurl" style={from(0, 0, delay)}>
        <path d={`M0 0C${-w * 1.2} ${-len * 0.25} ${-w} ${-len * 0.7} 0 ${-len}Z`} fill="var(--leaf-2)" />
        <path d={`M0 0C${w * 1.2} ${-len * 0.25} ${w} ${-len * 0.7} 0 ${-len}Z`} fill="var(--leaf)" />
        <path
          d={`M0 0C${-w * 1.2} ${-len * 0.25} ${-w} ${-len * 0.7} 0 ${-len}C${w} ${-len * 0.7} ${w * 1.2} ${-len * 0.25} 0 0V${-len * 0.9}` +
            [0.25, 0.42, 0.59].map((t) => `M0 ${-len * t}L${-w * 0.62} ${-len * (t + 0.15)}M0 ${-len * t}L${w * 0.62} ${-len * (t + 0.15)}`).join('')}
          fill="none" stroke="var(--stem)" strokeWidth="0.8" strokeLinejoin="round"
        />
      </g>
    </g>
  );
}

/** Rose leaves come in groups: one at the tip, a pair behind it. */
function Spray({ x, y, side, delay }: { x: number; y: number; side: 1 | -1; delay: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${side} 1)`}>
      <path d="M0 0Q14 -3 27 -15" fill="none" stroke="var(--stem)" strokeWidth="1.2" />
      <Leaf x={13} y={-5} angle={112} len={24} delay={delay} />
      <Leaf x={14} y={-5} angle={2} len={24} delay={delay + 60} />
      <Leaf x={27} y={-15} angle={56} len={32} delay={delay + 120} />
    </g>
  );
}

/** A broad rose petal from (0,0) towards -y with a soft notch at the edge. */
const petal = (w: number, h: number) =>
  `M0 0C${-w * 0.7} ${-h * 0.12} ${-w * 1.15} ${-h * 0.62} ${-w * 0.72} ${-h * 0.9}C${-w * 0.45} ${-h * 1.06} ${-w * 0.12} ${-h * 1.02} 0 ${-h * 0.95}C${w * 0.18} ${-h * 1.05} ${w * 0.5} ${-h * 1.04} ${w * 0.74} ${-h * 0.87}C${w * 1.12} ${-h * 0.58} ${w * 0.7} ${-h * 0.12} 0 0Z`;

const RINGS = [
  { n: 5, w: 28, h: 48, turn: 0, fill: 1 },
  { n: 5, w: 23, h: 39, turn: 36, fill: 1 },
  { n: 5, w: 18, h: 30, turn: 12, fill: 2 },
  { n: 4, w: 14, h: 21.5, turn: 50, fill: 3 },
  { n: 3, w: 9, h: 13.5, turn: 20, fill: 4 },
];

function FullRose() {
  return (
    <g>
      {[20, 92, 164, 236, 308].map((a) => <path key={a} d="M0 0C-7 -20 -4 -42 0 -55C4 -42 7 -20 0 0Z" transform={`rotate(${a + 16})`} fill="var(--leaf-2)" stroke="var(--stem)" strokeWidth="0.8" />)}
      {RINGS.map((r, ri) => (
        <g key={ri}>
          {Array.from({ length: r.n }, (_, i) => (
            <g key={i} transform={`rotate(${r.turn + (360 / r.n) * i + (i % 2 ? 4 : -3)})`}>
              <g className="anim-unfurl" style={from(0, 0, ri * 80 + i * 25)}>
                <path d={petal(r.w, r.h)} fill={`var(--petal-${r.fill})`} {...line} />
                {ri < 3 && <path d={`M${-r.w * 0.3} ${-r.h * 0.84}Q${-r.w * 0.34} ${-r.h * 0.74} ${-r.w * 0.27} ${-r.h * 0.66}M${r.w * 0.05} ${-r.h * 0.86}V${-r.h * 0.7}M${r.w * 0.38} ${-r.h * 0.84}Q${r.w * 0.4} ${-r.h * 0.74} ${r.w * 0.32} ${-r.h * 0.67}`} fill="none" {...line} strokeWidth={0.5} opacity={0.6} />}
              </g>
            </g>
          ))}
        </g>
      ))}
      <path d="M-1 1C-4 -2 0 -6 4 -3C8 1 3 7 -2 6C-9 4 -7 -7 1 -8" fill="none" {...line} stroke="var(--petal-1)" />
    </g>
  );
}

function Sepals() {
  return (
    <g fill="var(--leaf-2)" stroke="var(--stem)" strokeWidth="0.9" strokeLinejoin="round">
      <path d="M0 3C-9 1 -17 -6 -21 -17C-11 -13 -3 -9 0 3Z" />
      <path d="M0 3C9 1 17 -6 21 -17C11 -13 3 -9 0 3Z" />
      <path d="M0 4C-6 -2 -5 -12 0 -19C5 -12 6 -2 0 4Z" />
      <ellipse cx="0" cy="5" rx="5" ry="4.500" />
    </g>
  );
}

function HalfRose() {
  const p = (angle: number, w: number, h: number, fill: number, i: number) => (
    <g key={i} transform={`rotate(${angle})`}>
      <g className="anim-unfurl" style={from(0, 0, i * 60)}><path d={petal(w, h)} fill={`var(--petal-${fill})`} {...line} /></g>
    </g>
  );
  return (
    <g>
      {p(-44, 19, 47, 1, 0)}
      {p(44, 19, 47, 1, 1)}
      {p(-14, 18, 53, 3, 2)}
      {p(15, 18, 53, 3, 3)}
      {p(0, 14, 50, 4, 4)}
      {p(-23, 20, 45, 2, 5)}
      {p(24, 20, 43, 2, 6)}
      {p(1, 21, 36, 1, 7)}
      <Sepals />
    </g>
  );
}

function Bud() {
  return (
    <g className="anim-unfurl" style={from(0, 4)}>
      <path d="M0 2C-17 -4 -16 -28 1 -45C17 -29 17 -4 0 2Z" fill="var(--petal-3)" {...line} />
      <path d="M0 2C-17 -4 -16 -28 1 -45C-1 -30 12 -20 7 -1Z" fill="var(--petal-2)" {...line} />
      <path d="M1 -45C5 -34 8 -26 13 -20" fill="none" {...line} />
      <Sepals />
    </g>
  );
}

/** Where the stem ends at each stage. */
const TIP = [262, 212, 128, 100, 92, 78];

/** The June rose. The other eleven flowers join it in phase 3a behind the same props. */
export function Bloom({ stage, progress = 0, resting = false, size = 220, close = false, label }: Props) {
  const top = TIP[stage]!;
  const stem = `M100 268C${stage > 2 ? 90 : 97} ${268 - (268 - top) * 0.35} ${stage > 2 ? 109 : 103} ${268 - (268 - top) * 0.7} 100 ${top}`;
  return (
    <svg width={size} height={size * 1.45} viewBox={close && stage < 2 ? '50 145 100 145' : '0 0 200 290'} role="img" aria-label={label ?? `Rose, ${STAGE_NAMES[stage]}${resting ? ', resting' : ''}`} className="max-w-full overflow-visible">
      <g className="anim-sway" style={{ transformOrigin: '100px 268px' }}>
        <g key={stage} style={{ transform: `scaleY(${1 + Math.min(1, Math.max(0, progress)) * 0.04})`, transformOrigin: '100px 268px' }}>
          {stage > 0 && <path d={stem} fill="none" stroke="var(--stem)" strokeWidth={stage > 1 ? 2.2 : 1.7} strokeLinecap="round" />}
          {stage === 1 && <><Leaf x={100} y={214} angle={-52} len={32} /><Leaf x={100} y={214} angle={50} len={36} delay={90} /></>}
          {stage >= 2 && (
            <>
              <Spray x={98} y={226} side={-1} delay={0} />
              <Spray x={100} y={198} side={1} delay={80} />
              <Spray x={101} y={165} side={-1} delay={160} />
            </>
          )}
          {stage === 2 && <><Leaf x={100} y={130} angle={-20} len={26} delay={220} /><Leaf x={100} y={130} angle={26} len={30} delay={260} /></>}
          {stage >= 3 && (
            <g transform={`translate(100 ${top}) rotate(${resting ? 9 : 0}) scale(${resting ? 0.88 : 1} 1)`}>
              {stage === 3 ? <Bud /> : stage === 4 ? <HalfRose /> : <FullRose />}
            </g>
          )}
        </g>
      </g>
      {stage === 0 && (
        <g className="anim-unfurl" style={from(100, 262)}>
          <path d="M100 251C91 251 89 262 93 268C97 273 104 273 107 268C111 262 109 251 100 251Z" fill="var(--petal-3)" {...line} />
          <path d="M100 251C97 258 97 264 100 271" fill="none" {...line} />
        </g>
      )}
      <path d="M52 270Q76 265 100 268T148 270" fill="none" stroke="var(--text-muted)" strokeWidth="1.1" strokeLinecap="round" />
      <path d="M66 275h11M84 278h7M99 274h14M119 278h9M76 282h6M104 283h10" stroke="var(--line)" strokeWidth="1" strokeLinecap="round" />
    </svg>
  );
}
