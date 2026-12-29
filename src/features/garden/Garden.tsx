import { Link, Navigate, useNavigate, useParams } from 'react-router';
import { Progress } from '@/components/garden/Progress';
import { LevelBadge } from '@/components/garden/Seal';
import { Banner } from '@/components/Banner';
import { Card, Segmented, linkButton } from '@/components/ui';
import { BADGES } from '@/data/badges';
import { challengeById } from '@/data/challenges';
import { PLAY } from '@/gamification.config';
import { FIRST_DAY, addDays, clampToYear, inYear, parts } from '@/lib/dates';
import { challengeCount, dayStreak, levelName, nextGift, openBook, playOn, xpOf } from '@/lib/play';
import { useStore } from '@/state/store';
import { useDeviceToday } from '@/state/ui';
import { Collection } from './Collection';
import { Report, reportMonday } from './Report';
import { Seals } from './Seals';

type View = 'week' | 'seals' | 'collection';
const LINES: Record<View, string> = { week: 'What your small steps have grown.', seals: 'Stamped once, yours for good.', collection: 'Only for looks. Every page of the planner is always open.' };

export default function Garden() {
  const { view: param } = useParams();
  const navigate = useNavigate();
  const on = useStore((s) => playOn(s.data.settings));
  const seals = useStore((s) => BADGES.filter((b) => s.data.play.badges[b.id]).length);
  if (!on) return <Navigate to="/today" replace />;
  const view: View = param === 'seals' || param === 'collection' ? param : 'week';
  return (
    <>
      <Banner over="Garden" line={LINES[view]} stat={{ value: `${seals} of ${BADGES.length}`, label: 'seals' }} art="flower" action={<Link to="/year/greenhouse" className={linkButton}>Greenhouse</Link>}>Look what you have grown</Banner>
      <div className="mb-5 max-w-[480px] [&_legend]:sr-only"><Segmented label="View" value={view} onChange={(v) => navigate(v === 'week' ? '/garden' : `/garden/${v}`, { replace: true })} options={[{ id: 'week', label: 'This week' }, { id: 'seals', label: 'Seals' }, { id: 'collection', label: 'Collection' }]} /></div>
      {view === 'seals' ? <Seals /> : view === 'collection' ? <Collection /> : <Week />}
    </>
  );
}

function Week() {
  const data = useStore((s) => s.data);
  const device = useDeviceToday();
  const today = clampToYear(device);
  const { play } = data;
  const book = openBook(data, today);
  const streak = dayStreak(book);
  const best = Math.max(streak.best, play.bestStreak);
  const xp = xpOf(data);
  const from = PLAY.levels[play.level - 1]!.from;
  const next = PLAY.levels[play.level];
  const week = play.challenges[book.monday];
  const c = week && challengeById(week.id);
  const count = week?.doneOn ? c!.goal : challengeCount(book, book.monday);
  const gift = nextGift(play, parts(today).m);
  const monday = reportMonday(today);
  const before = device < FIRST_DAY;
  return (
    <div className="grid items-start gap-5 md:grid-cols-2 lg:gap-6">
      <Card>
        <div className="flex items-center gap-4">
          <LevelBadge level={play.level} size={104} />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-muted">Gardener level {play.level} of {PLAY.levels.length}</p>
            <h2 className="mb-2 font-display text-[26px] leading-tight">{levelName(play.level)}</h2>
            {next ? <><Progress label={`On the way to ${next.name}`} value={Math.max(0, xp - from)} max={next.from - from} /><p className="mt-1.5 text-sm text-muted">Next: {next.name}</p></> : <p className="text-[15px] text-muted">The whole garden knows you by name.</p>}
          </div>
        </div>
        <p className="mt-3 border-t border-dashed border-line pt-3 text-[15px] text-muted">{before ? 'Your garden opens on 1 January.' : 'Everything you do here adds up over the year. Nothing is ever taken away.'}</p>
      </Card>

      <Card title="Days in a row">
        <p className="font-display text-[34px] leading-tight">{streak.now ? `${streak.now} ${streak.now === 1 ? 'day' : 'days'}` : best ? 'Ready when you are' : 'Starts with one entry'}</p>
        <p className="mt-1 text-muted">{best > 0 && `Best streak: ${best} ${best === 1 ? 'day' : 'days'}. `}{!streak.now && best > 0 && 'It stays yours. A new one starts with a single entry.'}</p>
        <div className="mt-3 flex items-center gap-2.5 border-t border-dashed border-line pt-3">
          <span className="flex gap-1" aria-hidden="true">{Array.from({ length: PLAY.restPerMonth }, (_, i) => <svg key={i} width="26" height="26" viewBox="0 0 24 24"><path d="M19 14A8 8 0 0 1 10 5a8 8 0 1 0 9 9z" fill={i < streak.restLeft ? 'var(--accent)' : 'none'} stroke={i < streak.restLeft ? 'var(--accent)' : 'var(--control)'} strokeWidth="1.600" strokeLinejoin="round" /></svg>)}</span>
          <p className="text-[15px]">{streak.restLeft === 0 ? 'Both rest days used this month.' : `${streak.restLeft === 1 ? 'One rest day' : 'Two rest days'} left this month.`} <span className="text-muted">They step in by themselves when you miss a day.</span></p>
        </div>
      </Card>

      {c && !before && (
        <Card title="Weekly challenge" aside={<span className="text-sm text-muted">{week.doneOn ? 'Done' : `${count} of ${c.goal}`}</span>}>
          <p className="mb-3 text-[17px]">{c.text}</p>
          <Progress label="Weekly challenge" value={count} max={c.goal} />
          <p className="mt-2.5 text-[15px] text-muted">{week.doneOn ? 'Well done. A new one comes on Monday.' : gift ? <>Brings home: <span className="font-semibold text-ink">{gift.name}</span>. If it does not fit your week, let it pass.</> : 'Your collection is complete, so this one is just for the joy of it.'}</p>
        </Card>
      )}
      {!before && inYear(addDays(monday, 6)) && <Report monday={monday} />}
    </div>
  );
}
