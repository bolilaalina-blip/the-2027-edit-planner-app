import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { Bloom, type Stage } from '@/components/bloom/Bloom';
import { Button } from '@/components/ui';
import { deviceToday, greeting } from '@/lib/dates';
import { calm } from '@/lib/motion';
import { play } from '@/lib/sound';
import { contrast, mix } from '@/lib/tint';
import { useStore } from '@/state/store';
import type { CoverKind } from '@/state/ui';
import { createPetals, smooth, type Petals, type Tones } from './petals';
import { petalOf, wordsOf } from './words';

const FONT = '"Libre Bodoni Variable", Georgia, serif';
/** Seconds. The whole story ends with a button, the daily one ends by itself. */
const STORY = { ready: 7.9, end: Infinity };
const DAILY = { ready: 0, end: 3.7 };
const LEAVE = 1.15;
const DARK = '#160a10';

/** The petals take the colours of the chosen look. The ground is always deep, so that they glow. */
function tones(): Tones {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string, or: string) => { const v = css.getPropertyValue(name).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : or; };
  let ground = get('--room', '#4a1a33');
  if (contrast(ground, '#ffffff') < 3) ground = get('--on-room', '#4a1a33');
  for (let i = 0; i < 20 && contrast(ground, '#ffffff') < 14.5; i++) ground = mix(ground, DARK, 0.12);
  const deep = get('--petal-2', '#d07e8c');
  return { ground, deep, core: mix(deep, DARK, 0.62), petal: get('--petal', '#e8a5ae'), heart: get('--heart', '#f0cb78') };
}

