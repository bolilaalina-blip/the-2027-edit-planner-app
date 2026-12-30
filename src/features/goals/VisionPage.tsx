import { VisionPhotos } from './VisionPhotos';
import { Card, Lines } from '@/components/ui';
import { type Vision } from '@/lib/model';
import { update, useData } from '@/state/store';

export function VisionPage() {
  const v = useData((d) => d.vision);
  const write = (fn: (x: Vision) => void) => update((d) => fn(d.vision));
  return (
    <div className="grid items-start gap-5 md:grid-cols-2 lg:gap-6">
      <section aria-labelledby="words" className="rounded-card bg-accent p-5 text-on-accent shadow-card md:col-span-2 md:p-8">
        <h2 id="words" className="text-[15px]">My three words for 2027</h2>
        <div className="mt-2 grid gap-x-8 gap-y-1 md:grid-cols-3">
          {['Softer', 'Braver', 'Lighter'].map((hint, i) => (
            <input key={hint} value={v.words[i] ?? ''} aria-label={`Word ${i + 1}`} placeholder={hint} maxLength={18} onChange={(e) => write((x) => { x.words = [0, 1, 2].map((n) => (n === i ? e.target.value : x.words[n] ?? '')); })} className="min-h-14 w-full min-w-0 border-b border-dashed border-on-accent/50 bg-transparent font-display text-[34px] leading-tight outline-on-accent placeholder:text-on-accent/60 md:text-[40px]" />
          ))}
        </div>
      </section>
      <Card title="My pictures" className="md:col-span-2"><VisionPhotos /></Card>
      <Card title="My intention"><Lines hideLabel label="My intention for the year" rows={4} value={v.intention} placeholder="This year I am making room for" onChange={(e) => write((x) => { x.intention = e.target.value; })} /></Card>
      <Card title="My manifesto">
        <p className="mb-1 text-[15px] text-muted">A line you wrote yourself, for the wall of this year.</p>
        <textarea aria-label="My manifesto" value={v.manifesto} rows={3} maxLength={280} placeholder="I do fewer things and I am there for all of them." onChange={(e) => write((x) => { x.manifesto = e.target.value; })} className="block min-h-28 w-full resize-none rounded-control bg-transparent font-display text-[25px] leading-snug [field-sizing:content] placeholder:text-muted" />
      </Card>
    </div>
  );
}
