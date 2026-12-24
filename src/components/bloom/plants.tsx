import type { ComponentType, ReactNode } from 'react';
import type { FlowerId } from '@/data/flowers';
import { Blade, Bud, Fan, Leaf, Put, Ring, Stem, at, outline, type LeafKind, type Spot } from './parts';

/** Stages 2 to 5 of every plant. The seed and the sprout are shared, in Bloom.tsx. */
type Grown = 2 | 3 | 4 | 5;
type Plant = (p: { stage: Grown; rest: (y: number) => string | undefined }) => ReactNode;

/* Heads seen from the front */

function OpenRose() {
  return (
    <>
      {[0, 72, 144, 216, 288].map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <g className="anim-unfurl" style={at('50% 100%', i * 60)}>
            <path d="M0 0C-21-8-22-30-9-33Q-3-34 0-29Q3-34 9-33C22-30 21-8 0 0Z" fill="var(--petal)" {...outline} />
            <path d="M0-2C-6-7-6-15 0-21C6-15 6-7 0-2Z" fill="var(--petal-2)" opacity="0.65" />
          </g>
        </g>
      ))}
      <circle r="7.500" fill="var(--heart)" />
      <path d="M-3-2h.01M2-3h.01M3 2h.01M-2 3h.01M0 0h.01" stroke="var(--pot-2)" strokeWidth="1.800" strokeLinecap="round" />
    </>
  );
}
const ROSE = 'M0 0C-17-7-18-26-8-30Q-3-31 0-27Q3-31 8-30C18-26 17-7 0 0Z';

const DAFFODIL = 'M0 0C-14-8-15-24 0-38C15-24 14-8 0 0Z';
const OpenDaffodil = () => (
  <>
    <Ring n={3} d={DAFFODIL} fill="var(--petal-2)" turn={60} />
    <Ring n={3} d={DAFFODIL} delay={150} />
    <g className="anim-unfurl" style={at('50% 50%', 350)}>
      <path d={frill(12, 14.5, 12)} fill="var(--heart)" {...outline} />
      <circle r="7.500" fill="var(--petal-line)" opacity="0.55" />
      <path d="M0-4v3M-3 2l2-2M3 2L1 0" stroke="var(--petal)" strokeWidth="2" strokeLinecap="round" />
    </g>
  </>
);
/** A closed wavy edge with n waves between two radii. */
function frill(n: number, out: number, inn: number) {
  const p = (r: number, a: number) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
  const step = (2 * Math.PI) / n;
  return `M${p(inn, 0)}${Array.from({ length: n }, (_, i) => `Q${p(out * 1.12, (i + 0.5) * step)} ${p(inn, (i + 1) * step)}`).join('')}Z`;
}

const POPPY = 'M0 0C-30-3-36-28-22-37Q-15-33-9-40Q0-35 9-40Q15-33 22-37C36-28 30-3 0 0Z';
const OpenPoppy = () => (
  <>
    <Ring n={2} d={POPPY} fill="var(--petal-2)" turn={90} />
    <Ring n={2} d={POPPY} delay={160} />
    <Ring n={4} d="M0-6C-7-9-7-17 0-20C7-17 7-9 0-6Z" fill="var(--heart)" turn={45} s={0.8} delay={300} />
    <circle r="7" fill="var(--leaf)" stroke="var(--heart)" strokeWidth="1.500" />
    <path d="M0-5V5M-4.500-2.500l9 5M-4.500 2.500l9-5" stroke="var(--heart)" strokeWidth="1.300" strokeLinecap="round" />
    <path d={dots(14, 12)} stroke="var(--heart)" strokeWidth="2.600" strokeLinecap="round" />
  </>
);
const dots = (n: number, r: number) => Array.from({ length: n }, (_, i) => { const a = (i * 2 * Math.PI) / n; return `M${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}h.01`; }).join('');

const ASTER = 'M0 0C-5-8-5-26 0-33C5-26 5-8 0 0Z';
const OpenAster = () => (
  <>
    <Ring n={15} d={ASTER} fill="var(--petal-2)" />
    <Ring n={15} d={ASTER} turn={12} s={0.84} delay={150} />
    <circle r="8.500" fill="var(--heart)" />
    <path d={dots(8, 5.5)} stroke="var(--petal-line)" strokeWidth="1.500" strokeLinecap="round" opacity="0.6" />
  </>
);

