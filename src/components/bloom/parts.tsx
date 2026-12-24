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

export type PotKind = 'terracotta' | 'ceramic' | 'minimal' | 'painted' | 'basket' | 'vintage' | 'cup' | 'enamel';
const fine = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

/** Everything in front of the soil. The rim always covers x 46 to 114 at y 138, where the plants stand. */
export function Pot({ kind }: { kind: PotKind }) {
  const lip = <path d="M50 143h60v5q0 4-4 4H54q-4 0-4-4z" fill="var(--pot-rim)" />;
  switch (kind) {
    case 'ceramic':
      return <>{lip}<path d="M51 151h58c6 18-1 39-17 39H68c-16 0-23-21-17-39z" fill="var(--pot)" /><path d="M92 151h17c6 18-1 39-17 39h-9c12-7 15-24 9-39z" fill="var(--pot-2)" opacity="0.55" /><path d="M50 150h60c1 5 0 9-3 9s-3 9-7 9-3-7-7-7-3 13-8 13-3-11-8-11-3 6-7 6-3-9-7-9-4 7-8 5-6-8-5-15z" fill="var(--pot-rim)" /></>;
    case 'minimal':
      return <><path d="M48 142h64v44q0 4-4 4H52q-4 0-4-4z" fill="var(--pot)" /><path d="M95 142h17v44q0 4-4 4H95z" fill="var(--pot-2)" /><path d="M48 176h64" stroke="var(--pot-line)" strokeWidth="1.500" /></>;
    case 'painted':
      return <>{lip}<path d="M52 152h56l-6.500 33q-1 5-6 5H64.500q-5 0-6-5z" fill="var(--pot)" /><path d="M55.200 168h49.600l-2 10H57.200z" fill="var(--pot-2)" /><path d="M62 173h.01M71 173h.01M80 173h.01M89 173h.01M98 173h.01" stroke="var(--pot-line)" strokeWidth="4" {...fine} /><path d="M59 162q3.500-5 7 0t7 0 7 0 7 0 7 0 7 0" stroke="var(--pot-line)" strokeWidth="1.800" {...fine} /></>;
    case 'basket':
      return <><path d="M52 150h56l-4 36q-.5 4-5 4H61q-4.500 0-5-4z" fill="var(--pot)" /><path d="M53 158h54M54 166h52M55 174h50M56 182h48" stroke="var(--pot-2)" strokeWidth="2" {...fine} /><path d="M60 151v7M70 151v7M80 151v7M90 151v7M100 151v7M65 159v7M75 159v7M85 159v7M95 159v7M60.500 167v7M70 167v7M80 167v7M90 167v7M99.500 167v7M65 175v7M75 175v7M85 175v7M95 175v7" stroke="var(--pot-line)" strokeWidth="2" {...fine} /><path d="M48 147q4-5 8 0t8 0 8 0 8 0 8 0 8 0 8 0 8 0" stroke="var(--pot-rim)" strokeWidth="7" {...fine} /></>;
    case 'vintage':
      return <><path d="M50 151h60c0 17-9 25-20 27v3h6q4 0 4 5v4H60v-4q0-5 4-5h6v-3c-11-2-20-10-20-27z" fill="var(--pot)" /><path d="M94 151h16c0 17-9 25-20 27v3h6q4 0 4 5v4h-9v-9h-5v-4c7-4 9-14 8-26z" fill="var(--pot-2)" /><path d="M60 154q2 14 11 20M70 154q1 12 5 20M80 154v20M90 154q-1 12-5 20M100 154q-2 14-11 20" stroke="var(--pot-line)" strokeWidth="1.400" {...fine} /><path d="M46 143h68v3q0 6-5 6H51q-5 0-5-6z" fill="var(--pot-rim)" /></>;
    case 'cup':
      return <><path d="M108 152c14-4 18 16 1 20" stroke="var(--pot-2)" strokeWidth="4.500" {...fine} /><path d="M48 142h64c0 26-7 43-20 43H68c-13 0-20-17-20-43z" fill="var(--pot)" /><path d="M96 142h16c0 26-7 43-20 43h-8c10-9 13-24 12-43z" fill="var(--pot-2)" opacity="0.6" /><path d="M48.500 148h63" stroke="var(--pot-line)" strokeWidth="2" /><path d="M66 164c-5-6 3-9 4-4 1-5 9-2 4 4l-4 4z" fill="var(--pot-line)" /><path d="M44 185h72q-3 5-10 5H54q-7 0-10-5z" fill="var(--pot-rim)" /></>;
    case 'enamel':
      return <><path d="M48 146C40 158 38 172 44 180" stroke="var(--pot-line)" strokeWidth="2" {...fine} /><path d="M49 143h62l-7 44q-.5 3-4 3H60q-3.500 0-4-3z" fill="var(--pot)" /><path d="M94 143h17l-7 44q-.5 3-4 3h-9z" fill="var(--pot-2)" /><path d="M56 187h48q-.5 3-4 3H60q-3.500 0-4-3z" fill="var(--pot-line)" /><path d="M46 143h68" stroke="var(--pot-rim)" strokeWidth="5" {...fine} /><path d="M66 172c0-9 8-12 14-12 0 9-6 14-14 12zM66 172l-4 5" stroke="var(--pot-line)" strokeWidth="1.600" {...fine} /></>;
    default:
      return <>{lip}<path d="M52 152h56l-6.500 33q-1 5-6 5H64.500q-5 0-6-5z" fill="var(--pot)" /><path d="M90 152h18l-6.500 33q-1 5-6 5H87z" fill="var(--pot-2)" /></>;
  }
}

