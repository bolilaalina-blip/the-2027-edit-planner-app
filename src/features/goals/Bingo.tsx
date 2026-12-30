import { useMemo, useState } from 'react';
import { Icon } from '@/components/Icon';
import { Button, Card, Field, IconButton, Segmented } from '@/components/ui';
import { Sheet } from '@/components/Sheet';
import { CardPaper, LookFields } from '@/components/CardPaper';
import { BINGO_IDEAS } from '@/data/bingoIdeas';
import { Worth } from '@/features/room/Coins';
import { drawBingo } from './bingoPicture';
import { BINGO, fillWith, newCard, removeCard, scoreOf, type Seen } from '@/lib/bingo';
import { PETAL_SHAPE } from '@/lib/cardArt';
import type { BingoCard } from '@/lib/model';
import { saveFile } from '@/lib/storage/backup';
import { update, useData, useStore } from '@/state/store';
import { toast } from '@/state/ui';
import { SquareSheet } from './SquareSheet';

export function Bingo() {
  const cards = useData((d) => d.bingo);
  const [adding, setAdding] = useState(false);
  if (!cards.length) return <Card title="Your year on one card" className="mx-auto max-w-[620px]"><p className="mb-4 text-muted">Write a wish or a goal on every square, big ones next to small ones. Tick them as they come true, add a photo of the moment, and see how many lines you get.</p><NewCard /></Card>;
  return (
    <>
      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-2">{cards.map((c) => <BingoBoard key={c.id} card={c} />)}</div>
      <div className="mt-6"><Button variant="outline" onClick={() => setAdding(true)}><Icon name="plus" size={20} />Another card</Button></div>
      {adding && <Sheet open onClose={() => setAdding(false)} title="Another card"><p className="mb-3 text-muted">For a season, a trip, or with a friend.</p><NewCard another onDone={() => setAdding(false)} /></Sheet>}
    </>
  );
}

function NewCard({ another, onDone }: { another?: boolean; onDone?: () => void }) {
  const [title, setTitle] = useState(another ? '' : 'My 2027 bingo');
  const [size, setSize] = useState<'3' | '4' | '5'>('4');
  const make = (ideas: boolean) => {
    const card = newCard(title.trim() || 'My bingo', Number(size) as BingoCard['size']);
    update((d) => { if (ideas) fillWith(card, d.goals, BINGO_IDEAS.filter((x) => !d.bingo.some((c) => c.squares.some((s) => s.text === x)))); d.bingo.push(card); });
    onDone?.();
  };
  const goals = Number(size) ** 2 - (Number(size) % 2);
  return (
    <div className="space-y-4">
      <Field label="Name of the card" placeholder="Summer bingo" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} />
      <div><Segmented label="How many squares" value={size} onChange={setSize} options={[{ id: '3', label: '3 by 3' }, { id: '4', label: '4 by 4' }, { id: '5', label: '5 by 5' }]} /><p className="mt-1.5 text-sm text-muted">{goals} goals{Number(size) % 2 ? ', and a free square in the middle' : ''}.</p></div>
      <div className="flex flex-wrap gap-2.5"><Button onClick={() => make(false)}>Start with an empty card</Button><Button variant="outline" onClick={() => make(true)}>Fill it with ideas</Button></div>
    </div>
  );
}

const TEXT = { 3: 'text-[14px] sm:text-[17px]', 4: 'text-[12px] sm:text-[15px]', 5: 'text-[10.5px] sm:text-[14px]' };

function BingoBoard({ card }: { card: BingoCard }) {
  const goals = useData((d) => d.goals);
  const snaps = useData((d) => d.snaps);
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const [drawing, setDrawing] = useState(false);
  const score = useMemo(() => scoreOf(card, goals), [card, goals]);
  const { seen, lines, inLine, done, all, full } = score;
  const opened = seen.find((s) => s.square.id === open);
  const fill = () => {
    const before = card.squares;
    update((d) => fillWith(d.bingo.find((c) => c.id === card.id)!, d.goals, BINGO_IDEAS));
    toast('Tap a square to change it', () => update((d) => { const c = d.bingo.find((x) => x.id === card.id); if (c) c.squares = before; }));
  };
  const save = async () => {
    setDrawing(true);
    try {
      const blob = await drawBingo(card, seen.map((s, i) => ({ text: s.text, done: s.done, free: s.free, line: inLine.has(i), src: snaps[s.square.id]?.src })), lines.length, `${done} of ${all}`);
      if (await saveFile(new File([blob], 'my-bingo.png', { type: 'image/png' }))) toast('Picture ready');
    } catch { toast('The picture could not be drawn in this browser'); }
    setDrawing(false);
  };
  const say = full ? 'Every single square. What a year.' : lines.length ? `${lines.length} ${lines.length === 1 ? 'line' : 'lines'} so far` : done ? 'A line across, down or corner to corner is a bingo' : 'Tap a square to begin';
  return (
    <section aria-label={card.title} className="mx-auto w-full max-w-[620px] min-w-0">
      <CardPaper pattern={card.pattern} color={card.color} snug>
        <h2 className="text-center font-hand text-[23px] leading-[1.1] font-bold break-words text-accent uppercase sm:text-[30px]">{card.title}</h2>
        <div className="mt-1.5 mb-2.5 flex items-center justify-center gap-x-4">
          <span role="img" aria-label={`${Math.min(5, lines.length)} of 5 letters`} className="flex">
            {BINGO.map((l, i) => <Letter key={l} on={i < lines.length}>{l}</Letter>)}
          </span>
          <span className="text-[15px]"><b className="font-semibold">{done}</b> of {all}</span>
        </div>
        <ul className="grid gap-1.5 sm:gap-2" style={{ gridTemplateColumns: `repeat(${card.size}, minmax(0, 1fr))` }}>
          {seen.map((s, i) => <li key={s.square.id} className="min-w-0"><Square seen={s} src={snaps[s.square.id]?.src} line={inLine.has(i)} text={TEXT[card.size]} onOpen={() => setOpen(s.square.id)} /></li>)}
        </ul>
        <p aria-live="polite" className="mt-2.5 px-1 text-center text-[15px] text-muted">{say}</p>
      </CardPaper>
      <div className="mt-2 flex flex-wrap items-center gap-x-1">
        <Button variant="quiet" className="px-3" disabled={drawing} onClick={() => void save()}><Icon name="camera" size={18} />{drawing ? 'One moment' : 'Save as a picture'}</Button>
        {score.open > 0 && <Button variant="quiet" className="px-3" onClick={fill}>Fill with ideas</Button>}
        <span className="ml-auto"><Worth of="bingo" /></span>
        <IconButton label={`Edit ${card.title}`} icon="edit" className="text-muted" onClick={() => setEditing(true)} />
      </div>
      {opened && <SquareSheet key={opened.square.id} seen={opened} card={card} onClose={() => setOpen(null)} />}
      {editing && <EditCard card={card} onClose={() => setEditing(false)} />}
    </section>
  );
}