const MARIGOLD = 'M0 0C-10-6-14-21-9-27Q-4-24 0-28Q4-24 9-27C14-21 10-6 0 0Z';
const OpenMarigold = () => (
  <>
    <Ring n={11} d={MARIGOLD} fill="var(--petal-2)" s={1.2} />
    <Ring n={10} d={MARIGOLD} turn={16} s={0.96} delay={80} />
    <Ring n={8} d={MARIGOLD} fill="var(--petal-2)" s={0.72} delay={160} />
    <Ring n={7} d={MARIGOLD} turn={22} s={0.5} delay={240} />
    <circle r="4" fill="var(--heart)" />
  </>
);

const MUM = 'M0 0C-7-9-8-26-4-33Q0-37 4-33C8-26 7-9 0 0Z';
const OpenMum = () => (
  <>
    <Ring n={16} d={MUM} fill="var(--petal-2)" s={1.08} />
    <Ring n={14} d={MUM} turn={11} s={0.88} delay={70} />
    <Ring n={12} d={MUM} fill="var(--petal-2)" turn={4} s={0.68} delay={140} />
    <Ring n={9} d={MUM} turn={18} s={0.5} delay={210} />
    <Ring n={6} d={MUM} fill="var(--heart)" s={0.3} delay={280} />
  </>
);

const HELLEBORE = 'M0 0C-24-7-25-27 0-37C25-27 24-7 0 0Z';
const OpenHellebore = () => (
  <>
    <Ring n={5} d={HELLEBORE} />
    <Ring n={5} d="M0-3C-7-8-7-18 0-24C7-18 7-8 0-3Z" fill="var(--petal-2)" delay={150} />
    <path d={dots(14, 11)} stroke="var(--heart)" strokeWidth="4" strokeLinecap="round" />
    <path d={dots(9, 6.5)} stroke="var(--heart)" strokeWidth="3" strokeLinecap="round" />
    <circle r="4" fill="var(--leaf)" />
  </>
);

const VIOLET = 'M0 0C-13-5-16-23-5-27C7-30 14-12 0 0Z';
const OpenViolet = () => (
  <>
    <g className="anim-unfurl" style={at('50% 100%')}><path d={VIOLET} transform="rotate(-20)" fill="var(--petal-2)" {...outline} /><path d={VIOLET} transform="scale(-1 1) rotate(-20)" fill="var(--petal-2)" {...outline} /></g>
    <g className="anim-unfurl" style={at('50% 50%', 120)}><path d={VIOLET} transform="rotate(-88) scale(.92)" fill="var(--petal)" {...outline} /><path d={VIOLET} transform="scale(-1 1) rotate(-88) scale(.92)" fill="var(--petal)" {...outline} /></g>
    <g className="anim-unfurl" style={at('50% 0%', 240)}>
      <path d="M0 0C-17 5-18 24-7 27Q0 24 7 27C18 24 17 5 0 0Z" fill="var(--petal)" {...outline} />
      <path d="M0 5v13M-4 6l-3 10M4 6l3 10" fill="none" stroke="var(--petal-line)" strokeWidth="1.300" strokeLinecap="round" />
    </g>
    <path d="M0-3C-5-2-6 4 0 7C6 4 5-2 0-3Z" fill="var(--heart)" />
  </>
);

const Floret = () => (
  <>
    <Ring n={5} d="M0 0C-12-4-13-18 0-21C13-18 12-4 0 0Z" />
    <circle r="4.500" fill="var(--heart)" stroke="var(--petal-line)" strokeWidth="1" />
  </>
);

const Pea = () => (
  <g className="anim-unfurl" style={at('50% 100%')}>
    <path d="M0 3C-22 3-31-15-20-25Q-8-31 0-23Q8-31 20-25C31-15 22 3 0 3Z" fill="var(--petal)" {...outline} />
    <path d="M0 4C-14 5-17-8-8-14Q-1-16 0-8Q1-16 8-14C17-8 14 5 0 4Z" fill="var(--petal-2)" {...outline} />
    <path d="M0 4C-6 2-5-5 0-7C5-5 6 2 0 4Z" fill="var(--heart)" />
    <path d="M-6 4Q0 0 6 4Q3 9 0 9Q-3 9-6 4Z" fill="var(--leaf-2)" />
  </g>
);

/* Heads that hang: drawn downwards from the end of the stem */