/** Four-pointed glints around a Golden Bloom. */
export const Glints = () => (
  <g fill="var(--glint)" stroke="var(--glint-line)" strokeWidth="0.9" strokeLinejoin="round">
    {([[28, 34, 1], [133, 46, 0.8], [36, 92, 0.6], [128, 100, 0.9], [112, 16, 0.6]] as const).map(([x, y, s], i) => <path key={x} transform={`translate(${x} ${y}) scale(${s})`} d="M0-9Q1-1 9 0Q1 1 0 9Q-1 1-9 0Q-1-1 0-9Z" className="anim-unfurl" style={at('50% 50%', i * 60)} />)}
  </g>
);

const SPRIGS = [['M64 141C54 135 46 128 41 114', 41, 114, -14], ['M96 141C106 135 114 128 119 114', 119, 114, 14], ['M60 142C48 141 36 138 27 129', 27, 129, -42]] as const;
/** Grafted onto the plant: one budding branch for each milestone, and a petal flower for a finished goal. */
export function Grafts({ branches, petal }: { branches: number; petal: boolean }) {
  return (
    <>
      {SPRIGS.slice(0, branches).map(([d, x, y, r]) => (
        <g key={x}>
          <path d={d} fill="none" stroke="var(--stem)" strokeWidth="2.200" strokeLinecap="round" />
          <Leaf x={x + (x < 80 ? 9 : -9)} y={y + 14} left={x > 80} s={0.42} r={-20} />
          <g transform={`translate(${x} ${y}) rotate(${r}) scale(0.62)`}>
            <path d="M0 0C-9-5-10-15 0-22C10-15 9-5 0 0Z" fill="var(--accent)" />
            <path d="M0-22C4-14 3-6 0 0C9-5 10-15 0-22Z" fill="var(--on-accent)" opacity="0.28" />
            <path d="M0 2C-8 0-9-6-7-10Q-3-6 0-9Q3-6 7-10C9-6 8 0 0 2Z" fill="var(--leaf-2)" />
          </g>
        </g>
      ))}
      {petal && (
        <g>
          <path d="M100 142C112 141 124 138 132 128" fill="none" stroke="var(--stem)" strokeWidth="2.200" strokeLinecap="round" />
          <g transform="translate(133 124)">
            {[0, 72, 144, 216, 288].map((a) => <path key={a} transform={`rotate(${a})`} d="M0 0C-6-3-6-10 0-12.500C6-10 6-3 0 0Z" fill="var(--accent)" stroke="var(--paper)" strokeWidth="0.900" />)}
            <circle r="3" fill="var(--heart)" />
          </g>
        </g>
      )}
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
