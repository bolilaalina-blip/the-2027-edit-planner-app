import { Navigate, useNavigate, useParams } from 'react-router';
import { Banner, goToField } from '@/components/Banner';
import { Icon } from '@/components/Icon';
import { Button, Segmented } from '@/components/ui';
import { progress } from '@/lib/goals';
import { useData } from '@/state/store';
import { GoalList } from './GoalList';
import { GoalPage } from './GoalPage';
import { Reviews } from './Reviews';
import { VisionPage } from './VisionPage';
import { Wheel } from './Wheel';

const VIEWS = [{ id: 'list', label: 'Goals' }, { id: 'vision', label: 'Vision' }, { id: 'wheel', label: 'Wheel' }, { id: 'reviews', label: 'Reviews' }] as const;
type View = (typeof VIEWS)[number]['id'];
const LINES: Record<View, string> = { list: 'Big things, cut into small ones.', vision: 'The year in your own words.', wheel: 'Eight parts of life, seen from above.', reviews: 'Four short stops, and one long look back.' };

export default function Goals() {
  const { view: param, id } = useParams();
  const navigate = useNavigate();
  const goal = useData((d) => d.goals.find((g) => g.id === id));
  const steps = useData((d) => d.goals).map(progress);
  const [done, all] = [steps.reduce((n, p) => n + p.done, 0), steps.reduce((n, p) => n + p.all, 0)];
  if (param === 'goal') return goal ? <GoalPage key={goal.id} goal={goal} /> : <Navigate to="/goals" replace />;
  const view: View = VIEWS.find((v) => v.id === param)?.id ?? 'list';
  const add = () => { if (view !== 'list') void navigate('/goals', { replace: true }); goToField('input[aria-label="Add a goal"]'); };
  return (
    <>
      <Banner over="Goals" line={LINES[view]} stat={{ value: all ? `${done} of ${all}` : 0, label: all ? 'steps' : 'steps so far' }} art="hill" action={<Button onClick={add}><Icon name="plus" size={18} />Add a goal</Button>}>Where you are heading</Banner>
      <div className="mb-5 max-w-[560px] [&_legend]:sr-only"><Segmented label="View" value={view} onChange={(v) => navigate(v === 'list' ? '/goals' : `/goals/${v}`, { replace: true })} options={[...VIEWS]} /></div>
      {view === 'vision' ? <VisionPage /> : view === 'wheel' ? <Wheel /> : view === 'reviews' ? <Reviews open={id} /> : <GoalList />}
    </>
  );
}