const DROP = 'M0 4C-10 12-10 28 0 35C10 28 10 12 0 4Z';
function Snowdrop({ open }: { open: number }) {
  return (
    <g className="anim-unfurl" style={at('50% 0%')}>
      {open > 0 && <path d="M-6 9h12l3 14q-4 4-9 0q-5 4-9 0z" fill="var(--petal)" {...outline} />}
      {open > 0 && <path d="M-3 21q3-6 6 0" fill="none" stroke="var(--heart)" strokeWidth="2.600" strokeLinecap="round" />}
      {open > 0 ? <><path d={DROP} transform={`rotate(${open})`} fill="var(--petal)" {...outline} /><path d={DROP} transform={`rotate(${-open})`} fill="var(--petal)" {...outline} /></> : <path d={DROP} transform="scale(.86)" fill="var(--petal)" {...outline} />}
      <ellipse cy="3.500" rx="4.600" ry="5.500" fill="var(--leaf-2)" />
    </g>
  );
}
const Bell = ({ open }: { open: boolean }) => (
  <g className="anim-unfurl" style={at('50% 0%')}>
    {open ? (
      <>
        <path d="M0 10v7" stroke="var(--heart)" strokeWidth="3" strokeLinecap="round" />
        <path d="M-7 1C-10 7-10 11-13 15Q-8 13-5 17Q0 13 5 17Q8 13 13 15C10 11 10 7 7 1Q0-6-7 1Z" fill="var(--petal)" {...outline} />
      </>
    ) : <circle cy="4" r="5.500" fill="var(--petal)" {...outline} />}
  </g>
);

/* Plants */

type Head = ComponentType;
interface Branch extends Spot { d: string; w?: number }

/** One stem per flower. The first branch is the main one and opens first. */
function branching(o: { petal: string; Open: Head; n?: number; spread?: number; k?: number; branches: Branch[]; leaves: (Spot & { kind: LeafKind; left?: boolean; from?: Grown })[]; short: string; extra?: (stage: Grown) => ReactNode; under?: (stage: Grown) => ReactNode }): Plant {
  return function Branching({ stage, rest }) {
    return (
      <>
        {o.under?.(stage)}
        {stage === 2 ? <Stem d={o.short} /> : o.branches.map((b, i) => (stage > 3 || i === 0 || i === 1 ? <Stem key={i} d={b.d} w={b.w ?? (i ? 2.6 : 3.8)} /> : null))}
        {o.leaves.filter((l) => stage >= (l.from ?? 2)).map((l, i) => <Leaf key={i} {...l} delay={i * 60} />)}
        {o.extra?.(stage)}
        {stage > 2 && o.branches.map((b, i) => {
          if (stage === 3 && i > 1) return null;
          const s = b.s ?? 1;
          const head = stage === 5 ? <o.Open /> : stage === 4 && i === 0 ? <Fan d={o.petal} n={o.n} spread={o.spread} s={o.k} /> : <Bud />;
          return <g key={i} transform={rest(b.y)}><Put x={b.x} y={stage === 5 ? b.y : b.y + 4} r={b.r} s={stage === 5 ? s : i ? Math.min(0.8, s + 0.1) : 1}>{head}</Put></g>;
        }).reverse()}
      </>
    );
  };
}

const MAIN = 'M80 146C75 116 86 84 79 52';
const oval = (kind: LeafKind): (Spot & { kind: LeafKind; left?: boolean; from?: Grown })[] => [
  { kind, x: 79, y: 131, left: true, r: -8 },
  { kind, x: 79, y: 120, r: -8, s: 1.05 },
  { kind, x: 81, y: 106, left: true, r: -10, s: 0.95 },
  { kind, x: 82, y: 94, r: -14, s: 0.85 },
];
const SHORT = 'M80 146C75 128 85 108 81 88';

