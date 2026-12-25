import { useState } from 'react';
import { Progress } from '@/components/garden/Progress';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Button, Card, Field, IconButton, Lines, QuickAdd, Segmented } from '@/components/ui';
import { FIRST_DAY, LAST_DAY, clampToYear, deviceToday, isRealDate } from '@/lib/dates';
import { HABIT_COLORS, newId, type Book } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';
import { Rated, Rating } from './Rating';
import { Shelf } from './Shelf';

const change = (id: string, fn: (b: Book) => void) => update((d) => { const b = d.library.books.find((x) => x.id === id); if (b) fn(b); });

export function Books() {
  const books = useData((d) => d.library.books);
  const goal = useData((d) => d.library.bookGoal);
  const [sheet, setSheet] = useState<{ book: Book; status?: Book['status'] } | null>(null);
  const of = (s: Book['status']) => books.filter((b) => b.status === s);
  const done = of('finished').sort((a, b) => (a.finishedOn ?? '').localeCompare(b.finishedOn ?? ''));
  const reading = of('reading');
  const want = of('want');
  const setGoal = (n: number | null) => update((d) => { d.library.bookGoal = n; });
  const add = (title: string) => update((d) => { d.library.books.push({ id: newId(), title, author: '', status: 'want', percent: 0, review: '', color: HABIT_COLORS[d.library.books.length % HABIT_COLORS.length]!, createdAt: Date.now() }); });
  return (
    <div className="grid gap-5 lg:gap-6">
      <section aria-labelledby="shelf">
        <h2 id="shelf" className="mb-2 font-display text-[24px]">{done.length ? `${done.length} ${done.length === 1 ? 'book' : 'books'} on the shelf` : 'Your shelf'}</h2>
        {done.length ? <Shelf books={done} onOpen={(book) => setSheet({ book })} /> : <div className="rounded-card bg-paper p-4 shadow-card"><p className="text-muted">Finished books stand here, spine by spine.</p></div>}
      </section>
      <div className="grid items-start gap-5 md:grid-cols-2 lg:gap-6">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 lg:gap-6">
          <Card title="Reading now">
            {reading.length ? (
              <ul className="divide-y divide-dashed divide-line">
                {reading.map((b) => (
                  <li key={b.id} className="py-2.5">
                    <div className="flex items-start justify-between gap-2"><button type="button" onClick={() => setSheet({ book: b })} className="min-h-11 min-w-0 flex-1 rounded-control text-left"><span className="block font-medium break-words">{b.title}</span>{b.author && <span className="block text-sm text-muted">{b.author}</span>}</button><span className="font-display text-xl">{b.percent}%</span></div>
                    <input type="range" min={0} max={100} step={1} value={b.percent} aria-label={`Progress in ${b.title}`} aria-valuetext={`${b.percent} percent`} onChange={(e) => change(b.id, (x) => { x.percent = Number(e.target.value); })} className="h-11 w-full accent-(--accent)" />
                    <Button variant={b.percent === 100 ? 'primary' : 'outline'} className="px-4 text-[15px]" onClick={() => setSheet({ book: b, status: 'finished' })}>Finished it<span className="sr-only">: {b.title}</span></Button>
                  </li>
                ))}
              </ul>
            ) : <p className="text-muted">Nothing open right now. Pick one from your list.</p>}
          </Card>
          <Card title="Reading goal">
            {goal ? <><p className="mb-2"><span className="font-semibold">{done.length}</span> <span className="text-muted">of {goal} books</span></p><Progress label="Reading goal" value={done.length} max={goal} /></> : <p className="text-muted">A number for the year, if you like numbers.</p>}
            <div className="mt-3 flex items-center gap-2">
              {goal ? <><IconButton label="One book fewer" icon="minus" disabled={goal <= 1} onClick={() => setGoal(goal - 1)} /><span className="font-display text-xl" aria-live="polite">{goal}</span><IconButton label="One book more" icon="plus" disabled={goal >= 365} onClick={() => setGoal(goal + 1)} /><Button variant="quiet" className="ml-auto px-3 text-[15px]" onClick={() => setGoal(null)}>No goal</Button></> : <Button variant="outline" onClick={() => setGoal(12)}>Start with 12</Button>}
            </div>
          </Card>
        </div>
        <Card title="Want to read" aside={want.length > 0 && <span className="text-sm text-muted">{want.length}</span>}>
          <ul className="divide-y divide-dashed divide-line">
            {want.map((b) => <li key={b.id} className="flex min-h-13 items-center gap-2"><button type="button" onClick={() => setSheet({ book: b })} className="min-h-11 min-w-0 flex-1 rounded-control py-1.5 text-left"><span className="block break-words">{b.title}</span>{b.author && <span className="block text-sm text-muted">{b.author}</span>}</button><Button variant="quiet" className="-mr-2 px-3 text-[15px]" onClick={() => change(b.id, (x) => { x.status = 'reading'; })}>Start<span className="sr-only"> {b.title}</span></Button></li>)}
          </ul>
          <QuickAdd label="Add a book" hint="A title someone told you about" onAdd={add} />
        </Card>
      </div>
      {done.some((b) => b.review.trim() || b.rating) && (
        <Card title="What I thought">
          <ul className="grid gap-x-8 md:grid-cols-2">
            {[...done].reverse().filter((b) => b.review.trim() || b.rating).map((b) => <li key={b.id} className="border-b border-dashed border-line py-3"><button type="button" onClick={() => setSheet({ book: b })} className="min-h-11 w-full rounded-control text-left"><span className="flex items-center justify-between gap-3"><span className="min-w-0 font-medium break-words">{b.title}</span>{b.rating && <Rated value={b.rating} />}</span>{b.review.trim() && <span className="mt-0.5 block break-words text-muted">{b.review}</span>}</button></li>)}
          </ul>
        </Card>
      )}
      {sheet && <BookSheet book={sheet.book} status={sheet.status} onClose={() => setSheet(null)} />}
    </div>
  );
}

