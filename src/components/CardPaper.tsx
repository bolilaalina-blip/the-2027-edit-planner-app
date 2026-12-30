import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { DARK, FAINT, PAPER, TONES, frame, picture, type CardColor, type CardPattern, type CardPicture as Name } from '@/lib/cardArt';
import { CARD_PATTERNS, HABIT_COLORS } from '@/lib/model';

/** A printed card with a painted frame. It is paper, so it looks the same by day and at night. */
export function CardPaper({ pattern, color, snug, children }: { pattern: CardPattern; color: CardColor; /** Less room around the words. */ snug?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [[w, h], setSize] = useState([0, 0]);
  useLayoutEffect(() => {
    const e = box.current!;
    const measure = () => setSize([e.offsetWidth, e.offsetHeight]);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(e);
    return () => watch.disconnect();
  }, []);
  const edge = w < 420 ? (snug ? 15 : 20) : 24;
  const art = useMemo(() => (w && h ? frame(w, h, edge, pattern, color) : ''), [w, h, edge, pattern, color]);
  const { ink, pale } = TONES[color];
  const paper = { '--paper': PAPER, '--bg': PAPER, '--card': PAPER, '--well': '#f4ebe5', '--cta': ink, '--on-cta': '#ffffff', '--edge': '0 0 transparent', '--ink': DARK, '--text-muted': FAINT, '--accent': ink, '--on-accent': '#ffffff', '--soft': pale, '--line': '#e3d6cf', '--control': '#94807a', padding: edge + (snug ? (w < 420 ? 8 : 14) : 13) } as CSSProperties;
  return (
    <div style={{ '--page': 'var(--bg)' } as CSSProperties}>
      <div ref={box} style={paper} className="relative overflow-hidden rounded-[6px] scheme-light bg-paper text-ink shadow-card">
        <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" className="absolute inset-0" dangerouslySetInnerHTML={{ __html: art }} />
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}

export function CardPicture({ name, color }: { name: Name; color: CardColor }) {
  const art = useMemo(() => picture(name, color), [name, color]);
  return <svg viewBox="0 0 48 48" aria-hidden="true" className="block h-full w-full" dangerouslySetInnerHTML={{ __html: art }} />;
}

const NAMES: Record<CardPattern, string> = { stripes: 'Stripes', gingham: 'Gingham', grid: 'Lines', meadow: 'Meadow' };
/** The paint of a card: four frames, six colours. */
export function LookFields({ pattern, color, onPattern, onColor }: { pattern: CardPattern; color: CardColor; onPattern: (p: CardPattern) => void; onColor: (c: CardColor) => void }) {
  return (
    <>
      <div role="group" aria-label="Frame"><p className="mb-1 text-[15px] font-medium">Frame</p><div className="grid grid-cols-4 gap-2">
        {CARD_PATTERNS.map((p) => <button key={p} type="button" aria-label={NAMES[p]} aria-pressed={pattern === p} onClick={() => onPattern(p)} className="min-h-12 rounded-[8px] border-2 border-transparent p-0.5 aria-pressed:border-accent"><svg viewBox="0 0 96 64" aria-hidden="true" className="block w-full rounded-[4px]" dangerouslySetInnerHTML={{ __html: frame(96, 64, 13, p, color) }} /></button>)}
      </div></div>
      <div role="group" aria-label="Colour" className="flex justify-between">
        {HABIT_COLORS.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={color === c} onClick={() => onColor(c)} className="grid h-11 w-11 place-items-center rounded-full border-2 border-transparent aria-pressed:border-ink"><span className="h-8 w-8 rounded-full" style={{ background: `linear-gradient(120deg, ${TONES[c].a} 50%, ${TONES[c].b} 50%)` }} /></button>)}
      </div>
    </>
  );
}