const rose = branching({
  petal: ROSE, Open: OpenRose, short: SHORT, leaves: oval('oval'),
  branches: [{ x: 78, y: 50, s: 1.08, d: MAIN }, { x: 113, y: 72, s: 0.56, r: 24, d: 'M81 100Q101 94 109 78' }, { x: 45, y: 77, s: 0.5, r: -24, d: 'M81 92Q60 92 48 80' }],
});
const poppy = branching({
  petal: POPPY, Open: OpenPoppy, n: 3, spread: 70, k: 0.8, short: SHORT, leaves: oval('lobed'),
  branches: [{ x: 76, y: 50, s: 1.02, d: 'M80 146C76 116 86 84 76 52' }, { x: 119, y: 80, s: 0.5, r: 20, d: 'M81 118Q108 112 116 84' }],
});
const aster = branching({
  petal: ASTER, Open: OpenAster, n: 9, spread: 120, k: 0.9, short: SHORT, leaves: oval('narrow'),
  branches: [{ x: 80, y: 42, s: 0.88, d: 'M80 146C76 116 84 80 80 44' }, { x: 116, y: 68, s: 0.68, r: 10, d: 'M81 108Q104 98 113 72' }, { x: 42, y: 70, s: 0.68, r: -14, d: 'M81 100Q54 98 45 74' }],
});
const marigold = branching({
  petal: MARIGOLD, Open: OpenMarigold, n: 7, spread: 110, short: SHORT, leaves: oval('lobed'),
  branches: [{ x: 74, y: 52, d: 'M80 146C76 116 84 84 75 54' }, { x: 119, y: 78, s: 0.56, r: 12, d: 'M81 116Q106 108 116 82' }],
});
const chrysanthemum = branching({
  petal: MUM, Open: OpenMum, n: 9, spread: 120, k: 0.95, short: SHORT, leaves: oval('lobed'),
  branches: [{ x: 84, y: 48, s: 0.98, d: 'M80 146C76 116 86 84 84 50' }, { x: 40, y: 80, s: 0.55, r: -14, d: 'M81 114Q54 108 43 84' }, { x: 122, y: 88, s: 0.46, r: 14, d: 'M81 120Q110 114 119 92' }],
});
const daffodil = branching({
  petal: DAFFODIL, Open: OpenDaffodil, spread: 80, k: 0.85, short: 'M80 146C78 130 80 120 80 104', leaves: [],
  under: (s) => <><Blade x={70} lean={-26} h={s === 2 ? 66 : 88} /><Blade x={92} lean={24} h={s === 2 ? 54 : 74} delay={80} /><Blade x={84} lean={8} h={s === 2 ? 78 : 62} delay={140} /></>,
  branches: [{ x: 68, y: 48, r: -6, d: 'M78 146C74 112 78 80 68 50' }, { x: 113, y: 74, s: 0.66, r: 12, d: 'M84 146C88 118 104 104 112 78', w: 3.2 }],
});
const hollyrose = branching({
  petal: HELLEBORE, Open: OpenHellebore, n: 3, spread: 70, k: 0.8, short: SHORT,
  leaves: [{ kind: 'holly', x: 79, y: 128, left: true, r: -16, s: 1.05 }, { kind: 'holly', x: 80, y: 122, r: -14, s: 1.05 }, { kind: 'holly', x: 81, y: 104, left: true, r: -30, s: 0.85 }, { kind: 'holly', x: 82, y: 96, r: -34, s: 0.8, from: 2 }],
  extra: (s) => s > 3 && [[70, 122], [77, 128], [84, 121]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="5" fill="var(--berry)" /><path d={`M${x! - 1.5} ${y! - 2}h.01`} stroke="var(--petal)" strokeWidth="1.800" strokeLinecap="round" /></g>),
  branches: [{ x: 76, y: 50, s: 1.02, d: 'M80 146C75 116 86 84 77 52' }, { x: 118, y: 80, s: 0.58, r: 16, d: 'M81 112Q106 106 115 84' }],
});

const violet: Plant = ({ stage, rest }) => {
  const heads: Branch[] = [{ x: 80, y: 60, s: 0.92, d: 'M80 146C76 118 84 88 80 62' }, { x: 44, y: 82, s: 0.72, r: -10, d: 'M78 146C72 122 52 112 45 84' }, { x: 117, y: 78, s: 0.74, r: 10, d: 'M82 146C90 122 110 108 116 80' }];
  return (
    <>
      {stage > 2 && heads.map((h, i) => (stage > 3 || i < 2) && <Stem key={i} d={h.d} w={2.8} />)}
      {stage === 2 && <Stem d="M80 146V108M76 146Q70 124 56 118M84 146Q90 124 105 116" w={2.8} />}
      <Leaf kind="heart" x={57} y={126} r={-42} s={0.95} /><Leaf kind="heart" x={104} y={126} r={42} s={0.95} delay={70} />
      <Leaf kind="heart" x={80} y={stage === 2 ? 112 : 134} s={stage === 2 ? 1.1 : 0.9} delay={140} />
      {stage > 2 && heads.map((h, i) => (stage > 3 || i < 2) && (
        <g key={i} transform={rest(h.y)}><Put x={h.x} y={stage === 5 ? h.y : h.y + 4} r={h.r} s={stage === 5 ? h.s : 0.8}>{stage === 5 ? <OpenViolet /> : stage === 4 && !i ? <Fan d={VIOLET} n={3} spread={60} /> : <Bud />}</Put></g>
      ))}
    </>
  );
};

