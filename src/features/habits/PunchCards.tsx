import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Button, Card, Field, IconButton, Segmented } from '@/components/ui';
import { TREATS } from '@/data/bingoIdeas';
import { CardPaper, CardPicture, LookFields } from '@/components/CardPaper';
import { HabitPicture, toggleHabit } from '@/features/today/HabitTiles';
import { FIRST_DAY, clampToYear, formatShort, type ISODate } from '@/lib/dates';
import { HOLE, PICTURE_FOR } from '@/lib/cardArt';
import { CARD_PATTERNS, CARD_PICTURES, newId, type PunchCard } from '@/lib/model';
import { onCard, punched, takeTreat } from '@/lib/punch';
import { update, useData } from '@/state/store';
import { toast, useDeviceToday } from '@/state/ui';

const NONE: string[] = [];
const often = (n: number) => `${n} ${n === 1 ? 'time' : 'times'}`;

export function PunchCards() {
  const cards = useData((d) => d.punch);
  const habits = useData((d) => d.habits);
  const today = clampToYear(useDeviceToday());
  const [editing, setEditing] = useState<PunchCard | 'new' | null>(null);
  const active = habits.filter((h) => !h.archivedOn);
  return (
    <>
      {cards.length ? <ul className="grid items-start gap-6 md:grid-cols-2">{cards.map((c) => <li key={c.id} className="min-w-0"><OneCard card={c} today={today} onEdit={() => setEditing(c)} /></li>)}</ul> : (
        <Card title="A card, like in your favourite café" className="max-w-[620px]">
          <p className="text-muted">Every time you keep a habit, a hole is punched. When the card is full, a treat of your choice is waiting. It never runs out, and a missed day costs nothing.</p>
          {!active.length && <p className="mt-2">Add a habit first, then come back for its card.</p>}
        </Card>
      )}
      <div className="mt-5"><Button variant={cards.length ? 'outline' : 'primary'} disabled={!active.length} onClick={() => setEditing('new')}><Icon name="plus" size={20} />New punch card</Button></div>
      {editing && <PunchSheet card={editing === 'new' ? undefined : editing} today={today} onClose={() => setEditing(null)} />}
    </>
  );
}

function OneCard({ card, today, onEdit }: { card: PunchCard; today: ISODate; onEdit: () => void }) {
  const days = useData((d) => d.days);
  const habits = useData((d) => d.habits);
  const ticks = days[today]?.habits ?? NONE;
  const { holes, over, full } = punched(card, days);
  const left = card.holes - holes;
  const treat = card.treat || 'A treat';
  const list = onCard(card, habits, today);
  const take = () => {
    const before = card.got;
    update((d) => takeTreat(d, card.id, today));
    toast(card.treat ? `${card.treat}. Enjoy it.` : 'Enjoy it. You earned it.', () => update((d) => { const c = d.punch.find((x) => x.id === card.id); if (c) c.got = before; }));
  };
  return (
    <article aria-label={card.name}>
      <CardPaper pattern={card.pattern} color={card.color}>
        <IconButton label={`Edit ${card.name}`} icon="edit" className="absolute top-0 right-0 text-muted" onClick={onEdit} />
        <h2 className="mx-9 text-center font-hand text-[22px] leading-[1.1] font-bold break-words text-accent uppercase sm:text-[26px]">{card.name}</h2>
        <p className="mt-0.5 text-center text-[15px] text-muted">{full ? 'This card is full' : `${left} more to go`}</p>
        <div role="img" aria-label={`${holes} of ${card.holes} punched`} className="mx-auto mt-2.5 grid max-w-[330px] sm:max-w-[360px] grid-cols-5 justify-items-center gap-x-1.5 gap-y-2">
          {Array.from({ length: card.holes }, (_, i) => <Place key={i} on={i < holes} card={card} />)}
        </div>
        <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center"><span className="font-hand text-[15px] font-bold uppercase">Reward:</span><span className="max-w-full min-w-24 rounded-[5px_8px_6px_9px] bg-soft px-3 py-0.5 font-medium break-words">{treat}</span></p>
        {full && <Button className="mt-3 w-full" onClick={take}>Take the treat, start a new card</Button>}
      </CardPaper>
      {list.length > 0 ? (
        <div role="group" aria-label="Punch for today" className="mt-2.5 flex flex-wrap gap-2">
          {list.map(({ habit: h, due }) => {
            const on = ticks.includes(h.id);
            return <button key={h.id} type="button" role="checkbox" aria-checked={on} disabled={!due && !on} onClick={() => toggleHabit(h.id, today, !on)} className="flex min-h-12 max-w-full items-center gap-2 rounded-full border border-control bg-paper py-1 pr-4 pl-1.5 text-left aria-checked:border-transparent aria-checked:bg-soft disabled:border-line disabled:text-muted"><HabitPicture habit={h} size={36} /><span className="min-w-0 leading-tight break-words">{h.name}<span className="block text-[13px]">{on ? 'Punched today' : due ? (today === FIRST_DAY ? 'Punch for 1 January' : 'Punch for today') : 'Not on today'}</span></span></button>;
          })}
        </div>
      ) : <p className="mt-2.5 text-[15px] text-muted">The habit of this card is resting. Edit the card to choose another one.</p>}
      {over > 0 && <p className="mt-2 text-[15px] text-muted">{over} more already {over === 1 ? 'waits' : 'wait'} for the next card.</p>}
      {card.got.length > 0 && <p className="mt-2 text-[15px] text-muted">{card.got.length === 1 ? 'One full card' : `${card.got.length} full cards`} so far. The latest treat: {card.got.at(-1)!.treat || 'a treat'}, {formatShort(card.got.at(-1)!.on)}.</p>}
    </article>
  );
}

