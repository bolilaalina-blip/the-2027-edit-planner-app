import { useLayoutEffect, useRef, useState } from 'react';
import { MARKS, markPassed } from '@/lib/money';

const ROWS = 17;
const EACH = 7;
const GOLD = ['#e2b661', '#d6a64c', '#ebc678'];
/** A pile that looks thrown in: rows of coins with small, fixed differences. The lowest come first. */
const COINS = Array.from({ length: ROWS * EACH }, (_, i) => {
  const row = Math.floor(i / EACH);
  const spot = (i * 3) % EACH;
  return { x: 26 + spot * 10.8 + (row % 2) * 4 + ((i * 7) % 5) - 2, y: 143 - row * 5.7 - ((i * 11) % 4) * 0.7, turn: ((i * 13) % 21) - 10, color: GOLD[(i * 5 + row) % 3]! };
});
const BODY = 'M30 34C21 39 15 45 15 56v78q0 16 16 16h58q16 0 16-16V56c0-11-6-17-15-22z';
const top = (share: number) => 146 - share * ROWS * 5.7;

/**
 * A glass jar with coins. They fall in when the level rises and leave when it drops; both are the same transition played
 * in two directions. Marks stand at every quarter, and passing one gives a short sparkle.
 */
export function GlassJar({ share, marks, full }: { share: number; marks?: boolean; full?: boolean }) {
  const level = Math.max(0, Math.min(1, share));
  const count = Math.max(level > 0 ? 3 : 0, Math.round(level * COINS.length));
  const [before, setBefore] = useState({ share, count });
  const [party, setParty] = useState(0);
  const last = useRef(share);
  useLayoutEffect(() => {
    if (share === last.current) return;
    if (marks && markPassed(last.current, share)) setParty((n) => n + 1);
    setBefore({ share: last.current, count: Math.max(last.current > 0 ? 3 : 0, Math.round(Math.min(1, last.current) * COINS.length)) });
    last.current = share;
  }, [share, marks]);
  const [from, to] = [Math.min(before.count, count), Math.max(before.count, count)];
  const step = Math.min(28, 380 / Math.max(1, to - from));
  return (
    <svg width="118" height="152" viewBox="0 0 122 157" aria-hidden="true" className="shrink-0 overflow-visible" data-coins={count}>
      <path d={BODY} fill="var(--bg)" />
      <g stroke="#9a6d22" strokeWidth="0.7">
        {COINS.map((c, i) => {
          const inside = i < count;
          return <ellipse key={i} cx={c.x} cy={c.y} rx="8.6" ry="3.7" fill={c.color} transform={`rotate(${c.turn} ${c.x} ${c.y})`} className="transition-[translate,opacity] duration-450 ease-in" style={{ opacity: inside ? 1 : 0, translate: inside ? '0 0' : `0 ${24 - c.y}px`, transitionDelay: `${i >= from && i < to ? (inside ? i - from : to - i) * step : 0}ms` }} />;
        })}
      </g>
      {/* One more coin for amounts that are too small to move the level */}
      {share > before.share && <ellipse key={share} cx="60" cy={top(level)} rx="8.6" ry="3.7" fill={GOLD[2]} stroke="#9a6d22" strokeWidth="0.7" className="anim-coin" />}
      <path d={BODY} fill="var(--paper)" opacity="0.14" />
      <path d="M24 58v70M31 50v9" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
      <path d={BODY} fill="none" stroke="var(--control)" strokeWidth="2" />
      {full ? (
        <g className={party ? 'anim-lid' : undefined}><rect x="25" y="14" width="70" height="19" rx="5" fill="#cfa45c" stroke="#9a6d22" /><path d="M31 20.500h58M31 26.500h58" stroke="#9a6d22" strokeWidth="1.200" opacity="0.6" />
          <path d="M22 42h76" stroke="var(--accent)" strokeWidth="4.500" /><path d="M60 42c-5-9-17-9-16-2 1 5 11 5 16 2zM60 42c5-9 17-9 16-2-1 5-11 5-16 2zM60 42l-7 13M60 42l7 13" fill="var(--accent)" stroke="var(--accent)" strokeWidth="2" strokeLinejoin="round" /></g>
      ) : <ellipse cx="60" cy="32" rx="32" ry="5" fill="var(--paper)" stroke="var(--control)" strokeWidth="2" />}
      {marks && MARKS.map((m) => <path key={m} d={`M${m === 1 ? 93 : 95} ${top(m)}h${m === 1 ? 11 : 9}`} stroke={level >= m ? 'var(--accent)' : 'var(--control)'} strokeWidth={level >= m ? 3 : 2} strokeLinecap="round" />)}
      {marks && MARKS.map((m) => <circle key={m} cx="113" cy={top(m)} r={level >= m ? 4 : 3} fill={level >= m ? 'var(--accent)' : 'none'} stroke={level >= m ? 'var(--accent)' : 'var(--control)'} strokeWidth="1.500" />)}
      {party > 0 && <g key={party}>{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0-5 1.300-1.300 5 0 1.300 1.300 0 5-1.300 1.300-5 0-1.300-1.300z" fill={i % 3 ? '#e2b661' : 'var(--accent)'} className="anim-spark" style={{ '--a': `${i * 30}deg`, '--far': `${58 + (i % 3) * 13}px` } as object} />)}</g>}
    </svg>
  );
}