const snowdrop: Plant = ({ stage, rest }) => {
  const heads: Branch[] = [{ x: 101, y: 53, s: 1.12, d: 'M79 146C74 112 70 66 84 47Q94 37 101 53' }, { x: 41, y: 77, s: 0.94, d: 'M74 146C68 118 66 88 58 74Q48 62 41 77' }, { x: 126, y: 97, s: 0.78, d: 'M86 146C92 122 102 100 113 91Q122 86 126 97' }];
  const angle = { 2: 0, 3: 0, 4: 15, 5: 27 }[stage];
  return (
    <>
      <Blade x={68} lean={-30} h={stage === 2 ? 60 : 56} /><Blade x={92} lean={28} h={stage === 2 ? 52 : 48} delay={70} /><Blade x={80} lean={4} h={stage === 2 ? 78 : 60} delay={140} />
      {stage > 2 && heads.map((h, i) => (stage > 3 || i < 2) && <Stem key={i} d={h.d} w={2.8} />)}
      {stage > 2 && heads.map((h, i) => (stage > 3 || i < 2) && <g key={i} transform={rest(h.y)}><Put x={h.x} y={h.y} s={h.s}><Snowdrop open={i && stage === 4 ? 0 : angle} /></Put></g>)}
    </>
  );
};

const lily: Plant = ({ stage, rest }) => {
  const right = [[78, 42], [90, 38], [102, 42], [112, 52], [119, 65], [123, 79]];
  const left = [[66, 84], [56, 80], [46, 85], [38, 95]];
  const bells = (list: number[][], from: number) => list.map(([x, y], i) => <Put key={x} x={x!} y={y!} s={1.02 - i * 0.07}><Bell open={stage === 5 || (stage === 4 && i < from)} /></Put>);
  return (
    <>
      {stage > 2 && <Stem d="M80 146C72 112 66 66 78 44Q92 26 110 48Q120 62 123 78" w={2.8} />}
      {stage > 3 && <Stem d="M76 146C76 120 74 96 66 86Q54 70 42 88L38 95" w={2.6} />}
      {stage > 2 && <g transform={rest(60)}>{bells(right, 3)}{stage > 3 && bells(left, 0)}</g>}
      <Blade x={66} lean={-24} h={stage === 2 ? 74 : 58} w={13} /><Blade x={95} lean={28} h={stage === 2 ? 84 : 72} w={14} delay={90} />
    </>
  );
};

const larkspur: Plant = ({ stage, rest }) => {
  const spots = [[66, 100], [95, 97], [79, 87], [62, 78], [97, 75], [79, 66], [66, 56], [92, 53], [79, 45]] as const;
  const open = { 2: 0, 3: 0, 4: 5, 5: 9 }[stage];
  return (
    <>
      <Stem d={stage === 2 ? SHORT : 'M80 146C77 110 82 70 80 18'} w={3.6} />
      <Leaf kind="lobed" x={79} y={132} left r={-6} s={1.1} /><Leaf kind="lobed" x={80} y={126} r={-6} s={1.1} delay={60} />
      {stage < 4 && <><Leaf kind="lobed" x={80} y={112} left r={-16} s={0.9} delay={120} /><Leaf kind="lobed" x={81} y={104} r={-18} s={0.8} delay={180} /></>}
      {stage > 2 && (
        <g transform={rest(60)}>
          {[[74, 34, 0.42, -20], [86, 30, 0.38, 20], [80, 24, 0.36, 0]].map(([x, y, s, r]) => <Put key={x} x={x!} y={y!} s={s!} r={r!}><Bud /></Put>)}
          {spots.slice(stage === 3 ? 3 : 0).map(([x, y], i) => ({ x, y, i: stage === 3 ? 9 : i })).reverse().map(({ x, y, i }) => <Put key={`${x}${y}`} x={x} y={i < open ? y : y + 5} r={i < open ? i * 25 : (x - 80) * 1.6} s={i < open ? 0.82 - i * 0.032 : 0.52}>{i < open ? <Floret /> : <Bud />}</Put>)}
        </g>
      )}
    </>
  );
};

