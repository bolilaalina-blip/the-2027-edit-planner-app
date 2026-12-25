import { Link } from 'react-router';
import { Check } from '@/components/Check';
import { CareIcon } from '@/components/garden/Care';
import { Progress } from '@/components/garden/Progress';
import { Icon } from '@/components/Icon';
import { Card, IconButton } from '@/components/ui';
import { challengeById } from '@/data/challenges';
import { questById } from '@/data/quests';
import { PLAY } from '@/gamification.config';
import type { ISODate } from '@/lib/dates';
import { challengeCount, dayStreak, openBook, swapQuest, tickQuest } from '@/lib/play';
import { update, useStore } from '@/state/store';

export const daysInRow = (n: number) => `${n} ${n === 1 ? 'day' : 'days'} in a row`;

/** Three small ones for today, with the week's challenge below. */
export function QuestCard({ today }: { today: ISODate }) {
  const data = useStore((s) => s.data);
  const day = data.play.quests[today];
  if (!day) return null;
  const book = openBook(data, today);
  const streak = dayStreak(book).now;
  const easy = data.garden.easy.includes(today);
  const quests = day.ids.map((id) => questById(id)).filter((q) => q !== undefined);
  const open = quests.filter((q) => !day.done.includes(q.id)).length;
  const challenge = data.play.challenges[book.monday];
  const c = challenge && challengeById(challenge.id);
  const count = challenge?.doneOn ? c!.goal : challengeCount(book, book.monday);
  return (
    <Card title={easy ? 'One small quest' : 'Today’s quests'} aside={streak > 1 && <span className="text-sm text-muted">{daysInRow(streak)}</span>}>
      <p className="text-[15px] text-muted">{!open ? 'All done. The flower noticed.' : easy ? 'The last days asked a lot. This is all for today, and only if you like.' : 'Little extras for the flower. Skip any you like.'}</p>
      <ul className="mt-1 divide-y divide-dashed divide-line">
        {quests.map((q) => {
          const done = day.done.includes(q.id);
          return (
            <li key={q.id} className="flex min-h-13 items-center gap-2.5">
              <CareIcon kind={q.care} share={done ? 1 : 0} />
              <span className={`min-w-0 flex-1 py-1.5 ${done ? 'text-muted' : ''}`}>{q.text}{done && <span className="sr-only">, done</span>}</span>
              {!done && day.swaps < PLAY.quests.swaps && <IconButton label={`Swap: ${q.text}`} icon="swap" className="-mr-2 text-accent" onClick={() => update((d) => swapQuest(d, q.id, today))} />}
              {done ? <span className="-mr-2 grid h-11 w-11 shrink-0 place-items-center text-accent" aria-hidden="true"><span className="anim-tick"><Icon name="habits" size={26} /></span></span>
                : q.done ? <span className="-mr-2 grid h-11 w-11 shrink-0 place-items-center" title="Ticks itself"><span className="h-6 w-6 rounded-full border-2 border-dashed border-control" /><span className="sr-only">Ticks itself</span></span>
                : <Check label={q.text} done={false} onToggle={() => update((d) => tickQuest(d, q.id, today))} />}
            </li>
          );
        })}
      </ul>
      {c && !easy && (
        <Link to="/garden" className="mt-2 block rounded-control bg-bg px-3 py-2.5 hover:bg-soft">
          <span className="flex justify-between gap-3 text-sm"><span className="font-semibold text-accent">This week</span><span className="text-muted">{challenge.doneOn ? 'Done' : `${count} of ${c.goal}`}</span></span>
          <span className="mb-2 block">{c.text}</span>
          <Progress label={`Weekly challenge: ${c.text}`} value={count} max={c.goal} />
        </Link>
      )}
    </Card>
  );
}
