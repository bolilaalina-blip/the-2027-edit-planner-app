import { Navigate, useNavigate, useParams } from 'react-router';
import { PageTitle } from '@/components/PageTitle';
import { Segmented } from '@/components/ui';
import { newId } from '@/lib/model';
import { Books } from './Books';
import { NotePage } from './NotePage';
import { Notes } from './Notes';
import { Watchlist } from './Watchlist';

export default function Library() {
  const { view: param, id } = useParams();
  const navigate = useNavigate();
  if (param === 'notes' && id) return id === 'new' ? <Navigate to={`/library/notes/${newId()}`} replace /> : <NotePage id={id} />;
  const view = param === 'watchlist' || param === 'notes' ? param : 'books';
  return (
    <>
      <PageTitle line="Read, watched, written down.">Library</PageTitle>
      <div className="mb-5 max-w-[480px] [&_legend]:sr-only"><Segmented label="View" value={view} onChange={(v) => navigate(v === 'books' ? '/library' : `/library/${v}`, { replace: true })} options={[{ id: 'books', label: 'Books' }, { id: 'watchlist', label: 'Watchlist' }, { id: 'notes', label: 'Notes' }]} /></div>
      {view === 'books' ? <Books /> : view === 'watchlist' ? <Watchlist /> : <Notes />}
    </>
  );
}
