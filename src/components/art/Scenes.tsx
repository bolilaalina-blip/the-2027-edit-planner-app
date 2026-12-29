/** Original little scenes for the banners. They are drawn for a dark ground and are decoration only. */
import type { ReactNode } from 'react';

const C = { cream: '#fbeede', shade: '#e6cfbb', blush: '#efc3bd', rose: '#d98797', deep: '#a84f68', gold: '#f2c46d', amber: '#dc9a4a', leaf: '#9db58a', moss: '#728c62', clay: '#c98661', wood: '#a5694a' };
const line = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

function Scene({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 150 130" aria-hidden="true" className="block h-auto w-full">
      <ellipse cx="75" cy="119" rx="66" ry="7" fill="var(--banner-2)" />
      {children}
    </svg>
  );
}

const Sprig = ({ x, y, r = 0, s = 1 }: { x: number; y: number; r?: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M0 0C1-14-1-26 2-40" {...line} stroke={C.moss} strokeWidth="2.4" />
    {[[0, -10, -1], [0, -17, 1], [0, -25, -1], [1, -32, 1]].map(([a, b, d], i) => <path key={i} d={`M${a} ${b}q${d! * 6}-8 ${d! * 13}-7q${d! * -1} 9 ${d! * -13} 7z`} fill={i % 2 ? C.leaf : C.moss} />)}
    <path d="M2-39q-6-6 0-13q6 7 0 13z" fill={C.leaf} />
  </g>
);

const Coin = ({ x, y, r = 8 }: { x: number; y: number; r?: number }) => <g><circle cx={x} cy={y} r={r} fill={C.gold} /><circle cx={x} cy={y} r={r * 0.62} fill="none" stroke={C.amber} strokeWidth="1.600" /></g>;

/** A peony seen from the side: three rounds of petals. */
const Peony = ({ x, y, s = 1, a = C.rose, b = C.blush }: { x: number; y: number; s?: number; a?: string; b?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-17 2c-5-10 1-18 8-17 2-7 16-7 18 0 8-1 13 8 8 17-2 9-10 13-17 13s-15-4-17-13z" fill={a} />
    <path d="M-10 3c-4-9 2-13 6-11 2-4 8-3 9 0 5-1 8 4 5 11-2 6-6 8-10 8s-8-2-10-8z" fill={b} />
    <path d="M-5 4c-1-5 2-7 5-5 3-2 6 0 5 5-1 3-3 4-5 4s-4-1-5-4z" fill={C.cream} />
  </g>
);

function Candle() {
  return (
    <Scene>
      <circle cx="68" cy="42" r="38" fill={C.gold} opacity="0.1" /><circle cx="68" cy="42" r="24" fill={C.gold} opacity="0.14" />
      <Sprig x={114} y={116} r={10} s={1.35} />
      <ellipse cx="68" cy="114" rx="42" ry="7" fill={C.clay} /><ellipse cx="68" cy="112" rx="42" ry="6.500" fill={C.shade} />
      <path d="M43 64h50v42q0 7-7 7H50q-7 0-7-7z" fill={C.cream} />
      <path d="M83 64h10v42q0 7-7 7h-6q3-3 3-7z" fill={C.shade} />
      <ellipse cx="68" cy="64" rx="25" ry="6" fill={C.blush} /><ellipse cx="68" cy="65" rx="16" ry="3.400" fill={C.gold} opacity="0.75" />
      <path d="M52 82h26v16H52z" fill={C.rose} /><path d="M57 88h16M60 93h10" {...line} stroke={C.cream} strokeWidth="1.600" />
      <path d="M68 65V55" {...line} stroke="#5b3a2c" strokeWidth="2.400" />
      <g className="anim-flicker" style={{ transformOrigin: '68px 56px' }}><path d="M68 25c2 9 11 14 11 22 0 7-5 11-11 11s-11-4-11-11c0-8 9-13 11-22z" fill={C.amber} /><path d="M68 38c1 5 6 8 6 12 0 4-3 6-6 6s-6-2-6-6c0-4 5-7 6-12z" fill={C.cream} /></g>
      <path d="M17 108l24-7 2 6-24 7z" fill={C.deep} /><path d="M19 114l24-7v3l-24 7z" fill="#7c3a50" />
    </Scene>
  );
}

function House() {
  return (
    <Scene>
      <circle cx="122" cy="26" r="11" fill={C.gold} opacity="0.9" /><circle cx="127" cy="22" r="10" fill="var(--banner)" />
      <path d="M94 34V18h11v26z" fill={C.clay} /><path d="M99 13c-3-4 4-5 1-10" {...line} stroke={C.blush} strokeWidth="2.200" opacity="0.7" />
      <path d="M33 56h84v60H33z" fill={C.cream} /><path d="M99 56h18v60H99z" fill={C.shade} />
      <path d="M22 60L75 18l53 42-6 6-47-37-47 37z" fill={C.deep} /><path d="M33 57l42-33 42 33z" fill={C.blush} /><path d="M22 60L75 18l53 42-6 6-47-37-47 37z" fill={C.deep} />
      <circle cx="75" cy="46" r="7.500" fill={C.gold} /><path d="M75 38.500v15M67.500 46h15" stroke={C.cream} strokeWidth="1.800" />
      <path d="M43 72h20v19H43z" fill={C.gold} /><path d="M53 72v19M43 81h20" stroke={C.cream} strokeWidth="2.200" /><path d="M40 91h26v4H40z" fill={C.clay} />
      <path d="M46 91q2-7 5-1 2-8 5 0 3-6 5 1z" fill={C.rose} />
      <path d="M74 116V84q0-10 10-10t10 10v32z" fill={C.wood} /><path d="M78 116V85q0-7 6-7t6 7v31z" fill={C.clay} /><circle cx="87.500" cy="98" r="1.600" fill={C.gold} />
      <path d="M68 116h32v4H68z" fill={C.shade} />
      <path d="M8 118c-3-14 8-18 12-13 4-8 17-4 15 13z" fill={C.moss} /><path d="M108 118c-2-11 7-15 12-10 5-6 17-2 14 10z" fill={C.leaf} />
      {[[15, 111], [25, 107], [116, 113], [127, 110]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="2.200" fill={C.blush} />)}
    </Scene>
  );
}

function Jar() {
  return (
    <Scene>
      <path d="M43 36h64q9 7 9 18v48q0 15-15 15H49q-15 0-15-15V54q0-11 9-18z" fill={C.cream} opacity="0.16" />
      <clipPath id="scene-jar"><path d="M43 36h64q9 7 9 18v48q0 13-15 13H49q-15 0-15-13V54q0-11 9-18z" /></clipPath>
      <g clipPath="url(#scene-jar)">
        <path d="M34 84q20-10 41-3t41-1v38H34z" fill={C.amber} opacity="0.55" />
        {[[44, 108], [60, 110], [76, 108], [92, 110], [107, 108], [51, 96], [68, 97], [85, 95], [101, 96], [43, 85], [60, 84], [77, 83], [94, 84]].map(([x, y]) => <Coin key={`${x}${y}`} x={x!} y={y!} r={9} />)}
      </g>
      <Coin x={78} y={52} r={9} />
      <path d="M43 36h64q9 7 9 18v48q0 15-15 15H49q-15 0-15-15V54q0-11 9-18z" fill="none" stroke={C.cream} strokeWidth="2.600" /><path d="M44 58v34" {...line} stroke={C.cream} strokeWidth="4" opacity="0.65" />
      <path d="M40 20h70q4 0 4 4v9q0 4-4 4H40q-4 0-4-4v-9q0-4 4-4z" fill={C.rose} /><path d="M36 29h78v4q0 4-4 4H40q-4 0-4-4z" fill={C.deep} />
      <path d="M62 20h26v-3q0-3-3-3H65q-3 0-3 3z" fill="#5b2438" />
      <Coin x={18} y={111} r={8} /><Coin x={131} y={110} r={9} /><path d="M123 100q8 4 17 0" {...line} stroke={C.amber} strokeWidth="2" opacity="0" />
    </Scene>
  );
}

function Books() {
  return (
    <Scene>
      <path d="M20 98h92v19H20q-5 0-5-9.500T20 98z" fill={C.deep} /><path d="M24 101h88v13H24q-4 0-4-6.500t4-6.500z" fill={C.cream} /><path d="M26 105.500h84M26 109.500h84" stroke={C.shade} strokeWidth="1.300" />
      <path d="M28 80h80q5 0 5 9t-5 9H28z" fill={C.moss} /><path d="M28 83h76q4 0 4 6t-4 6H28z" fill={C.cream} /><path d="M29 87.500h77M29 91.500h77" stroke={C.shade} strokeWidth="1.300" />
      <path d="M26 62h74v18H26q-5 0-5-9t5-9z" fill={C.rose} /><path d="M30 65h70v12H30q-4 0-4-6t4-6z" fill={C.cream} /><path d="M32 69h67M32 73h67" stroke={C.shade} strokeWidth="1.300" />
      <path d="M82 77v14l4-4 4 4V77z" fill={C.gold} />
      <path d="M40 40h34v12q0 10-10 10H50q-10 0-10-10z" fill={C.cream} /><path d="M66 40h8v12q0 10-10 10h-4q6-2 6-10z" fill={C.shade} /><path d="M74 44h4q6 0 6 5.500T78 55h-5" {...line} stroke={C.cream} strokeWidth="3.400" /><ellipse cx="57" cy="40" rx="17" ry="3.600" fill={C.wood} />
      <path d="M52 32c-4-5 4-7 0-13M62 32c-4-5 4-7 0-13" {...line} stroke={C.blush} strokeWidth="2.200" opacity="0.7" />
      <path d="M113 117l11-72 15 2.500-11 70z" fill={C.blush} /><path d="M122.500 57l15 2.400M120.800 68l15 2.400" stroke={C.deep} strokeWidth="2.400" /><path d="M118 96l6 1" {...line} stroke={C.deep} strokeWidth="3" />
    </Scene>
  );
}

function Flower() {
  return (
    <Scene>
      <g {...line} strokeWidth="2.800"><path d="M72 78C70 60 62 52 53 42" stroke={C.moss} /><path d="M76 78C76 58 78 44 80 28" stroke={C.leaf} /><path d="M80 78C84 64 94 58 106 50" stroke={C.moss} /><path d="M78 76C90 70 104 74 116 76" stroke={C.leaf} /></g>
      <path d="M66 62c-14 2-22-4-24-12 12-3 21 2 24 12zM79 56c12 0 17-7 17-15-10 0-17 6-17 15z" fill={C.leaf} /><path d="M70 72c-12 6-24 3-29-4 10-7 23-5 29 4z" fill={C.moss} />
      <Peony x={80} y={26} s={1.15} /><Peony x={48} y={38} s={0.95} a={C.blush} b={C.cream} /><Peony x={109} y={46} s={0.9} a={C.deep} b={C.rose} />
      <path d="M113 76q3-9 10-5 4-6 8 1 1 8-7 8-9 1-11-4z" fill={C.blush} />
      <path d="M57 74h38q4 8 9 15 6 9 2 18-4 11-16 11H62q-12 0-16-11-4-9 2-18 5-7 9-15z" fill={C.cream} /><path d="M89 74h6q4 8 9 15 6 9 2 18-4 11-16 11h-8q12-3 14-13 2-9-3-17-4-6-4-14z" fill={C.shade} /><ellipse cx="76" cy="74" rx="19" ry="3.800" fill={C.clay} />
      <path d="M47 97q29 9 58 0" {...line} stroke={C.rose} strokeWidth="3" /><path d="M46 103q30 9 60 0" {...line} stroke={C.rose} strokeWidth="1.500" />
      <path d="M22 114q6-7 13-1-6 6-13 1zM120 115q5-6 11-1-5 5-11 1z" fill={C.blush} />
    </Scene>
  );
}

/** A window with the morning in it, and a cup on the sill. */
function Morning() {
  return (
    <Scene>
      <path d="M28 104V52q0-40 47-40t47 40v52z" fill={C.cream} /><path d="M35 100V53q0-34 40-34t40 34v47z" fill={C.blush} />
      <clipPath id="scene-window"><path d="M35 100V53q0-34 40-34t40 34v47z" /></clipPath>
      <g clipPath="url(#scene-window)"><circle cx="88" cy="60" r="28" fill={C.cream} opacity="0.35" /><circle cx="88" cy="60" r="16" fill={C.gold} /><path d="M30 84q20-16 42-5t48-7v32H30z" fill={C.rose} /><path d="M30 94q26-14 50-4t40-4v18H30z" fill={C.deep} /></g>
      <path d="M75 16v86M33 58h84" stroke={C.cream} strokeWidth="4" />
      <path d="M12 6q26 8 26 40-2 30-18 50-6 3-9-2 6-40 1-88z" fill={C.shade} /><path d="M20 9q6 40-3 82" {...line} stroke="#d3b7a1" strokeWidth="1.800" /><path d="M138 6q-26 8-26 40 2 30 18 50 6 3 9-2-6-40-1-88z" fill={C.shade} /><path d="M130 9q-6 40 3 82" {...line} stroke="#d3b7a1" strokeWidth="1.800" />
      <path d="M6 8h138" {...line} stroke={C.clay} strokeWidth="4.500" /><path d="M18 102h114v9H18z" fill={C.clay} /><path d="M18 108h114v4H18z" fill={C.wood} />
      <path d="M46 80h26v11q0 11-11 11h-4q-11 0-11-11z" fill={C.cream} /><path d="M72 84h3q5 0 5 5t-6 5h-3" {...line} stroke={C.cream} strokeWidth="3" /><ellipse cx="59" cy="80" rx="13" ry="3" fill={C.wood} /><path d="M55 73c-3-4 3-6 0-10M63 73c-3-4 3-6 0-10" {...line} stroke={C.cream} strokeWidth="2" opacity="0.85" />
      <path d="M96 90h18l-2.500 12h-13z" fill={C.deep} /><path d="M105 90q-9-3-10-13 9 1 10 13 1-12 10-14 0 11-10 14z" fill={C.moss} />
    </Scene>
  );
}

function Diary() {
  return (
    <Scene>
      <path d="M10 40q34-12 65 2 31-14 65-2v74q-34-10-65 3-31-13-65-3z" fill={C.deep} />
      <path d="M16 36q32-10 59 5v70q-28-13-59-5z" fill={C.cream} /><path d="M134 36q-32-10-59 5v70q28-13 59-5z" fill={C.cream} /><path d="M75 41q9-6 20-8v71q-11 2-20 7z" fill={C.shade} opacity="0.75" /><path d="M75 41q-6-4-13-6v70q8 2 13 6z" fill={C.shade} opacity="0.75" />
      <g {...line} stroke={C.rose} strokeWidth="2.200"><path d="M36 52q10-1 20 2M36 66q10-1 20 2M36 80q10-1 16 1" /></g>
      {[50, 64, 78].map((y, i) => <g key={y}><rect x="23" y={y - 3} width="8" height="8" rx="2.200" fill={i < 2 ? C.deep : 'none'} stroke={C.deep} strokeWidth="1.600" transform={`rotate(-4 27 ${y})`} />{i < 2 && <path d={`M25 ${y + 1}l1.600 1.800 3-3.800`} {...line} stroke={C.cream} strokeWidth="1.500" />}</g>)}
      <g transform="rotate(5 112 66)">{[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => <rect key={`${r}${c}`} x={95 + c * 9} y={44 + r * 10} width="6.500" height="7" rx="1.800" fill={(r * 4 + c) % 5 === 2 ? C.gold : (r + c) % 4 === 1 ? C.rose : C.shade} />))}</g>
      <path d="M70 37h9v44l-4.500-5-4.500 5z" fill={C.gold} />
      <g transform="rotate(-38 104 98)"><path d="M78 94h48v7H78z" fill={C.blush} /><path d="M126 94h8v7h-8z" fill={C.deep} /><path d="M78 94v7l-10-3.500z" fill={C.shade} /><path d="M71 96.300v2.400l-3.500-1.200z" fill="#5b3a2c" /></g>
    </Scene>
  );
}

function Hill() {
  return (
    <Scene>
      <circle cx="42" cy="38" r="26" fill={C.gold} opacity="0.12" /><circle cx="42" cy="38" r="15" fill={C.gold} />
      <path d="M4 116q14-46 42-46t44 46z" fill={C.moss} />
      <path d="M36 118q18-82 58-82t52 82z" fill={C.deep} /><path d="M94 36q40 0 52 82h-32q8-52-20-82z" fill="#8a3d55" />
      <path d="M60 118q30-6 30-16t-14-15q-12-6 4-14t9-20q-2-8 4-17 8 9 4 18-6 10 2 17t-1 17q-6 7 6 13 10 6 4 17z" fill={C.blush} />
      <path d="M95 38V9" {...line} stroke={C.cream} strokeWidth="3" /><path d="M96 9q11-6 19 0t15 0v16q-7 6-15 0t-19 0z" fill={C.rose} />
      <path d="M12 118c-1-8 6-11 9-7 4-6 13-2 11 7z" fill={C.leaf} />
      {[[122, 100], [128, 88], [53, 96]].map(([x, y]) => <g key={x}><path d={`M${x} ${y! + 10}v-6`} stroke={C.leaf} strokeWidth="2" /><circle cx={x} cy={y} r="4.200" fill={C.blush} /><circle cx={x} cy={y} r="1.600" fill={C.gold} /></g>)}
      <path d="M16 22q5-5 9 0 5-5 9 0M118 44q4-4 7 0 4-4 7 0" {...line} stroke={C.cream} strokeWidth="1.800" opacity="0.8" />
    </Scene>
  );
}

export const SCENES = { candle: Candle, house: House, jar: Jar, books: Books, flower: Flower, morning: Morning, diary: Diary, hill: Hill };
export type SceneName = keyof typeof SCENES;
