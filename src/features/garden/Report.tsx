import { CARE, CareIcon } from '@/components/garden/Care';
import { Card } from '@/components/ui';
import { addDays, formatShort, inYear, isoWeek, weekDates, weekday, type ISODate } from '@/lib/dates';
import { careGoal, type Care } from '@/lib/growth';
import { levelName, openBook, xpOf, levelFor } from '@/lib/play';
import { PLAY } from '@/gamification.config';
import { useStore } from '@/state/store';

const TIPS: Record<keyof Care, string[]> = {
  water: ['Water was a little low. Pick one small task for Monday morning and leave the rest open.', 'Few tasks this week, and that is allowed. One line in your Top 3 is a good way back in.', 'Try writing tomorrow’s first task tonight. It makes the morning lighter.'],
  sun: ['Your sun was low this week. Try one tiny habit on Monday.', 'Habits had a quiet week. Choose the easiest one and let the others rest.', 'Attach one habit to something you already do, like the first coffee.'],
  nutrients: ['You looked after a lot, and yourself a little less. One check-in on Monday is enough.', 'Food for the flower was low. One good thing before bed would help you both.', 'Give yourself two minutes on Monday: how are you, really?'],
};
const EVEN = ['Water, sun and food, all in good measure. Keep the same easy pace.', 'A well-fed week. Leave some of the next one empty on purpose.', 'Everything got its share. The flower stands straight.'];

/** The week that Sunday closes. On other days, the one before. */
export const reportMonday = (today: ISODate) => addDays(weekDates(today, 'mon')[0]!, weekday(today) === 6 ? 0 : -7);

export function Report({ monday, level = false }: { monday: ISODate; level?: boolean }) {
  const data = useStore((s) => s.data);
  const dates = weekDates(monday, 'mon').filter(inYear);
  const b = openBook(data, dates.at(-1)!);
  const met = (k: keyof Care) => dates.filter((x) => b.care(x)[k] >= careGoal(data.garden, x, k)).length;
  const rows = b.used.map((k) => ({ k, days: met(k) }));
  const low = [...rows].sort((x, y) => x.days - y.days)[0]!;
  const quiet = !dates.some((x) => b.active.includes(x));
  const n = isoWeek(monday).week;
  const tip = quiet ? 'A quiet week. The soil was resting too, and it is ready when you are.' : low.days >= dates.length - 2 ? EVEN[n % 3]! : TIPS[low.k][n % 3]!;
  const xp = xpOf(data);
  const next = PLAY.levels[levelFor(xp)];
  return (
    <Card title="Garden Report" aside={<span className="text-sm text-muted">{formatShort(dates[0]!).slice(4)} to {formatShort(dates.at(-1)!).slice(4)}</span>}>
      <ul className="grid gap-2" style={{ gridTemplateColumns: `repeat(${rows.length}, minmax(0, 1fr))` }}>
        {rows.map(({ k, days }) => (
          <li key={k} className="grid justify-items-center rounded-control bg-bg px-1 py-3 text-center">
            <CareIcon kind={k} share={days / dates.length} size={38} />
            <span className="mt-1 text-[15px] font-medium">{CARE[k].label}</span>
            <span className="text-sm text-muted">{days} of {dates.length} days</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 max-w-[56ch]">{tip}</p>
      {level && <p className="mt-2 text-sm text-muted">{next ? `${levelName(levelFor(xp))}, on the way to ${next.name}.` : 'Bloom Keeper. The whole garden is yours.'}</p>}
    </Card>
  );
}

export function SundayReport({ today }: { today: ISODate }) {
  return inYear(today) && weekday(today) === 6 ? <Report monday={reportMonday(today)} /> : null;
}