/** A picture on the card. A heart-shaped hole shows the page behind it. */
function Place({ on, card }: { on: boolean; card: PunchCard }) {
  return (
    <span className="relative aspect-square w-full max-w-15">
      <CardPicture name={card.picture} color={card.color} />
      {on && <svg viewBox="0 0 48 48" aria-hidden="true" className="anim-tick absolute inset-0 h-full w-full"><g transform="translate(7.4 7.4) scale(0.69)"><path d={HOLE} fill="#3a2926" stroke="#fffaf4" strokeWidth="4.5" paintOrder="stroke" /><path d={HOLE} fill="var(--page)" transform="translate(1.3 2.6) scale(0.955)" /></g></svg>}
    </span>
  );
}

function PunchSheet({ card, today, onClose }: { card?: PunchCard; today: ISODate; onClose: () => void }) {
  const all = useData((d) => d.habits);
  const cards = useData((d) => d.punch);
  const habits = all.filter((h) => !h.archivedOn);
  const free = habits.find((h) => !cards.some((c) => c.habits.includes(h.id))) ?? habits[0];
  const [chosen, setChosen] = useState<string[]>(card ? card.habits : free ? [free.id] : []);
  const [name, setName] = useState(card?.name ?? '');
  const [holes, setHoles] = useState(String(card?.holes ?? 10) as '5' | '10' | '15' | '20');
  const [treat, setTreat] = useState(card?.treat ?? '');
  const [picture, setPicture] = useState<PunchCard['picture'] | null>(card?.picture ?? null);
  const [pattern, setPattern] = useState<PunchCard['pattern']>(card?.pattern ?? CARD_PATTERNS[cards.length % CARD_PATTERNS.length]!);
  const [color, setColor] = useState<PunchCard['color'] | null>(card?.color ?? null);
  const first = habits.find((h) => chosen.includes(h.id));
  const own = first ? (chosen.length > 1 ? 'My habits' : first.name) : 'My card';
  const tone = color ?? first?.color ?? 'rose';
  const drawn = picture ?? (first ? PICTURE_FOR[first.icon] : 'flower');
  const save = () => {
    const next = { name: name.trim() || own, habits: chosen, holes: Number(holes) as PunchCard['holes'], treat: treat.trim(), picture: drawn, pattern, color: tone };
    update((d) => {
      const c = d.punch.find((x) => x.id === card?.id);
      if (c) Object.assign(c, next); else d.punch.push({ id: newId(), from: today, got: [], createdAt: Date.now(), ...next });
    });
    onClose();
  };
  const remove = () => {
    const before = cards;
    update((d) => { d.punch = d.punch.filter((c) => c.id !== card!.id); });
    toast('Card removed. Your habits stay.', () => update((d) => { d.punch = before; }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={card ? 'This punch card' : 'New punch card'}>
      <div className="space-y-4">
        <fieldset><legend className="text-[15px] font-medium">Which habits punch it</legend>
          {habits.map((h) => <label key={h.id} className="flex min-h-12 items-center gap-3 border-b border-dashed border-line"><input type="checkbox" className="h-5 w-5 shrink-0 accent-(--accent)" checked={chosen.includes(h.id)} onChange={(e) => setChosen(e.target.checked ? [...chosen, h.id] : chosen.filter((x) => x !== h.id))} /><HabitPicture habit={h} size={34} /><span className="min-w-0 flex-1 py-1 break-words">{h.name}</span></label>)}
        </fieldset>
        <Segmented label="Holes until the treat" value={holes} onChange={setHoles} options={(['5', '10', '15', '20'] as const).map((id) => ({ id, label: id }))} />
        <div>
          <Field label="The treat" placeholder="A new book" value={treat} maxLength={60} onChange={(e) => setTreat(e.target.value)} />
          <div role="group" aria-label="Ideas for a treat" className="mt-2 flex flex-wrap gap-2">{TREATS.filter((t) => t !== treat).map((t) => <button key={t} type="button" onClick={() => setTreat(t)} className="min-h-11 rounded-full border border-control px-3.5 text-[15px] hover:bg-soft">{t}</button>)}</div>
        </div>
        <Field label="Name of the card (optional)" placeholder={own} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        <div role="group" aria-label="Picture"><p className="mb-1 text-[15px] font-medium">Picture</p><div className="grid grid-cols-6 gap-1">
          {CARD_PICTURES.map((x) => <button key={x} type="button" aria-label={x} aria-pressed={drawn === x} onClick={() => setPicture(x)} className="grid h-12 place-items-center rounded-control border-2 border-transparent bg-[#fffaf4] aria-pressed:border-accent"><span className="h-8 w-8"><CardPicture name={x} color={tone} /></span></button>)}
        </div></div>
        <LookFields pattern={pattern} color={tone} onPattern={setPattern} onColor={setColor} />
        {!card && <p className="text-sm text-muted">It counts from {today === FIRST_DAY ? '1 January' : 'today'}. After {often(Number(holes))}, the treat is yours.</p>}
        <div className="flex justify-between gap-2.5 pt-1">{card ? <Button variant="danger" onClick={remove}>Remove the card</Button> : <span />}<Button disabled={!chosen.length} onClick={save}>Save</Button></div>
      </div>
    </Sheet>
  );
}
