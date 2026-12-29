import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Picture, type PictureName } from '@/components/Picture';
import { Sheet } from '@/components/Sheet';
import { Button } from '@/components/ui';
import type { ISODate } from '@/lib/dates';
import { allJars, dreamsIn } from '@/lib/money';
import { dreamOf } from '@/data/dreams';
import type { DreamId } from '@/lib/model';
import { useData } from '@/state/store';
import { perform, useUi } from '@/state/ui';
import { marksOn } from './marks';
import { RoomPanel } from './RoomPanel';
import { roomOf, RoomStyles } from './RoomStyles';
import { SPOTS, type SpotId } from './spots';
import type { Room3D } from './scene';

/** One wave per visit is enough. */
let greeted = false;

const PLACE: Record<SpotId, PictureName> = { planter: 'habits', board: 'goals', desk: 'notes', shelf: 'library', armchair: 'candle', mirror: 'mirror', jar: 'money' };
const listOf = (dreams: string) => dreams.split(',').filter(Boolean) as DreamId[];
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The room is a second menu. Every thing in it also has a real button, so it works with a keyboard, with a screen reader,
 * and as a plain picture on devices without 3D.
 */
export function RoomCard({ date }: { date: ISODate }) {
  const hidden = useData((d) => d.settings.hidden);
  const style = useData((d) => d.settings.roomStyle);
  const [flat, setFlat] = useState(false); // no 3D on this device, so nobody stands in front of the mirror
  const spots = SPOTS.filter((s) => (s.id !== 'mirror' || !flat) && (!s.section || !hidden.includes(s.section)));
  const ids = spots.map((s) => s.id);
  const key = ids.join();
  const [at, setAt] = useState<SpotId | null>(null);
  const [live, setLive] = useState(false);
  const [marks, setMarks] = useState<Partial<Record<SpotId, [number, number]>>>(() => marksOn(style));
  const [choosing, setChoosing] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const room = useRef<Room3D>(null);
  const back = useRef<HTMLButtonElement>(null);
  const buttons = useRef<Partial<Record<SpotId, HTMLButtonElement | null>>>({});
  const place = useRef(at);
  place.current = at;
  const level = useData((d) => allJars(d.money));
  const me = useData((d) => d.settings.me);
  const act = useUi((s) => s.act);
  const [seen, setSeen] = useState(false);
  const dreams = useData((d) => dreamsIn(d.money).map((j) => j.dream ?? 'gift').join());
  const saved = useRef({ level, dreams, me });
  saved.current = { level, dreams, me };
  const styleNow = useRef(style);
  styleNow.current = style;

  const go = (id: SpotId | null) => {
    setAt(id);
    room.current?.go(id);
  };
  // The pressed button goes away, so the focus moves on to its counterpart at once: Escape works from the first moment.
  const was = useRef<SpotId | null>(null);
  useLayoutEffect(() => {
    if (at === was.current) return;
    (at ? back.current : was.current && buttons.current[was.current])?.focus({ preventScroll: true });
    was.current = at;
  }, [at]);
  const goRef = useRef(go);
  goRef.current = go;

  useEffect(() => {
    let gone = false;
    void import('./scene').then(({ createRoom }) => {
      if (gone || !canvas.current) return;
      const el = canvas.current;
      room.current = createRoom(el, styleNow.current, saved.current.me, ids, calm(), {
        onTap: (id) => goRef.current(id),
        onMarks: setMarks,
        onSpeed: (ms) => { el.dataset.speed = ms.toFixed(1); },
        onLost: () => { room.current?.dispose(); room.current = null; setLive(false); setFlat(true); setAt((x) => (x === 'mirror' ? null : x)); setMarks(marksOn(styleNow.current)); },
      });
      room.current.setLevel(saved.current.level, false);
      room.current.setDreams(listOf(saved.current.dreams));
      if (place.current) room.current.go(place.current);
      setLive(true);
    }).catch(() => { if (!gone) setFlat(true); /* the picture and its buttons stay */ });
    return () => { gone = true; room.current?.dispose(); room.current = null; };
    // The room is built once. Hidden sections reach it below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => room.current?.setOpen(key.split(',') as SpotId[]), [key]);
  useEffect(() => { if (room.current) room.current.setStyle(style); else setMarks(marksOn(style)); }, [style]);

  useEffect(() => room.current?.setLevel(level, true), [level]);
  useEffect(() => room.current?.setMe(me), [me]);
  // The figure moves only while someone can see it. What was ticked elsewhere is played on the way back.
  useEffect(() => { const w = new IntersectionObserver(([e]) => setSeen(e!.isIntersecting), { threshold: 0.4 }); w.observe(canvas.current!); return () => w.disconnect(); }, []);
  useEffect(() => { if (act && live && seen) { room.current?.act(act); canvas.current!.dataset.act = act; perform(null); } }, [act, live, seen]);
  useEffect(() => {
    if (!live || !seen) return;
    let n = 0;
    const hello = greeted ? undefined : setTimeout(() => { greeted = true; room.current?.greet(); }, 700);
    const t = setInterval(() => { if (!document.hidden) room.current?.idle(n++); }, 11_000);
    return () => { clearTimeout(hello); clearInterval(t); };
  }, [live, seen]);
  const onFace = useCallback((close: boolean) => room.current?.go('mirror', close), []);
  useEffect(() => room.current?.setDreams(listOf(dreams)), [dreams]);

  const spot = spots.find((s) => s.id === at);
  return (
    <section aria-label="My room" onKeyDown={(e) => e.key === 'Escape' && at && go(null)} className="no-print mb-5 overflow-hidden rounded-card bg-paper shadow-card lg:mb-6 lg:grid lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="relative h-[min(92vw,400px)] bg-linear-to-b from-soft/70 to-paper lg:h-[470px] [container-type:size]">
        <canvas ref={canvas} aria-hidden="true" className={`absolute inset-0 h-full w-full touch-pan-y ${live ? '' : 'invisible'}`} />
        {/* The marks sit on the still picture first, and on the canvas once it runs */}
        <div className={live ? 'pointer-events-none absolute inset-0' : 'absolute inset-0 m-auto aspect-[900/866] w-[min(100cqw,103.9cqh)]'}>
        {!live && <img src={roomOf(style).still} alt="" width="900" height="866" className="h-full w-full" />}
        {!at && spots.map((s) => marks[s.id] && (
          <button key={s.id} ref={(el) => { buttons.current[s.id] = el; }} type="button" aria-label={`${s.thing}: ${s.name}`} title={s.name} onClick={() => go(s.id)} className="group pointer-events-auto absolute grid h-11 w-11 -translate-1/2 place-items-center rounded-full" style={{ left: `${marks[s.id]![0]}%`, top: `${marks[s.id]![1]}%` }}>
            <span className="block h-3.5 w-3.5 rounded-full border-[3px] border-paper bg-accent shadow-card transition-transform duration-150 group-hover:scale-130" />
          </button>
        ))}
        </div>
        {flat && dreams && <div aria-hidden="true" className="absolute right-2.5 bottom-2.5 flex gap-1 rounded-full bg-paper px-3 py-1.5 shadow-card">{listOf(dreams).slice(-5).map((d, i) => <Picture key={i} name={dreamOf(d).picture} size={30} />)}</div>}
        {at && <Button ref={back} variant="quiet" className="absolute! top-2.5 left-2.5 bg-paper! px-4! shadow-card" onClick={() => go(null)}><Icon name="left" size={18} />Back to the room</Button>}
      </div>
      <div className="p-4 lg:max-h-[470px] lg:overflow-y-auto lg:border-l lg:border-line lg:p-5" aria-live="polite">
        {spot ? <RoomPanel spot={spot} date={date} onFace={onFace} /> : (
          <>
            <h2 className="font-display text-[21px]">My flower room</h2>
            <p className="text-muted">Tap a dot to come closer.{!flat && ' Drag sideways to look around.'}</p>
            <Button variant="outline" className="mt-3" onClick={() => setChoosing(true)}><Picture name="bed" size={24} />Style: {roomOf(style).label}</Button>
            <ul className="mt-3 hidden lg:block">
              {spots.map((s) => <li key={s.id} className="border-t border-line"><button type="button" onClick={() => go(s.id)} className="flex min-h-14 w-full items-center gap-3.5 text-left hover:text-accent"><Picture name={PLACE[s.id]} size={30} /><span className="flex-1">{s.name}</span><span className="text-sm text-muted">{s.thing}</span></button></li>)}
            </ul>
          </>
        )}
      </div>
      <Sheet open={choosing} onClose={() => setChoosing(false)} title="Bedroom style">{choosing && <RoomStyles />}<Button className="mt-4 w-full" onClick={() => setChoosing(false)}>Done</Button></Sheet>
    </section>
  );
}
