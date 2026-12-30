import { Link, useNavigate } from 'react-router';
import { Progress } from '@/components/garden/Progress';
import { GoalFlower } from './GoalFlower';
import { Icon } from '@/components/Icon';
import { Card, IconButton, QuickAdd } from '@/components/ui';
import { areaName } from '@/data/reviews';
import { MONTHS, clampToYear, deviceToday, parts } from '@/lib/dates';
import { progress } from '@/lib/goals';
import { newId } from '@/lib/model';
import { update, useData } from '@/state/store';
import { toast } from '@/state/ui';

const FROM = { goal: 'goals', jar: 'money', own: 'star' } as const;

export function GoalList() {
  const goals = useData((d) => d.goals);
  const wins = useData((d) => d.vision.wins);
  const navigate = useNavigate();
  const add = (title: string) => { const id = newId(); update((d) => { d.goals.push({ id, title, why: '', milestones: [], createdAt: Date.now() }); }); void navigate(`/goals/goal/${id}`); };
  const remove = (id: string) => { const w = wins.find((x) => x.id === id)!; update((d) => { d.vision.wins = d.vision.wins.filter((x) => x.id !== id); }); toast('Win removed', () => update((d) => { d.vision.wins.push(w); })); };
  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-6">
      <div className="grid gap-4">
        {goals.map((g) => {
          const p = progress(g);
          return (
            <Link key={g.id} to={`/goals/goal/${g.id}`} className="flex items-center gap-4 rounded-card bg-paper p-4 shadow-card hover:bg-soft/40 md:p-5">
              <GoalFlower goal={g} size={76} /><span className="block min-w-0 flex-1">
              <span className="flex items-start justify-between gap-3"><span className="min-w-0"><span className="block font-display text-[21px] leading-tight break-words">{g.title}</span>{g.area && <span className="text-sm text-muted">{areaName(g.area)}</span>}</span><Icon name={g.doneOn ? 'star' : 'right'} size={20} /></span>
              <span className="mt-3 block"><Progress label={g.title} value={Math.round(p.share * 100)} max={100} /></span>
              <span className="mt-2 block text-[15px] text-muted">{g.doneOn ? 'Complete' : p.all ? `${p.done} of ${p.all} ${p.all === 1 ? 'step' : 'steps'}` : 'Ready for its first milestone'}</span></span>
            </Link>
          );
        })}
        <Card title={goals.length ? 'Another goal' : 'Your first goal'}>
          <p className="text-muted">{goals.length >= 5 ? 'Five is already a full year. Add more only if you want to.' : 'Name it the way you would tell a friend. The steps come next.'}</p>
          <QuickAdd label="Add a goal" hint="Run ten kilometres by autumn" onAdd={add} />
        </Card>
      </div>
      <Card title="Hall of Wins">
        {wins.length ? (
          <ul className="divide-y divide-dashed divide-line">
            {[...wins].sort((a, b) => b.date.localeCompare(a.date)).map((w) => <li key={w.id} className="flex min-h-13 items-center gap-3"><span className="text-accent"><Icon name={FROM[w.from]} size={20} /></span><span className="min-w-0 flex-1 py-1.5"><span className="block break-words">{w.title}</span><span className="block text-sm text-muted">{parts(w.date).d} {MONTHS[parts(w.date).m - 1]}</span></span>{w.from === 'own' && <IconButton label={`Remove ${w.title}`} icon="close" className="-mr-2 text-muted" onClick={() => remove(w.id)} />}</li>)}
          </ul>
        ) : <p className="text-muted">Finished goals and full savings jars hang here. So does anything else you are proud of.</p>}
        <QuickAdd label="Add a win" hint="I said no, kindly" onAdd={(title) => update((d) => { d.vision.wins.push({ id: newId(), title, date: clampToYear(deviceToday()), from: 'own' }); })} />
      </Card>
    </div>
  );
}