function BookSheet({ book, status: first, onClose }: { book: Book; status?: Book['status']; onClose: () => void }) {
  const [b, setB] = useState<Book>(() => ({ ...book, status: first ?? book.status }));
  const [on, setOn] = useState(book.finishedOn ?? clampToYear(deviceToday()));
  const put = (patch: Partial<Book>) => setB({ ...b, ...patch });
  const finished = b.status === 'finished';
  const save = () => {
    change(book.id, (x) => {
      Object.assign(x, { title: b.title.trim(), author: b.author.trim(), status: b.status, color: b.color, review: b.review });
      if (b.rating) x.rating = b.rating; else delete x.rating;
      if (finished) { x.finishedOn = on; x.percent = 100; } else { delete x.finishedOn; if (book.status === 'finished') x.percent = 0; }
    });
    if (finished && book.status !== 'finished') toast('On the shelf it goes');
    onClose();
  };
  const remove = () => { update((d) => { d.library.books = d.library.books.filter((x) => x.id !== book.id); }); toast('Book removed', () => update((d) => { d.library.books.push(book); })); onClose(); };
  return (
    <Sheet open onClose={onClose} title={finished && book.status !== 'finished' ? 'Finished!' : 'Book'}>
      <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); save(); }}>
        <Field label="Title" value={b.title} maxLength={120} required onChange={(e) => put({ title: e.target.value })} />
        <Field label="Author" value={b.author} maxLength={80} onChange={(e) => put({ author: e.target.value })} />
        <Segmented label="Status" value={b.status} onChange={(status) => put({ status })} options={[{ id: 'want', label: 'Want' }, { id: 'reading', label: 'Reading' }, { id: 'finished', label: 'Finished' }]} />
        {finished && <><Field label="Finished on" type="date" min={FIRST_DAY} max={LAST_DAY} value={on} required onChange={(e) => setOn(e.target.value)} /><Rating value={b.rating} onChange={(rating) => put({ rating })} /><Lines label="In a line or two" rows={2} value={b.review} onChange={(e) => put({ review: e.target.value })} /></>}
        <div role="group" aria-label="Colour of the spine" className="flex justify-between">{HABIT_COLORS.map((c) => <button key={c} type="button" aria-label={c} aria-pressed={b.color === c} onClick={() => put({ color: c })} className="grid h-11 w-11 place-items-center rounded-full border-2 border-transparent aria-pressed:border-ink"><span className="h-7 w-7 rounded-full" style={{ background: `var(--h-${c})` }} /></button>)}</div>
        <div className="flex justify-between gap-2.5 pt-1"><Button variant="danger" onClick={remove}><Icon name="trash" size={18} />Remove</Button><Button type="submit" disabled={!b.title.trim() || (finished && !isRealDate(on))}>Save</Button></div>
      </form>
    </Sheet>
  );
}
