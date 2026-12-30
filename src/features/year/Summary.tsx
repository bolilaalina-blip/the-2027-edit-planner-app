import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { MonthBloom, monthFlower } from '@/components/garden/MonthBloom';
import { Icon } from '@/components/Icon';
import { PageTitle } from '@/components/PageTitle';
import { Button, Card, Toggle } from '@/components/ui';
import { drawYear } from '@/features/garden/postcard';
import { FIRST_DAY, LAST_DAY, MONTHS, formatShort } from '@/lib/dates';
import { stageOf } from '@/lib/growth';
import type { AppData } from '@/lib/model';
import { formatMoney } from '@/lib/money';
import { yearTotals, type YearTotals } from '@/lib/stats';
import { saveFile } from '@/lib/storage/backup';
import { useStore } from '@/state/store';
import { toast, useDeviceToday } from '@/state/ui';

const KEYS = MONTHS.map((_, i) => `2027-${String(i + 1).padStart(2, '0')}`);
const some = (n: number, one: string, many: string): [string, string] => [n.toLocaleString('en'), n === 1 ? one : many];

/** The numbers in the order they matter. Those that are zero stay out. */
function numbers(t: YearTotals, d: AppData, money: boolean): [string, string][] {
  const list: [number, [string, string]][] = [
    [t.blooms, some(t.blooms, 'flower in bloom', 'flowers in bloom')],
    [t.tasks, some(t.tasks, 'thing done', 'things done')],
    [t.habitTicks, some(t.habitTicks, 'habit kept', 'habits kept')],
    [t.books.length, some(t.books.length, 'book read', 'books read')],
    [t.goals.length, some(t.goals.length, 'goal reached', 'goals reached')],
    [money ? t.saved : 0, [formatMoney(Math.round(t.saved / 100) * 100, d.settings.currency), 'saved']],
    [t.thanks.length, some(t.thanks.length, 'good thing', 'good things')],
    [t.milestones, some(t.milestones, 'milestone', 'milestones')],
    [t.care, some(t.care, 'moment for me', 'moments for me')],
    [t.checkIns, some(t.checkIns, 'check-in', 'check-ins')],
  ];
  return list.filter(([n]) => n > 0).map(([, x]) => x);
}

/** A few good things from different parts of the year. */
const spread = <T,>(list: T[], n: number) => (list.length <= n ? list : Array.from({ length: n }, (_, i) => list[Math.floor((i * (list.length - 1)) / (n - 1))]!));

