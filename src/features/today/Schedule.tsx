import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { Button, Field } from '@/components/ui';
import { formatTime, type ISODate } from '@/lib/dates';
import { newId, type Day } from '@/lib/model';
import { dayIn, update, useData } from '@/state/store';

type Block = Day['blocks'][number];
const HOUR = 52;
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const NONE: Block[] = [];

/** Short blocks are drawn 44 px tall so a finger can hit them. */
const drawnEnd = (b: Block) => { const m = Math.max(mins(b.end), mins(b.start) + 52); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };

/** Blocks that overlap share the width. */
function lanes(blocks: Block[]) {
  const sorted = [...blocks].sort((a, b) => a.start.localeCompare(b.start) || b.end.localeCompare(a.end));
  const out: { b: Block; lane: number; of: number }[] = [];
  let group: typeof out = [];
  let end = '';
  const close = () => { const of = Math.max(...group.map((g) => g.lane)) + 1; group.forEach((g) => (g.of = of)); };
  for (const b of sorted) {
    if (group.length && b.start >= end) { close(); group = []; end = ''; }
    let lane = 0;
    while (group.some((g) => g.lane === lane && drawnEnd(g.b) > b.start)) lane++;
    const item = { b, lane, of: 1 };
    group.push(item);
    out.push(item);
    if (drawnEnd(b) > end) end = drawnEnd(b);
  }
  if (group.length) close();
  return out;
}

export function Schedule({ date }: { date: ISODate }) {
  const blocks = useData((d) => d.days[date]?.blocks) ?? NONE;
  const format = useData((d) => d.settings.timeFormat);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Block | null>(null);
  const from = Math.min(7, ...blocks.map((b) => Math.floor(mins(b.start) / 60)));
  const to = Math.max(21, ...blocks.map((b) => Math.ceil(mins(b.end) / 60)));
  const hours = Array.from({ length: to - from }, (_, i) => from + i);

  return (
    <section className="rounded-card bg-paper shadow-card">
      <h2>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex min-h-14 w-full items-center justify-between rounded-card px-4 text-left md:px-5">
          <span className="font-display text-[21px]">Hour by hour</span>
          <span className="flex items-center gap-2 text-sm text-muted">{blocks.length ? `${blocks.length} planned` : 'Optional'}<span className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}><Icon name="chevron" size={20} /></span></span>
        </button>
      </h2>
      {open && (
        <div className="px-4 pb-4 md:px-5">
          <div className="relative" style={{ height: hours.length * HOUR }}>
            {hours.map((h, i) => (
              <button key={h} type="button" aria-label={`Add a block at ${formatTime(hhmm(h * 60), format)}`} onClick={() => setEditing({ id: '', start: hhmm(h * 60), end: h === 23 ? '23:59' : hhmm(h * 60 + 60), text: '' })} className="absolute inset-x-0 border-t border-dashed border-line text-left hover:bg-bg" style={{ top: i * HOUR, height: HOUR }}>
                <span className="block w-16 pt-0.5 text-[13px] text-muted">{formatTime(hhmm(h * 60), format)}</span>
              </button>
            ))}
            <div className="pointer-events-none absolute inset-y-0 right-0 left-17">
              {lanes(blocks).map(({ b, lane, of }) => (
                <button key={b.id} type="button" onClick={() => setEditing(b)} className="pointer-events-auto absolute overflow-hidden rounded-[10px] border-l-4 border-accent bg-soft px-2.5 py-1 text-left leading-tight" style={{ top: ((mins(b.start) - from * 60) / 60) * HOUR + 1, height: Math.max(44, ((mins(b.end) - mins(b.start)) / 60) * HOUR - 2), left: `${(lane / of) * 100}%`, width: `calc(${100 / of}% - 3px)` }}>
                  <span className="block truncate text-[15px] font-medium">{b.text}</span>
                  <span className="block truncate text-[13px]">{formatTime(b.start, format)} to {formatTime(b.end, format)}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
      {editing && <BlockSheet block={editing} date={date} onClose={() => setEditing(null)} />}
    </section>
  );
}

function BlockSheet({ block, date, onClose }: { block: Block; date: ISODate; onClose: () => void }) {
  const [text, setText] = useState(block.text);
  const [start, setStart] = useState(block.start);
  const [end, setEnd] = useState(block.end);
  const ok = text.trim() && start && end > start;
  const write = (keep: boolean) => {
    update((d) => {
      const day = dayIn(d, date);
      day.blocks = day.blocks.filter((b) => b.id !== block.id);
      if (keep) day.blocks.push({ id: block.id || newId(), start, end, text: text.trim() });
    });
    onClose();
  };
  return (
    <Sheet open onClose={onClose} title={block.id ? 'Edit block' : 'New block'}>
      <form onSubmit={(e) => { e.preventDefault(); write(true); }} className="space-y-4">
        <Field label="What" value={text} maxLength={80} required placeholder="Deep work, gym, dinner" onChange={(e) => setText(e.target.value)} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="From" type="time" required value={start} onChange={(e) => { const v = e.target.value; if (v && end > start) setEnd(hhmm(Math.min(1439, mins(v) + mins(end) - mins(start)))); setStart(v); }} />
          <Field label="To" type="time" required value={end} onChange={(e) => setEnd(e.target.value)} hint={end <= start ? 'Ends before it starts.' : undefined} />
        </div>
        <div className="flex justify-between gap-2.5 pt-1">
          {block.id ? <Button variant="danger" onClick={() => write(false)}>Delete</Button> : <span />}
          <Button type="submit" disabled={!ok}>Save</Button>
        </div>
      </form>
    </Sheet>
  );
}