function Square({ seen: { text, done, free }, src, line, text: size, onOpen }: { seen: Seen; src?: string; line: boolean; text: string; onOpen: () => void }) {
  const look = src ? 'bg-[#3a2926]' : done ? 'bg-accent text-on-accent' : text ? 'border border-line bg-[#ffffff] hover:bg-soft' : 'border-[1.5px] border-dashed border-control text-muted hover:bg-soft';
  return (
    <button type="button" onClick={onOpen} aria-label={`${text || 'Empty square'}${done && !free ? ', done' : ''}${src ? ', with a picture' : ''}`} className={`relative grid aspect-square w-full place-items-center overflow-hidden rounded-[10px] p-1 text-center leading-[1.15] ${size} ${look} ${line ? 'outline-[2.5px] outline-offset-1 outline-[#c98a1b]' : ''}`}>
      {src && <><img src={src} alt="" className={`absolute inset-0 h-full w-full object-cover ${done ? '' : 'opacity-75 grayscale-60'}`} /><span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-2/3 bg-linear-to-t from-[rgb(0_0_0/0.8)] to-[rgb(0_0_0/0)]" /></>}
      {done && !src && <svg viewBox="0 0 48 48" aria-hidden="true" className="anim-seal absolute -right-[12%] -bottom-[12%] h-[62%] w-[62%] opacity-20"><path d={PETAL_SHAPE} fill="currentColor" /></svg>}
      {text ? <span aria-hidden="true" className={`relative w-full font-medium hyphens-auto wrap-break-word ${free ? 'font-display text-[1.35em]' : ''} ${src ? 'line-clamp-3 self-end text-[#fff] [text-shadow:0_1px_3px_rgb(0_0_0/0.6)]' : 'line-clamp-4'}`} lang="en">{text}</span> : <Icon name="plus" size={18} />}
      {done && src && <span aria-hidden="true" className="anim-seal absolute top-0.5 right-0.5 grid h-4 w-4 place-items-center rounded-full bg-accent text-on-accent sm:top-1 sm:right-1 sm:h-7 sm:w-7"><Icon name="tick" size={12} /></span>}
    </button>
  );
}

function Letter({ on, children }: { on: boolean; children: string }) {
  return (
    <span aria-hidden="true" className={`relative grid h-10 w-9 place-items-center font-hand text-[19px] leading-none font-bold sm:w-11 sm:text-[22px] ${on ? 'text-on-accent' : 'text-muted'}`}>
      <svg viewBox="0 0 48 48" className={`absolute inset-x-[-2px] h-full w-[calc(100%+4px)] ${on ? 'anim-tick' : ''}`}><path d={PETAL_SHAPE} fill={on ? 'var(--accent)' : 'var(--soft)'} /></svg>
      <span className="relative">{children}</span>
    </span>
  );
}

function EditCard({ card, onClose }: { card: BingoCard; onClose: () => void }) {
  const [title, setTitle] = useState(card.title);
  const set = (look: Partial<Pick<BingoCard, 'pattern' | 'color'>>) => update((d) => { Object.assign(d.bingo.find((c) => c.id === card.id)!, look); });
  const remove = () => {
    const { bingo, snaps } = useStore.getState().data;
    update((d) => removeCard(d, card.id));
    toast('Card removed', () => update((d) => { d.bingo = bingo; d.snaps = { ...snaps, ...d.snaps }; }));
    onClose();
  };
  const save = () => { update((d) => { d.bingo.find((c) => c.id === card.id)!.title = title.trim(); }); onClose(); };
  return (
    <Sheet open onClose={onClose} title="This card">
      <Field label="Name of the card" value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} />
      <div className="mt-4 space-y-4"><LookFields pattern={card.pattern} color={card.color} onPattern={(pattern) => set({ pattern })} onColor={(color) => set({ color })} /></div>
      <div className="mt-4 flex justify-between gap-2.5"><Button variant="danger" onClick={remove}>Remove the card</Button><Button disabled={!title.trim()} onClick={save}>Save</Button></div>
    </Sheet>
  );
}
