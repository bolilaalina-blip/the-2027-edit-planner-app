import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { Banner, goToField } from '@/components/Banner';
import { Icon } from '@/components/Icon';
import { Button, Segmented, linkButton } from '@/components/ui';
import { newId } from '@/lib/model';
import { useData } from '@/state/store';
import { Books } from './Books';
import { NotePage } from './NotePage';
import { Notes } from './Notes';
import { Watchlist } from './Watchlist';

export default function Library() {
  const { view: param, id } = useParams();
  const navigate = useNavigate();
  const { books, watch, notes } = useData((d) => d.library);
  if (param === 'notes' && id) return id === 'new' ? <Navigate to={`/library/notes/${newId()}`} replace /> : <NotePage id={id} />;
  const view = param === 'watchlist' || param === 'notes' ? param : 'books';
  const read = books.filter((b) => b.status === 'finished').length;
  const seen = watch.filter((w) => w.status === 'watched').length;
  const plus = <Icon name="plus" size={18} />;
  const top = {
    books: { title: 'A shelf of your own', line: 'What you read, and what waits for a rainy day.', stat: { value: read, label: read === 1 ? 'book finished' : 'books finished' }, action: <Button onClick={() => goToField('input[aria-label="Add a book"]')}>{plus}Add a book</Button> },
    watchlist: { title: 'For the slow evenings', line: 'Films and series, so nobody has to scroll.', stat: { value: seen, label: 'watched' }, action: <Button onClick={() => goToField('input[aria-label="Add a film or series"]')}>{plus}Add a title</Button> },
    notes: { title: 'Kept for later', line: 'Recipes, gift ideas, that one good sentence.', stat: { value: notes.length, label: notes.length === 1 ? 'note' : 'notes' }, action: <Link to="/library/notes/new" className={linkButton}>{plus}New note</Link> },
  }[view];
  return (
    <>
      <Banner over="Library" line={top.line} stat={top.stat} action={top.action} art="books">{top.title}</Banner>
      <div className="mb-5 max-w-[480px] [&_legend]:sr-only"><Segmented label="View" value={view} onChange={(v) => navigate(v === 'books' ? '/library' : `/library/${v}`, { replace: true })} options={[{ id: 'books', label: 'Books' }, { id: 'watchlist', label: 'Watchlist' }, { id: 'notes', label: 'Notes' }]} /></div>
      {view === 'books' ? <Books /> : view === 'watchlist' ? <Watchlist /> : <Notes />}
    </>
  );
}
