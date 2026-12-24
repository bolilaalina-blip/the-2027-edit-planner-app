import type { CSSProperties, ReactNode } from 'react';

export const outline = { stroke: 'var(--petal-line)', strokeWidth: 1.1, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
export const at = (origin: string, delay = 0): CSSProperties => ({ transformOrigin: origin, animationDelay: `${delay}ms` });

/** Where a part sits. Every head and leaf is drawn around 0,0 and points up or to the right. */
export interface Spot { x: number; y: number; s?: number; r?: number; delay?: number }

export function Put({ x, y, s = 1, r = 0, flip, children }: Spot & { flip?: boolean; children: ReactNode }) {
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${flip ? -s : s} ${s})`}>{children}</g>;
}

export const Stem = ({ d, w = 3.6 }: { d: string; w?: number }) => <path d={d} fill="none" stroke="var(--stem)" strokeWidth={w} strokeLinecap="round" />;

/** A ring of equal petals. */
export function Ring({ n, d, fill = 'var(--petal)', turn = 0, s = 1, delay = 0 }: { n: number; d: string; fill?: string; turn?: number; s?: number; delay?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => (
        <g key={i} transform={`rotate(${turn + (i * 360) / n}) scale(${s})`}>
          <path d={d} fill={fill} {...outline} className="anim-unfurl" style={at('50% 100%', delay + (i * 240) / n)} />
        </g>
      ))}
    </>
  );
}

/** Petals seen from the side, for a half-open flower. */
export function Fan({ d, n = 5, spread = 100, s = 1 }: { d: string; n?: number; spread?: number; s?: number }) {
  const order = Array.from({ length: n }, (_, i) => -spread / 2 + (i * spread) / (n - 1)).sort((a, b) => Math.abs(b) - Math.abs(a));
  return (
    <>
      {order.map((a, i) => (
        <g key={a} transform={`rotate(${a}) scale(${s})`}><path d={d} fill={i % 2 ? 'var(--petal)' : 'var(--petal-2)'} {...outline} className="anim-unfurl" style={at('50% 100%', i * 50)} /></g>
      ))}
      <path d="M0 5C-9 3-12-3-11-9Q-6-4 0-10Q6-4 11-9C12-3 9 3 0 5Z" fill="var(--leaf-2)" />
    </>
  );
}

export function Bud({ delay = 0 }: { delay?: number }) {
  return (
    <g className="anim-unfurl" style={at('50% 100%', delay)}>
      <path d="M0 0C-13-7-10-21 0-28C10-21 13-7 0 0Z" fill="var(--petal)" {...outline} />
      <path d="M0-28C4-19 3-9 0 0C13-7 10-21 0-28Z" fill="var(--petal-2)" />
      <path d="M0 2C-8 0-10-7-8-12Q-4-7 0-13Q4-7 8-12C10-7 8 0 0 2Z" fill="var(--leaf-2)" />
    </g>
  );
}

const LEAVES = {
  oval: ['M0 0C6-15 21-17 30-10C25 3 11 6 0 0Z', 'M0 0C11 6 25 3 30-10C20-8 9-5 0 0Z'],
  narrow: ['M0 0C8-9 22-13 34-11C26-2 12 3 0 0Z', 'M0 0C12 3 26-2 34-11C22-8 10-4 0 0Z'],
  lobed: ['M0 0Q2-6 6-8L9-4Q9-12 14-15L17-8Q19-15 25-17L25-10Q30-13 35-11Q32-5 27-4L29 1Q23 2 20-1L19 5Q13 5 11 0L7 4Q3 4 0 0Z', 'M0 0Q3 4 7 4L11 0Q13 5 19 5L20-1Q23 2 29 1L27-4Q32-5 35-11Q17-8 0 0Z'],
  holly: ['M0 0Q3-7 1-11Q8-7 12-9Q14-12 13-16Q19-10 25-9Q27-11 27-14Q31-6 38 0Q31 6 27 14Q27 11 25 9Q19 10 13 16Q14 12 12 9Q8 7 1 11Q3 7 0 0Z', 'M0 0Q3 7 1 11Q8 7 12 9Q14 12 13 16Q19 10 25 9Q27 11 27 14Q31 6 38 0Z'],
  heart: ['M0 0C-5 7-18 4-17-8C-16-18-6-22 0-29C6-22 16-18 17-8C18 4 5 7 0 0Z', 'M0 0C5 7 18 4 17-8C16-18 6-22 0-29Z'],
};
export type LeafKind = keyof typeof LEAVES;

export function Leaf({ kind = 'oval', left, delay = 0, ...spot }: Spot & { kind?: LeafKind; left?: boolean }) {
  const [a, b] = LEAVES[kind];
  return (
    <Put {...spot} r={left ? -(spot.r ?? 0) : spot.r} flip={left}>
      <g className="anim-unfurl" style={at(kind === 'heart' ? '50% 100%' : '0% 70%', delay)}><path d={a} fill="var(--leaf)" /><path d={b} fill="var(--leaf-2)" /></g>
    </Put>
  );
}

/** A long leaf that rises straight from the soil. */
export function Blade({ x, lean, h, w = 5, delay = 0 }: { x: number; lean: number; h: number; w?: number; delay?: number }) {
  const y = (k: number) => 146 - h * k;
  const l = (k: number) => x + lean * k;
  const right = `${l(0.75) + w * 0.9} ${y(0.75)} ${l(0.2) + w * 1.5} ${y(0.4)} ${x + w * 0.6} 146`;
  return (
    <g className="anim-unfurl" style={at('50% 100%', delay)}>
      <path d={`M${x - w * 0.6} 146C${l(0.1) - w} ${y(0.4)} ${l(0.45) - w * 0.6} ${y(0.8)} ${l(1)} ${y(1)}C${right}Z`} fill="var(--leaf)" />
      <path d={`M${x} 146C${l(0.15)} ${y(0.4)} ${l(0.6)} ${y(0.75)} ${l(1)} ${y(1)}C${right}Z`} fill="var(--leaf-2)" />
    </g>
  );
}
