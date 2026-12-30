import { useRef, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Picture } from '@/components/Picture';
import { PageTitle, SectionTitle } from '@/components/PageTitle';
import { Worth } from '@/features/room/Coins';
import { Button, IconButton } from '@/components/ui';
import { careOn, chooseRitual, momentOf, momentsInWeek, setMoment, type Moment } from '@/lib/care';
import { actForRitual } from '@/lib/acts';
import type { ISODate } from '@/lib/dates';
import type { Ritual } from '@/lib/model';
import { update, useData, useStore } from '@/state/store';
import { perform, toast, useDeviceToday } from '@/state/ui';
import { RitualSheet } from './RitualSheet';

export default function SelfCare() {
  const today = useDeviceToday();
  const care = useData((d) => d.care);
  const [editing, setEditing] = useState<Ritual | 'new' | null>(null);
  const [glow, setGlow] = useState<{ id: string; n: number } | null>(null);
  const last = useRef<string>(undefined);
  const day = careOn(care, today);
  const week = momentsInWeek(care, today);

  const show = (id: string) => {
    setGlow((g) => ({ id, n: (g?.n ?? 0) + 1 }));
    document.getElementById(`ritual-${id}`)?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };
  const choose = () => {
    const now = useStore.getState().data.care;
    const pick = chooseRitual(now, today, last.current);
    if (!pick) { toast(now.rituals.length ? 'Everything on your tray had its moment today.' : 'Your tray is empty. Add something you love.'); return; }
    // A second try puts the first idea back, unless it was already there or is done by now.
    const [before, wasIdle] = [last.current, momentOf(careOn(now, today), pick.id) === 'idle'];
    if (before && picked.current && momentOf(careOn(now, today), before) === 'chosen') update((d) => setMoment(d, before, today, 'idle'));
    picked.current = wasIdle;
    last.current = pick.id;
    update((d) => setMoment(d, pick.id, today, 'chosen'));
    show(pick.id);
    toast(`How about: ${pick.name}?`, choose, 'Another one');
  };
  const picked = useRef(false);
  const start = () => { last.current = undefined; picked.current = false; choose(); };

  return (
    <>
      <div className="flex items-start justify-between gap-3">
        <PageTitle line="Small things that hold you.">Self care</PageTitle>
        <Button className="shrink-0" onClick={start}>Choose for me</Button>
      </div>
      <section aria-label="My ritual tray">
        <SectionTitle aside={<span className="flex flex-wrap justify-end gap-x-3">{week > 0 && <span>{week} {week === 1 ? 'moment' : 'moments'} this week</span>}<Worth of="care" /></span>}>My ritual tray</SectionTitle>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 lg:gap-5">
          {care.rituals.map((r) => <Card key={r.id} r={r} moment={momentOf(day, r.id)} today={today} glow={glow?.id === r.id ? glow.n : 0} onEdit={() => setEditing(r)} />)}
          <li>
            <button type="button" onClick={() => setEditing('new')} className="grid h-full min-h-44 w-full content-center justify-items-center gap-2 rounded-card border-2 border-dashed border-control px-3 text-center text-muted hover:bg-paper"><Icon name="plus" />Add your own</button>
          </li>
        </ul>
      </section>
      {editing && <RitualSheet ritual={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  );
}

const WORDS: Record<Moment, string> = { idle: 'Make time', chosen: 'Done', done: 'Done today' };
const NEXT: Record<Moment, Moment> = { idle: 'chosen', chosen: 'done', done: 'idle' };

function Card({ r, moment, today, glow, onEdit }: { r: Ritual; moment: Moment; today: ISODate; glow: number; onEdit: () => void }) {
  const go = () => {
    update((d) => setMoment(d, r.id, today, NEXT[moment]));
    if (moment === 'chosen') perform(actForRitual(r));
    if (moment === 'chosen') toast(`${r.name}: enjoyed`, () => update((d) => setMoment(d, r.id, today, 'chosen')));
  };
  return (
    <li id={`ritual-${r.id}`} className={`relative flex flex-col rounded-card bg-paper p-3 pt-4 text-center shadow-card ${moment === 'chosen' ? 'outline-2 outline-accent' : ''}`}>
      {glow > 0 && <span key={glow} aria-hidden="true" className="anim-glow pointer-events-none absolute inset-0 rounded-card" />}
      <IconButton label={`Edit ${r.name}`} icon="edit" onClick={onEdit} className="absolute! top-0.5 right-0.5 text-muted" />
      <span className={`relative mx-auto grid h-18 w-18 place-items-center rounded-full bg-soft`}><Picture name={r.icon} size={48} />{moment === 'done' && <span className="absolute -right-1 -bottom-1 grid h-7 w-7 place-items-center rounded-full border-2 border-paper bg-accent text-on-accent"><Icon name="tick" size={15} /></span>}</span>
      <h3 className="mt-2.5 font-display text-[19px] leading-tight break-words">{r.name}</h3>
      {r.note && <p className="mt-0.5 text-sm leading-snug break-words text-muted">{r.note}</p>}
      <div className="mt-auto pt-3">
        <Button variant={moment === 'chosen' ? 'primary' : moment === 'done' ? 'quiet' : 'outline'} aria-pressed={moment === 'done' ? true : undefined} aria-label={`${WORDS[moment]}: ${r.name}`} onClick={go} className="w-full px-2 text-[15px]">
          {moment === 'done' && <Icon name="habits" size={18} />}{WORDS[moment]}
        </Button>
      </div>
    </li>
  );
}
