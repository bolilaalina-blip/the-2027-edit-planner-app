import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Button, Field } from '@/components/ui';
import { BINGO_IDEAS } from '@/data/bingoIdeas';
import { clearSquare, scoreOf, tickSquare, type Seen } from '@/lib/bingo';
import { deviceToday } from '@/lib/dates';
import type { BingoCard } from '@/lib/model';
import { shrink } from '@/lib/photos';
import { update, useData, useStore } from '@/state/store';
import { toast } from '@/state/ui';

const SNAP = 560;
const chip = 'min-h-11 rounded-full border border-control bg-paper px-4 py-1.5 text-left text-[15px] hover:bg-soft';

/** One square: its words, its picture and its tick. What is typed is kept at once. */
export function SquareSheet({ seen: { square, goal, text, done, free }, card, onClose }: { seen: Seen; card: BingoCard; onClose: () => void }) {
  const { id } = square;
  const snap = useData((d) => d.snaps[id]);
  const goals = useData((d) => d.goals);
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [from, setFrom] = useState(0);
  const here = card.squares;
  const ideas = BINGO_IDEAS.filter((x) => !here.some((s) => s.text === x));
  const waiting = goals.filter((g) => !here.some((s) => s.goal === g.id));
  const change = (next: { text: string; goal?: string }) => update((d) => { const s = d.bingo.find((c) => c.id === card.id)!.squares.find((x) => x.id === id)!; s.text = next.text; if (next.goal) s.goal = next.goal; else delete s.goal; });

  const tick = () => {
    const was = scoreOf(card, goals);
    update((d) => tickSquare(d, id, !done, deviceToday()));
    onClose();
    if (done) return;
    const { data } = useStore.getState();
    const now = scoreOf(data.bingo.find((c) => c.id === card.id)!, data.goals);
    const more = now.lines.length - was.lines.length;
    toast(now.full ? 'The whole card. Take a bow.' : more > 1 ? 'Bingo, twice at once.' : more ? 'Bingo. A whole line is yours.' : goal ? 'Done. It is in your Hall of Wins too.' : 'Done. Lovely.');
  };
  const add = async (file?: File) => {
    if (!file) return;
    setBusy(true);
    try { const { src, createdAt } = await shrink(file, SNAP); update((d) => { d.snaps[id] = { src, createdAt }; }); } catch { toast('That picture could not be read. A JPG or PNG works best.'); }
    setBusy(false);
  };
  const clear = () => {
    const { bingo, snaps, nest } = useStore.getState().data;
    update((d) => clearSquare(d, id));
    toast('The square is empty again', () => update((d) => { d.bingo = bingo; d.snaps = { ...snaps, ...d.snaps }; d.nest = nest; }));
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={free ? 'The free square' : text ? 'This square' : 'A new square'}>
      <div className="space-y-4">
        {goal ? (
          <p><span className="block font-display text-[21px] leading-tight break-words">{goal.title}</span><Link to={`/goals/goal/${goal.id}`} className="inline-flex min-h-11 items-center gap-1 font-medium text-accent">Open the goal<Icon name="right" size={18} /></Link></p>
        ) : (
          <Field label={free ? 'A word for the middle (optional)' : 'What would you love to do?'} placeholder={free ? 'Free' : 'See the sea'} value={square.text} maxLength={60} data-first={text && !free ? undefined : ''} enterKeyHint="done" onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) onClose(); }} onChange={(e) => change({ text: e.target.value })} />
        )}
        {!text && (
          <>
            {waiting.length > 0 && <div role="group" aria-label="From your goals"><p className="mb-1.5 text-[15px] font-medium">From your goals</p><div className="flex flex-wrap gap-2">{waiting.slice(0, 6).map((g) => <button key={g.id} type="button" className={chip} onClick={() => change({ text: g.title, goal: g.id })}>{g.title}</button>)}</div></div>}
            {ideas.length > 0 && <div role="group" aria-label="Ideas"><p className="mb-1.5 text-[15px] font-medium">Ideas</p><div className="flex flex-wrap gap-2">{ideas.slice(from, from + 6).map((x) => <button key={x} type="button" className={chip} onClick={() => change({ text: x })}>{x}</button>)}{ideas.length > 6 && <Button variant="quiet" className="px-3 text-[15px]" onClick={() => setFrom(from + 6 < ideas.length ? from + 6 : 0)}><Icon name="swap" size={18} />More</Button>}</div></div>}
          </>
        )}
        {(text || snap) && (
          <div>
            {snap && <img src={snap.src} alt={`Picture for ${text}`} className="mb-2.5 max-h-[42dvh] w-full rounded-control bg-bg object-contain" />}
            <input ref={input} type="file" accept="image/*" hidden aria-hidden="true" tabIndex={-1} data-snap onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; void add(f); }} />
            <div className="flex flex-wrap gap-2.5">
              <Button variant="outline" disabled={busy} onClick={() => input.current!.click()}><Icon name="camera" size={18} />{busy ? 'One moment' : snap ? 'Change the photo' : 'Add a photo'}</Button>
              {snap && <Button variant="quiet" onClick={() => { update((d) => { delete d.snaps[id]; }); toast('Photo removed', () => update((d) => { d.snaps[id] = snap; })); }}>Remove it</Button>}
            </div>
            {!snap && <p className="mt-1.5 text-sm text-muted">The dream now, or the real moment later. It stays on this device.</p>}
          </div>
        )}
        {!free && text && <div className="flex flex-wrap justify-between gap-2.5 border-t border-dashed border-line pt-4"><Button variant="danger" onClick={clear}>Empty the square</Button><Button onClick={tick}>{done ? 'Not done yet' : <><Icon name="tick" size={18} />Done</>}</Button></div>}
      </div>
    </Sheet>
  );
}
