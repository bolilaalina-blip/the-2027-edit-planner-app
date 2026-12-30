import { Check } from '@/components/Check';
import { Card } from '@/components/ui';
import { Worth } from '@/features/room/Coins';
import { deviceToday, type ISODate } from '@/lib/dates';
import { actForTask } from '@/lib/acts';
import { earn, takeBack } from '@/lib/coins';
import { award } from '@/lib/growth';
import { playOn } from '@/lib/play';
import { newId, type Day } from '@/lib/model';
import { dayIn, update, useData } from '@/state/store';
import { perform } from '@/state/ui';

const HINTS = ['What matters most?', 'And then?', 'One more, if there is room'];
const NONE: Day['top3'] = [];

export function toggleTop(id: string, date: ISODate, done: boolean) {
  let text = '';
  update((d) => {
    const p = dayIn(d, date).top3.find((x) => x.id === id);
    if (!p) return;
    p.done = done;
    text = p.text;
    if (done) earn(d, `task:${id}`, deviceToday()); else takeBack(d, `task:${id}`);
    if (done) award(d, { source: 'top', id, date, text: p.text, createdAt: p.createdAt }, deviceToday());
  });
  if (done) perform(actForTask(text));
}

export function TopThree({ date, title }: { date: ISODate; title: string }) {
  const easy = useData((d) => playOn(d.settings) && d.garden.easy.includes(date));
  const top = useData((d) => d.days[date]?.top3) ?? NONE;
  const write = (i: number, text: string) => update((d) => {
    const list = dayIn(d, date).top3;
    if (list[i]) list[i].text = text;
    else if (text) list.push({ id: newId(), text, done: false, createdAt: Date.now() });
  });
  // An emptied line closes up once the cursor leaves it.
  const tidy = () => top.some((p) => !p.text.trim()) && update((d) => { const day = dayIn(d, date); day.top3 = day.top3.filter((p) => p.text.trim()); });
  return (
    <Card title={title} aside={<Worth of="task" />}>
      {easy && <p className="-mt-1 mb-1 text-[15px] text-muted">One is plenty today. The other lines can stay empty.</p>}
      <ol className="divide-y divide-dashed divide-line">
        {[0, 1, 2].map((i) => {
          const p = top[i];
          return (
            <li key={i} className="flex min-h-13 items-center gap-2">
              <span aria-hidden="true" className="w-6 font-display text-2xl text-accent">{i + 1}</span>
              <input value={p?.text ?? ''} disabled={i > top.length} onChange={(e) => write(i, e.target.value)} onBlur={tidy} aria-label={`Priority ${i + 1}`} placeholder={HINTS[i]} maxLength={120} enterKeyHint="done" onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()} className={`min-h-11 min-w-0 flex-1 rounded-control bg-transparent text-[17px] text-ellipsis placeholder:text-muted disabled:cursor-not-allowed ${p?.done ? 'text-muted line-through' : ''}`} />
              {p?.text.trim() && <Check label={p.text} done={p.done} onToggle={(v) => toggleTop(p.id, date, v)} />}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