export function Cover({ kind, onOpened }: { kind: CoverKind; onOpened: () => void }) {
  const story = kind === 'story';
  const still = calm();
  const [data] = useState(() => useStore.getState().data);
  const [words] = useState(() => wordsOf(data));
  const [colours] = useState(tones);
  const [flat, setFlat] = useState(false); // no WebGL on this device
  const [ready, setReady] = useState(still || !story);
  const [leaving, setLeaving] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const ground = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const cloud = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLParagraphElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const opened = useRef(onOpened);
  opened.current = onOpened;
  const leave = useRef(() => opened.current());
  const { name, sounds } = data.settings;
  const { day, line } = petalOf(deviceToday());

  const pressed = useRef(false);
  const go = useCallback(() => { if (pressed.current) return; pressed.current = true; if (sounds) play('chime'); setLeaving(true); leave.current(); }, [sounds]);
  // The button that was pressed or focused may be gone by now: the keyboard stays inside the cover
  useEffect(() => { if (!box.current?.contains(document.activeElement) || document.activeElement === document.body) box.current?.focus({ preventScroll: true }); }, [ready]);

  useEffect(() => {
    let petals: Petals | null = null;
    let frame = 0;
    let gone = false;
    let t = still ? 30 : 0;
    let before = 0;
    let went: number | null = null;
    let room: number[] = []; // how far to the right each word may go
    let mute: boolean[] = [];
    let ratio = Math.min(devicePixelRatio || 1, 2);
    let slow = 0;
    const plan = story ? STORY : DAILY;
    const el = canvas.current!;
    const over = () => { if (!gone) { gone = true; cancelAnimationFrame(frame); opened.current(); } };
    const fail = () => { petals = null; cancelAnimationFrame(frame); leave.current = over; if (story) { setFlat(true); setReady(true); } else over(); };

    const show = () => {
      const out = went === null ? 0 : Math.min(1, (t - went) / LEAVE);
      petals!.draw({ t, out, gather: still ? 1 : 0 });
      const fade = 1 - smooth(0, 0.35, out);
      if (panel.current) panel.current.style.opacity = String(story ? fade : fade * smooth(0.5, 1.2, t));
      if (caption.current) caption.current.style.opacity = String(smooth(0.5, 1.4, t) * (1 - smooth(2.7, 3.4, t)) * fade);
      if (cloud.current) {
        const seen = smooth(0.3, 1.5, t) * (1 - smooth(2.9, 3.7, t)) * fade;
        cloud.current.style.opacity = String(seen);
        if (seen > 0) petals!.words(words.length).forEach(([x, y, near], i) => { const w = cloud.current!.children[i] as HTMLElement; w.style.transform = `translate(${Math.min(x, room[i]!).toFixed(1)}px, ${y.toFixed(1)}px)`; w.style.opacity = mute[i] ? '0' : String(0.55 + near * 0.45); });
      }
      if (out > 0) {
        // The planner appears in the heart of the flower
        const [x, y] = petals!.heart();
        const wide = smooth(0.12, 1, out) * Math.hypot(innerWidth, innerHeight) * 1.25;
        ground.current!.style.maskImage = `radial-gradient(circle at ${x}px ${y}px, transparent ${Math.max(0, wide - 160)}px, #000 ${wide}px)`;
      }
      return out;
    };
    const fit = () => {
      const wide = [...(cloud.current?.children ?? [])].map((w) => (w as HTMLElement).offsetWidth);
      room = wide.map((w) => innerWidth - w - 28);
      // Two columns of eight: a word that would touch its neighbour or the line in the middle stays out
      mute = wide.map((w, i) => (innerHeight < 480 && i % 8 === 3) || (i > 7 && w + wide[i - 8]! + 28 + innerWidth * 0.22 > innerWidth));
      petals?.size(innerWidth, innerHeight, ratio);
      if (petals && still) show();
    };
    const tick = (now: number) => {
      // A slow moment stretches the story instead of cutting a piece out of it
      const step = before ? (now - before) / 1000 : 0;
      t += Math.min(0.1, step);
      before = now;
      // A phone that cannot keep up gets a softer picture, not a jerky one
      slow = step > 0.04 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 12 && ratio > 1) { slow = 0; ratio = Math.max(1, ratio * 0.7); fit(); }
      if (went === null && t > plan.end) went = t;
      if (show() >= 1) return over();
      if (t >= plan.ready) setReady(true);
      frame = requestAnimationFrame(tick);
    };

    void Promise.race([document.fonts.load(`700 150px ${FONT}`, '2027'), new Promise((r) => setTimeout(r, 700))]).catch(() => null).then(() => {
      if (gone) return;
      try { petals = createPetals(el, { tones: colours, year: story, day: story ? null : day, font: FONT }); } catch { petals = null; }
      if (!petals) return fail();
      fit();
      if (still) { leave.current = over; show(); return; }
      leave.current = () => { went ??= t; };
      if (went === null && before === 0) frame = requestAnimationFrame(tick);
    });
    leave.current = over; // pressed before the first picture
    el.addEventListener('webglcontextlost', fail);
    addEventListener('resize', fit);
    return () => { gone = true; cancelAnimationFrame(frame); removeEventListener('resize', fit); el.removeEventListener('webglcontextlost', fail); petals?.dispose(); };
    // The opening is played once, as it was when it began.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hello = greeting(new Date().getHours());
  return (
    <div
      ref={box}
      tabIndex={-1}
      role="region"
      aria-label="Cover"
      onClick={story ? undefined : go}
      onKeyDown={(e) => e.key === 'Escape' && go()}
      style={{ '--ground': colours.ground, '--glow': colours.deep } as CSSProperties}
      className="fixed inset-0 z-50 overflow-hidden text-[#fff6ef] outline-none"
    >
      <div ref={ground} className="absolute inset-0 bg-[radial-gradient(circle_at_50%_36%,color-mix(in_srgb,var(--ground)_88%,var(--glow)),var(--ground)_72%)]" />
      <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none absolute inset-0 h-full w-full ${flat ? 'hidden' : ''}`} />
      {story && !still && !flat && (
        <>
          <div ref={cloud} aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-0 [text-shadow:0_0_6px_var(--ground),0_0_14px_var(--ground)]">{words.map((w) => <span key={w} className="absolute top-3 left-3 font-display text-[17px] whitespace-nowrap md:text-[20px]">{w}</span>)}</div>
          <p ref={caption} className="pointer-events-none absolute inset-x-6 top-1/2 -translate-y-1/2 text-center font-script text-[46px] leading-none text-balance opacity-0 [text-shadow:0_0_10px_var(--ground),0_0_30px_var(--ground)] md:text-[76px]">Every petal is a day</p>
        </>
      )}
      <div ref={panel} className={`absolute inset-0 flex flex-col ${story ? '' : 'opacity-0'}`}>
        {ready && (story ? (
          <div className="flex h-full flex-col items-center overflow-y-auto px-6 pt-6 pb-[calc(1.75rem+env(safe-area-inset-bottom))] text-center landscape:items-start landscape:justify-center landscape:px-[7vw] landscape:text-left">
            <p className="text-[15px] landscape:absolute landscape:top-6 [@media(max-height:480px)]:hidden">HerPlanToBloom</p>
            {flat && <Row />}
            <div className="anim-ink mt-auto landscape:mt-0 landscape:max-w-[44vw]">
              <h1 className="font-display text-[clamp(40px,14.5vw,76px)] leading-[0.98] tracking-[-0.02em] portrait:[@media(max-height:639px)]:text-[13vw] landscape:text-[clamp(44px,7.4vw,124px)]">The 2027 Edit</h1>
              <p className="mt-3 font-script text-[clamp(26px,8.6vw,36px)] leading-none landscape:text-[clamp(30px,3.6vw,56px)]">A year that grows with you</p>
              <p className="mx-auto mt-4 max-w-[34ch] landscape:mx-0">365 petals, one for each day. Plan them, live them, and watch the flower open.</p>
              <Button className="mt-6 min-h-13 bg-[#fff6ef]! px-9 text-[17px] text-(--ground)! outline-[#fff6ef]!" disabled={leaving} onClick={go}>Open my planner</Button>
            </div>
          </div>
        ) : (
          <div className="mt-auto [text-shadow:0_0_12px_var(--ground)] px-6 pb-[calc(16vh+env(safe-area-inset-bottom))] text-center landscape:my-auto landscape:max-w-[52vw] landscape:pb-0 landscape:pl-[7vw] landscape:text-left">
            <p className="font-display text-[clamp(38px,10.5vw,54px)] leading-[1.02] text-balance landscape:text-[clamp(38px,6vw,96px)]">{hello}{name.trim() && <>,<br />{name.trim()}</>}</p>
            <p className="mt-3 font-script text-[32px] leading-none landscape:text-[clamp(28px,3.2vw,48px)]">{line}</p>
          </div>
        ))}
      </div>
      {!leaving && !still && !(story && ready) && <button type="button" onClick={go} className="absolute top-[calc(0.75rem+env(safe-area-inset-top))] right-3 min-h-11 rounded-full px-5 font-medium outline-[#fff6ef]!">Skip</button>}
    </div>
  );
}

/** The five flowers of the first edition, for devices that cannot draw the big one. */
const Row = () => <div aria-hidden="true" className="mx-auto mt-auto flex w-full max-w-[760px] items-end justify-center gap-[1.5vw] landscape:hidden [&_svg]:h-auto [&_svg]:w-full">{([1, 2, 5, 3, 4] as Stage[]).map((s) => <div key={s} className={s === 5 ? 'w-[30%]' : 'w-[17%]'}><Bloom stage={s} /></div>)}</div>;
