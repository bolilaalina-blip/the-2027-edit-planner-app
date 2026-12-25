import { useEffect, useRef, useState } from 'react';
import { MonthBloom, monthFlower } from '@/components/garden/MonthBloom';
import { DECOR } from '@/data/decor';
import { levelName, playOn } from '@/lib/play';
import { Sheet } from '@/components/Sheet';
import { Button, Select } from '@/components/ui';
import { MONTHS } from '@/lib/dates';
import { monthTotals } from '@/lib/stats';
import { saveFile } from '@/lib/storage/backup';
import { update, useData, useStore } from '@/state/store';
import { showPostcard, toast, useUi } from '@/state/ui';
import { drawPostcard } from './postcard';

const plural = (n: number, one: string, many: string) => [n, n === 1 ? one : many] as [number, string];

/** Opens the postcard once when a month reaches full bloom, and again whenever it is asked for. */
export function BloomDay() {
  const key = useUi((s) => s.postcard);
  const bloom = useData((d) => d.settings.bloom);
  const garden = useData((d) => d.garden);
  const waiting = bloom ? Object.keys(garden.stages).sort().find((k) => garden.stages[k] === 5 && !garden.seen.includes(k)) : undefined;

  // It never interrupts writing or another sheet, and lets the last petal open first.
  useEffect(() => {
    if (!waiting || key) return;
    const t = setInterval(() => {
      if (document.querySelector('dialog[open]') || document.activeElement?.matches('input,textarea,select')) return;
      showPostcard(waiting);
    }, 1200);
    return () => clearInterval(t);
  }, [waiting, key]);
  if (!key) return null;
  return <Postcard key={key} month={Number(key.slice(5))} onClose={() => { update((d) => { if (!d.garden.seen.includes(key)) d.garden.seen.push(key); }); showPostcard(null); }} />;
}

function Postcard({ month, onClose }: { month: number; onClose: () => void }) {
  const plant = useRef<HTMLDivElement>(null);
  const [blob, setBlob] = useState<Blob | null>(null);
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);
  const monthId = `2027-${String(month).padStart(2, '0')}`;
  const play = useData((d) => d.play);
  const on = useData((d) => playOn(d.settings));
  const flower = monthFlower(play, monthId);
  const frames = DECOR.filter((x) => x.kind === 'frame' && play.owned.includes(x.id));
  const frame = on && frames.some((x) => x.id === play.wear.frame) ? play.wear.frame! : 'plain';
  const [stats] = useState(() => {
    const { data } = useStore.getState();
    const t = monthTotals(data, monthId);
    return [plural(t.tasks, 'task', 'tasks'), ...(data.settings.hidden.includes('habits') ? [] : [plural(t.habits, 'habit', 'habits')]), ...(data.settings.hidden.includes('wellbeing') ? [] : [plural(t.checkIns, 'check-in', 'check-ins')])];
  });
  useEffect(() => {
    let live = true;
    let made = '';
    const name = useStore.getState().data.settings.name.trim();
    const footer = `Grown ${name ? `by ${name}${on ? `, ${levelName(play.level)}` : ''}` : 'with care'}\nThe 2027 Edit`;
    drawPostcard(plant.current!.querySelector('svg')!, { month, flower: flower.name, line: flower.line, stats, footer, frame }).then(
      (b) => { if (live) { made = URL.createObjectURL(b); setBlob(b); setUrl(made); } },
      () => live && setFailed(true),
    );
    return () => { live = false; if (made) URL.revokeObjectURL(made); };
  }, [month, stats, frame, flower.name, flower.line, on, play.level]);
  const save = async () => {
    if (await saveFile(new File([blob!], `${MONTHS[month - 1]!.toLowerCase()}-${flower.name.toLowerCase().replace(/ /g, '-')}-2027.png`, { type: 'image/png' }))) toast('Postcard ready');
  };
  return (
    <Sheet open onClose={onClose} title="Bloom Day">
      <p className="text-muted">{flower.golden ? `A Golden Bloom for ${MONTHS[month - 1]}. Water, sun and food, almost every day.` : `Your ${MONTHS[month - 1]} ${flower.name.toLowerCase()} is in full bloom.`}</p>
      <div ref={plant} className="sr-only" aria-hidden="true"><MonthBloom month={monthId} stage={5} still label="" /></div>
      <div className="mx-auto mt-3 aspect-9/16 h-[min(54dvh,600px)] max-w-full overflow-hidden rounded-[14px] bg-bg shadow-card">
        {url && <img src={url} alt={`Postcard: ${flower.name}, ${MONTHS[month - 1]} 2027. ${flower.line} ${stats.map((s) => s.join(' ')).join(', ')}.`} className="anim-page h-full w-full" />}
        {failed && <p className="p-5">The picture could not be drawn in this browser. Your flower is safe in the greenhouse.</p>}
      </div>
      {on && frames.length > 0 && <div className="mx-auto mt-3 max-w-[280px]"><Select label="Frame" value={frame} onChange={(e) => update((d) => { if (e.target.value === 'plain') delete d.play.wear.frame; else d.play.wear.frame = e.target.value; })}><option value="plain">Plain</option>{frames.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select></div>}
      <div className="mt-4 flex justify-center gap-2.5"><Button disabled={!blob} onClick={() => void save()}>Save as image</Button><Button variant="quiet" onClick={onClose}>Close</Button></div>
    </Sheet>
  );
}
