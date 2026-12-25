import { useEffect } from 'react';
import { Link } from 'react-router';
import { MonthBloom } from '@/components/garden/MonthBloom';
import { LevelBadge, Seal } from '@/components/garden/Seal';
import { IconButton } from '@/components/ui';
import { badgeById } from '@/data/badges';
import { decorById } from '@/data/decor';
import { MONTHS } from '@/lib/dates';
import { levelName } from '@/lib/play';
import { nextMoment, useUi, type Moment } from '@/state/ui';

const gift = (id: string | undefined) => (id && decorById(id) ? `${decorById(id)!.name} is yours.` : '');
function tell(m: Moment) {
  switch (m.kind) {
    case 'badge': { const b = badgeById(m.id)!; return { art: <Seal badge={b} size={72} animate />, over: 'A new seal', title: b.name, line: b.hint, to: '/garden/seals' }; }
    case 'badges': return { art: <Seal badge={badgeById(m.ids[0]!)!} size={72} animate />, over: 'New seals', title: `${m.ids.length} at once`, line: m.ids.map((id) => badgeById(id)!.name).slice(0, 3).join(', '), to: '/garden/seals' };
    case 'level': return { art: <LevelBadge level={m.level} size={76} animate />, over: `Level ${m.level}`, title: levelName(m.level), line: 'Something new to unpack.', to: '/garden/collection' };
    case 'challenge': return { art: <Seal badge={{ shape: 'ribbon', color: 'teal', mark: 'goals' }} size={72} animate />, over: 'This week’s challenge', title: 'You did it', line: gift(m.gift), to: '/garden/collection' };
    case 'golden': return { art: <div className="w-14 [&_svg]:h-auto [&_svg]:w-full"><MonthBloom month={m.month} stage={5} still label="" /></div>, over: MONTHS[Number(m.month.slice(5)) - 1]!, title: 'A Golden Bloom', line: 'Water, sun and food, almost every day.', to: '/year' };
  }
}

/** Good news comes one card at a time and leaves by itself. */
export function Moments() {
  const m = useUi((s) => s.moments[0]);
  const waiting = useUi((s) => s.postcard !== null);
  useEffect(() => {
    if (!m || waiting) return;
    const t = setTimeout(nextMoment, 6000);
    return () => clearTimeout(t);
  }, [m, waiting]);
  const t = m && !waiting ? tell(m) : null;
  return (
    <div role="status" className="no-print pointer-events-none fixed inset-x-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-40 grid justify-items-center">
      {t && (
        <div key={`${m!.kind}${t.title}`} className="anim-drop pointer-events-auto flex w-full max-w-[420px] items-center gap-3 rounded-card border border-line bg-paper py-2.5 pr-1.5 pl-3.5 shadow-float">
          {t.art}
          <Link to={t.to} onClick={nextMoment} className="min-w-0 flex-1 rounded-control">
            <span className="block text-sm text-muted">{t.over}</span>
            <span className="block font-display text-[21px] leading-tight">{t.title}</span>
            {t.line && <span className="block text-[15px] leading-snug">{t.line}</span>}
          </Link>
          <IconButton label="Close" icon="close" onClick={nextMoment} />
        </div>
      )}
    </div>
  );
}
