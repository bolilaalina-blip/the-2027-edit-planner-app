import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { tones } from '@/features/cover/tones';
import { whenFree } from '@/features/room/free';
import { roomOf } from '@/features/room/RoomStyles';
import type { Room3D } from '@/features/room/scene';
import { useRoomState } from '@/features/room/state';
import { calm } from '@/lib/motion';
import { useData } from '@/state/store';
import { useDeviceToday } from '@/state/ui';

/** What the picture shows: the whole room, the figure at the mirror, or its face. */
export type View = 'room' | 'me' | 'face';

const AIR = { top: 0.15, bottom: 0.05 };

/** The chosen room, lit like a doll's house in the dark. Every choice is seen in it at once. */
export function Stage({ view, title }: { view: View; title: string }) {
  const { roomStyle: style, me, theme, tint } = useData((d) => d.settings);
  const state = { ...useRoomState(useDeviceToday()), hour: 'day' as const };
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<Room3D>(null);
  const [live, setLive] = useState(false);
  const [colours, setColours] = useState(tones);
  const now = useRef({ style, me, state, view });
  now.current = { style, me, state, view };
  const show = (v: View) => room.current?.go(v === 'room' ? null : 'mirror', v === 'face');

  useEffect(() => { const f = requestAnimationFrame(() => setColours(tones())); return () => cancelAnimationFrame(f); }, [theme, tint]);
  useEffect(() => {
    let gone = false;
    void Promise.all([import('@/features/room/scene'), whenFree(true)]).then(([{ createRoom }]) => {
      if (gone || !canvas.current) return;
      const lost = () => { room.current?.dispose(); room.current = null; setLive(false); };
      room.current = createRoom(canvas.current, now.current.style, now.current.me, [], calm(), now.current.state, { onTap: () => undefined, onMarks: () => undefined, onSpeed: () => undefined, onLost: lost }, AIR);
      if (now.current.view !== 'room') show(now.current.view);
      else room.current.greet();
      setLive(true);
    }).catch(() => undefined /* the still picture stays */);
    return () => { gone = true; room.current?.dispose(); room.current = null; };
  }, []);
  useEffect(() => room.current?.setStyle(style), [style]);
  useEffect(() => room.current?.setMe(me), [me]);
  useEffect(() => show(view), [view]);

  return (
    <div style={{ '--ground': colours.ground, '--glow': colours.deep } as CSSProperties} className="relative h-[43dvh] [@media(max-height:639px)]:portrait:h-[38dvh] shrink-0 overflow-hidden bg-[radial-gradient(ellipse_at_50%_58%,color-mix(in_srgb,var(--ground)_52%,var(--glow)),var(--ground)_68%)] text-[#fff6ef] landscape:h-auto landscape:flex-1">
      {!live && <img src={roomOf(style).still} alt="" width="900" height="866" className="absolute inset-x-0 top-[15%] h-[80%] w-full object-contain" />}
      <canvas ref={canvas} aria-hidden="true" data-view={view} className={`absolute inset-0 h-full w-full touch-pan-y ${live ? '' : 'invisible'}`} />
      <div aria-hidden="true" className={`pointer-events-none absolute inset-x-0 top-0 h-[34%] bg-linear-to-b from-(--ground) from-35% to-transparent transition-opacity duration-500 ${view === 'room' ? 'opacity-0' : ''}`} />
      <p aria-hidden="true" className={`pointer-events-none absolute inset-x-5 top-[calc(0.9rem+env(safe-area-inset-top))] truncate pr-16 pb-3 text-[clamp(32px,9vw,58px)] leading-[1.15] [text-shadow:0_0_18px_var(--ground)] landscape:top-[4.5vh] landscape:px-16 landscape:text-center landscape:text-[clamp(30px,4.6vw,76px)] ${/^[\u0020-\u024f’]*$/.test(title) ? 'font-script' : 'font-display'}`}>{title}</p>
    </div>
  );
}