export function Summary() {
  const data = useStore((s) => s.data);
  const today = useDeviceToday();
  const [money, setMoney] = useState(false); // savings are private until the reader decides otherwise
  const t = useMemo(() => yearTotals(data), [data]);
  const { settings, play, garden } = data;
  const name = settings.name.trim();
  const over = today > LAST_DAY ? 'A whole year' : today < FIRST_DAY ? 'It has not begun yet' : 'So far';
  const all = numbers(t, data, true);
  const best = t.best && { month: MONTHS[t.best.m - 1]!, n: t.best.n, flower: monthFlower(play, KEYS[t.best.m - 1]!) };
  const empty = !all.length;
  return (
    <>
      <Link to="/year" className="-ml-2 mb-1 inline-flex min-h-11 items-center gap-1 rounded-full px-2 font-semibold text-accent hover:bg-soft hover:text-ink"><Icon name="left" size={18} />Year</Link>
      <PageTitle over={over} line={empty ? 'Every day you use the planner adds something here.' : 'This is what your days have grown.'}>Your year in one picture</PageTitle>
      <div className="grid items-start gap-5 md:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-6">
        <YearPicture data={data} t={t} money={money && t.saved > 0} over={name ? `${name}’s year${today <= LAST_DAY ? ', so far' : ''}` : today <= LAST_DAY ? 'The year so far' : 'The whole year'} still={today <= LAST_DAY}>
          {t.saved > 0 && <Toggle label="Show savings on the picture" checked={money} onChange={setMoney} />}
        </YearPicture>
        <div className="grid grid-cols-1 gap-5 lg:gap-6">
          {!empty && (
            <Card title="In numbers">
              <dl className="grid grid-cols-2 gap-x-3 gap-y-4 pt-1 sm:grid-cols-3">
                {all.map(([n, label]) => <div key={label} className="flex flex-col-reverse justify-end"><dt className="text-[15px] leading-tight text-muted">{label}</dt><dd className="font-display text-[34px] leading-tight text-accent">{n}</dd></div>)}
              </dl>
            </Card>
          )}
          {best && settings.bloom && (
            <Card>
              <div className="flex items-center gap-4">
                <div className="w-20 shrink-0 [&_svg]:h-auto [&_svg]:w-full"><MonthBloom month={KEYS[t.best!.m - 1]!} stage={stageOf(garden, KEYS[t.best!.m - 1]!)} label="" still /></div>
                <div className="min-w-0"><p className="text-[15px] text-muted">Your fullest month</p><p className="font-display text-[26px] leading-tight">{best.month}</p><p className="text-[15px]">{best.n} small steps under one {best.flower.name.toLowerCase()}.</p></div>
              </div>
            </Card>
          )}
          {t.habits.length > 0 && <Card title="Habits that stayed"><ul className="divide-y divide-dashed divide-line">{t.habits.slice(0, 3).map(({ habit, n }) => <li key={habit.id} className="flex min-h-12 items-center gap-3"><span style={{ color: `var(--h-${habit.color})` }}><Icon name={habit.icon} size={22} /></span><span className="min-w-0 flex-1 break-words">{habit.name}</span><span className="shrink-0 text-muted">{n} {n === 1 ? 'day' : 'days'}</span></li>)}</ul></Card>}
          {t.books.length > 0 && <Card title="Books you finished"><ul className="flex flex-wrap gap-x-4 gap-y-1.5">{t.books.map((b) => <li key={b.id} className="flex items-center gap-2"><span aria-hidden="true" className="h-5 w-1.5 rounded-sm" style={{ background: `var(--h-${b.color})` }} /><span className="min-w-0 break-words">{b.title}</span></li>)}</ul></Card>}
          {(t.goals.length > 0 || t.jars.length > 0) && <Card title="You made it"><ul className="divide-y divide-dashed divide-line">{[...t.goals.map((g) => [g.id, g.title]), ...t.jars.map((j) => [j.id, j.name])].map(([id, text]) => <li key={id} className="flex min-h-12 items-center gap-3"><span className="text-accent"><Icon name="star" size={20} /></span><span className="min-w-0 break-words">{text}</span></li>)}</ul></Card>}
          {t.thanks.length > 0 && <Card title="Good things worth keeping"><ul className="divide-y divide-dashed divide-line">{spread([...new Map(t.thanks.map((x) => [x.text.toLowerCase(), x])).values()], 6).map((x, i) => <li key={i} className="flex justify-between gap-4 py-2.5"><span className="min-w-0 break-words">{x.text}</span><span className="shrink-0 text-sm text-muted">{formatShort(x.date).slice(4)}</span></li>)}</ul></Card>}
          {!settings.hidden.includes('goals') && <Link to="/goals/reviews/year" className="flex items-center gap-3 rounded-card bg-soft p-4 hover:brightness-97"><span className="min-w-0 flex-1"><span className="block font-display text-[21px]">In your own words</span><span className="block text-[15px]">Eight gentle questions about the year.</span></span><Icon name="right" size={20} /></Link>}
        </div>
      </div>
    </>
  );
}

function YearPicture({ data, t, money, over, still, children }: { data: AppData; t: YearTotals; money: boolean; over: string; still: boolean; children: ReactNode }) {
  const plants = useRef<HTMLDivElement>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  const { garden, settings, play, vision } = data;
  const stats = numbers(t, data, money).slice(0, 6);
  const words = settings.hidden.includes('goals') ? [] : vision.words.map((w) => w.trim()).filter(Boolean);
  const line = words.length ? words.join(', ') : still ? 'Still growing, one day at a time' : 'Grown one day at a time';
  const facts = JSON.stringify([stats, line, over, settings.theme, settings.tint, garden.stages, play.wear, play.golden]);
  useEffect(() => {
    let live = true;
    let made = '';
    drawYear([...plants.current!.querySelectorAll('svg')], { over, line, stats, footer: '2027 Planner' }).then(
      (b) => { if (live) { made = URL.createObjectURL(b); setBlob(b); setUrl(made); setFailed(false); } },
      () => live && setFailed(true),
    );
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
    // Drawn again only when something on it has changed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facts]);
  const save = async () => { if (await saveFile(new File([blob!], 'my-2027.png', { type: 'image/png' }))) toast('Picture ready'); };
  return (
    <section aria-label="The picture" className="md:sticky md:top-6">
      <div ref={plants} aria-hidden="true" className="sr-only">{KEYS.map((k) => <MonthBloom key={k} month={k} stage={settings.bloom ? stageOf(garden, k) : 0} still label="" />)}</div>
      <div className="mx-auto aspect-9/16 w-full max-w-[340px] overflow-hidden rounded-[18px] bg-paper shadow-card">
        {url && <img src={url} alt={`${over}. 2027. ${stats.map((s) => s.join(' ')).join(', ')}. ${line}.`} className="h-full w-full" />}
        {failed && <p className="p-5">The picture could not be drawn in this browser. Everything it shows is on this page.</p>}
      </div>
      <div className="mx-auto mt-3 grid max-w-[340px] gap-1"><Button disabled={!blob} onClick={() => void save()}>Save the picture</Button>{children}</div>
    </section>
  );
}
