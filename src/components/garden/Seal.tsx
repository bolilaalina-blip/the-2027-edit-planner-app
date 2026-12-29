import { Icon, type IconName } from '@/components/Icon';
import type { Badge, SealShape } from '@/data/badges';

const ring = (n: number, r: number, bump: number) => {
  const p = (a: number, q: number) => `${(48 + q * Math.sin(a)).toFixed(1)} ${(48 - q * Math.cos(a)).toFixed(1)}`;
  const s = (2 * Math.PI) / n;
  return `M${p(0, r)}${Array.from({ length: n }, (_, i) => `Q${p((i + 0.5) * s, r + bump)} ${p((i + 1) * s, r)}`).join('')}Z`;
};
/** A postage stamp: half-round bites along every side. */
const perforated = () => {
  const bites = (n: number, dx: number, dy: number) => Array.from({ length: n }, () => `l${dx * 3} ${dy * 3}a3.200 3.200 0 0 0 ${dx * 6} ${dy * 6}l${dx * 3} ${dy * 3}`).join('');
  return `M12 6${bites(6, 1, 0)}${bites(7, 0, 1)}${bites(6, -1, 0)}${bites(7, 0, -1)}Z`;
};
const SHAPES: Record<SealShape, { out: string; line: string; y: number }> = {
  scallop: { out: ring(16, 39, 9), line: 'M48 14a34 34 0 1 0 .01 0z', y: 48 },
  round: { out: 'M48 5a43 43 0 1 0 .01 0z', line: 'M48 11a37 37 0 1 0 .01 0zM48 16a32 32 0 1 0 .01 0z', y: 48 },
  stamp: { out: perforated(), line: 'M19 13h58v70H19z', y: 48 },
  arch: { out: 'M12 90V44a36 38 0 0 1 72 0v46z', line: 'M18 84V45a30 32 0 0 1 60 0v39zM18 76h60', y: 47 },
  ribbon: { out: ring(20, 32, 6), line: 'M48 13a27 27 0 1 0 .01 0z', y: 40 },
};

/** The art of a badge. Locked ones are only an outline. */
export function Seal({ badge, locked, size = 88, animate }: { badge: Pick<Badge, 'shape' | 'color' | 'mark'>; locked?: boolean; size?: number; animate?: boolean }) {
  const { out, line, y } = SHAPES[badge.shape];
  const color = `var(--h-${badge.color})`;
  const number = /^\d+$/.test(badge.mark);
  const ink = locked ? 'var(--text-muted)' : 'var(--paper)';
  const big = (badge.mark.length > 2 ? 27 : 36) * (badge.shape === 'ribbon' ? 0.75 : 1);
  const lines = { fill: 'none', stroke: ink, strokeWidth: 1.2 };
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" className={`shrink-0 ${animate ? 'anim-seal' : ''}`}>
      {badge.shape === 'ribbon' && <path d="M32 62L24 92l12-5 7 8 5-24 5 24 7-8 12 5-8-30z" fill={locked ? 'none' : color} opacity={locked ? 1 : 0.75} stroke={locked ? 'var(--control)' : 'none'} strokeWidth="1.500" strokeDasharray="4 3" />}
      <path d={out} fill={locked ? 'var(--paper)' : color} stroke={locked ? 'var(--control)' : 'none'} strokeWidth="1.500" strokeDasharray={locked ? '4 3' : undefined} />
      {!locked && <path d={line} {...lines} opacity="0.8" />}
      {number
        ? <text x="48" y={y + big * 0.34} textAnchor="middle" fontFamily="'Libre Bodoni Variable', Georgia, serif" fontSize={big} fill={ink}>{badge.mark}</text>
        : <g transform={`translate(${48 - 18} ${y - 18}) scale(1.500)`} style={{ color: ink }}><Icon name={badge.mark as IconName} size={24} /></g>}
      {!locked && number && badge.shape !== 'ribbon' && <path d={`M34 ${y + 19}h28M42 ${y - 21}h12`} {...lines} strokeLinecap="round" />}
    </svg>
  );
}

/** A wreath with one pair of leaves for every level. */
export function LevelBadge({ level, size = 88, animate }: { level: number; size?: number; animate?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" className={`shrink-0 ${animate ? 'anim-seal' : ''}`}>
      <circle cx="48" cy="48" r="28" fill="var(--accent)" />
      <circle cx="48" cy="48" r="24" fill="none" stroke="var(--on-accent)" strokeWidth="1.200" opacity="0.8" />
      <path d="M48 88A40 40 0 0 1 24 16M48 88A40 40 0 0 0 72 16" fill="none" stroke="var(--stem)" strokeWidth="1.800" strokeLinecap="round" />
      {Array.from({ length: 7 }, (_, i) => [1, -1].map((side) => {
        const a = (158 - i * 20.500) * side;
        return <g key={`${i}${side}`} transform={`rotate(${a} 48 48) translate(48 8) rotate(${side > 0 ? -58 : 58})`}><path d="M0 0C-6-4-6-11 0-16C6-11 6-4 0 0Z" fill={i < level ? 'var(--leaf-2)' : 'var(--line)'} /></g>;
      }))}
      <text x="48" y="60" textAnchor="middle" fontFamily="'Libre Bodoni Variable', Georgia, serif" fontSize="34" fill="var(--on-accent)">{level}</text>
    </svg>
  );
}