const sweetpea: Plant = ({ stage, rest }) => {
  const spots: Spot[] = [{ x: 76, y: 88, r: -14, s: 0.78 }, { x: 103, y: 76, r: 16, s: 0.78 }, { x: 68, y: 57, r: -14, s: 0.72 }, { x: 97, y: 44, r: 12, s: 0.68 }, { x: 74, y: 30, r: -8, s: 0.56 }];
  const open = { 2: 0, 3: 0, 4: 2, 5: 5 }[stage];
  return (
    <>
      <Stem d={stage === 2 ? SHORT : 'M80 146C74 118 96 98 87 74S80 44 82 26'} w={3.2} />
      <path d={stage === 2 ? 'M81 92C92 78 104 84 100 92S88 92 93 84' : 'M86 112C104 104 120 112 116 121S102 122 107 113M82 122C64 116 46 116 44 106S56 96 57 105'} fill="none" stroke="var(--stem)" strokeWidth="1.800" strokeLinecap="round" />
      <Leaf x={78} y={134} left s={0.95} r={-4} /><Leaf x={79} y={130} s={0.95} r={-4} delay={60} />
      {stage < 4 && <><Leaf x={81} y={112} left s={0.85} r={-14} delay={120} /><Leaf x={84} y={106} s={0.85} r={-14} delay={180} /></>}
      {stage > 2 && <g transform={rest(60)}>{spots.map((p, i) => ({ p, i })).slice(stage === 3 ? 2 : 0).reverse().map(({ p, i }) => <Put key={i} {...p} s={i < open ? p.s! * 1.12 : 0.6}>{i < open ? <Pea /> : <Bud />}</Put>)}</g>}
    </>
  );
};

const SEPAL = 'M0 0C-9-6-10-22 0-29C10-22 9-6 0 0Z';
const WING = 'M0 0C2-20 20-27 29-17C35-8 24 6 0 0Z';
const Orchid = () => (
  <>
    <Ring n={3} d={SEPAL} fill="var(--petal-2)" />
    <g className="anim-unfurl" style={at('0% 100%', 120)}><path d={WING} fill="var(--petal)" {...outline} /><path d="M5-4Q14-12 23-13" fill="none" stroke="var(--petal-line)" strokeWidth="1" strokeLinecap="round" /></g>
    <g className="anim-unfurl" style={at('100% 100%', 120)}><g transform="scale(-1 1)"><path d={WING} fill="var(--petal)" {...outline} /><path d="M5-4Q14-12 23-13" fill="none" stroke="var(--petal-line)" strokeWidth="1" strokeLinecap="round" /></g></g>
    <g className="anim-unfurl" style={at('50% 0%', 260)}><path d="M0-3C-9 0-10 9-4 11Q-5 17 0 20Q5 17 4 11C10 9 9 0 0-3Z" fill="var(--heart)" {...outline} /><path d="M0 0v7" stroke="var(--petal-line)" strokeWidth="1.600" strokeLinecap="round" /></g>
  </>
);
/** The rare one: an arching spray above two broad leaves. */
const orchid: Plant = ({ stage, rest }) => {
  const spots: Spot[] = [{ x: 62, y: 76, s: 0.8, r: -8 }, { x: 80, y: 47, s: 0.84, r: -4 }, { x: 106, y: 46, s: 0.74, r: 8 }, { x: 122, y: 70, s: 0.6, r: 16 }];
  const open = { 2: 0, 3: 0, 4: 2, 5: 4 }[stage];
  return (
    <>
      <Stem d={stage === 2 ? 'M80 146C74 126 68 112 72 90' : 'M80 146C66 118 54 84 72 56Q92 28 116 52Q126 62 130 88'} w={3} />
      {stage > 2 && <g transform={rest(60)}>
        <Put x={130} y={90} s={0.36} r={160}><Bud /></Put><Put x={128} y={80} s={0.42} r={120}><Bud /></Put>
        {spots.map((p, i) => ({ p, i })).slice(stage === 3 ? 1 : 0).reverse().map(({ p, i }) => <Put key={i} {...p} s={i < open ? p.s : 0.62}>{i < open ? <Orchid /> : <Bud />}</Put>)}
      </g>}
      <Leaf kind="oval" x={78} y={144} left s={1.45} r={6} /><Leaf kind="oval" x={82} y={144} s={1.5} r={4} delay={70} /><Leaf kind="oval" x={80} y={142} s={1.1} r={-22} delay={140} />
    </>
  );
};

export type PlantId = FlowerId | 'orchid';
export const PLANTS: Record<PlantId, Plant> = { snowdrop, violet, daffodil, sweetpea, lily, rose, larkspur, poppy, aster, marigold, chrysanthemum, hollyrose, orchid };
export const BLADED: PlantId[] = ['snowdrop', 'daffodil', 'lily'];
