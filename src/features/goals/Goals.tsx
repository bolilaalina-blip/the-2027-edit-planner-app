import { Navigate, useNavigate, useParams } from 'react-router';
import { PageTitle } from '@/components/PageTitle';
import { Segmented } from '@/components/ui';
import { useData } from '@/state/store';
import { Bingo } from './Bingo';
import { GoalList } from './GoalList';
import { GoalPage } from './GoalPage';
import { Reviews } from './Reviews';
import { VisionPage } from './VisionPage';
import { Wheel } from './Wheel';

const VIEWS = [{ id: 'list', label: 'Goals' }, { id: 'bingo', label: 'Bingo' }, { id: 'vision', label: 'Vision' }, { id: 'wheel', label: 'Wheel' }, { id: 'reviews', label: 'Reviews' }] as const;
type View = (typeof VIEWS)[number]['id'];
const LINES: Record<View, string> = { list: 'Big things, cut into small ones.', bingo: 'Big wishes next to small ones.', vision: 'The year in your own words.', wheel: 'Eight parts of life, seen from above.', reviews: 'Four short stops, and one long look back.' };

export default function Goals() {
  const { view: param, id } = useParams();
  const navigate = useNavigate();
  const goal = useData((d) => d.goals.find((g) => g.id === id));
  if (param === 'goal') return goal ? <GoalPage key={goal.id} goal={goal} /> : <Navigate to="/goals" replace />;
  const view: View = VIEWS.find((v) => v.id === param)?.id ?? 'list';
  return (
    <>
      <PageTitle line={LINES[view]}>Goals</PageTitle>
      <div className="mb-5 max-w-[560px] [&_legend]:sr-only"><Segmented label="View" value={view} onChange={(v) => navigate(v === 'list' ? '/goals' : `/goals/${v}`, { replace: true })} options={[...VIEWS]} /></div>
      {view === 'bingo' ? <Bingo /> : view === 'vision' ? <VisionPage /> : view === 'wheel' ? <Wheel /> : view === 'reviews' ? <Reviews open={id} /> : <GoalList />}
    </>
  );
}
