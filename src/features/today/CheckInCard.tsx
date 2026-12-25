import { Card, IconButton, Lines } from '@/components/ui';
import { deviceToday, type ISODate } from '@/lib/dates';
import { award } from '@/lib/growth';
import { emptyDay, type CheckIn } from '@/lib/model';
import { dayIn, update, useData } from '@/state/store';

export const MOODS = ['Low', 'Meh', 'Okay', 'Good', 'Great'];
export const ENERGY = ['Empty', 'Tired', 'Steady', 'Lively', 'Full'];
const MOUTH = ['M13 28q7-7 14 0', 'M13 27q7-3 14 0', 'M13 26h14', 'M13 25q7 4 14 0', 'M12 23q8 10 16 0z'];
type Level = 1 | 2 | 3 | 4 | 5;

export function setCheckIn(date: ISODate, patch: Partial<CheckIn>) {
  update((d) => {
    const c = dayIn(d, date).checkIn;
    for (const [k, v] of Object.entries(patch) as [keyof CheckIn, number | string | undefined][]) {
      if (v === undefined) delete c[k]; else (c as Record<string, number | string>)[k] = v;
    }
    if (c.mood || c.energy) award(d, { source: 'checkin', id: 'day', date }, deviceToday());
  });
}

function Scale({ label, names, value, onPick, draw }: { label: string; names: string[]; value?: number; onPick: (v?: Level) => void; draw: (i: number) => React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="flex justify-between text-[15px]"><span className="font-medium">{label}</span><span className="text-muted">{value ? names[value - 1] : 'Tap one'}</span></p>
      <div className="mt-1 flex justify-between">
        {names.map((n, i) => (
          <button key={n} type="button" aria-label={n} aria-pressed={value === i + 1} onClick={() => onPick(value === i + 1 ? undefined : ((i + 1) as Level))} className="grid h-12 w-12 place-items-center rounded-full bg-bg text-muted transition-colors duration-150 aria-pressed:bg-accent aria-pressed:text-on-accent">
            <svg viewBox="0 0 40 40" width="38" height="38" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{draw(i)}</svg>
          </button>
        ))}
      </div>
    </div>
  );
}

function Stepper({ label, value, step, max, unit, first = step, onChange }: { label: string; value?: number; step: number; first?: number; max: number; unit: string; onChange: (v: number) => void }) {
  const v = value ?? 0;
  return (
    <div role="group" aria-label={label} className="rounded-control bg-bg p-1.5 text-center">
      <p className="text-[15px] font-medium">{label}</p>
      <div className="flex items-center justify-between">
        <IconButton label={`${label}: less`} icon="minus" disabled={v <= 0} onClick={() => onChange(Math.max(0, v - step))} />
        <p aria-live="polite" className="leading-none"><span className="font-display text-2xl">{v}</span><span className="block text-[13px] text-muted">{unit}</span></p>
        <IconButton label={`${label}: more`} icon="plus" disabled={v >= max} onClick={() => onChange(Math.min(max, value === undefined ? first : v + step))} />
      </div>
    </div>
  );
}

const NONE = emptyDay().checkIn;

export function CheckInCard({ date, full }: { date: ISODate; full?: boolean }) {
  const c = useData((d) => d.days[date]?.checkIn) ?? NONE;
  return (
    <Card title="How are you?">
      <div className="space-y-4">
        <Scale label="Mood" names={MOODS} value={c.mood} onPick={(mood) => setCheckIn(date, { mood })} draw={(i) => <path d={`M14 15v1.500M26 15v1.500${MOUTH[i]}`} />} />
        <Scale label="Energy" names={ENERGY} value={c.energy} onPick={(energy) => setCheckIn(date, { energy })} draw={(i) => <><path d="M9 14h20v12H9zM32 18v4" /><path d={`M13 20h${i * 3 + 0.01}`} strokeWidth="6" strokeLinecap="butt" /></>} />
        <div className="grid grid-cols-2 gap-2.5">
          <Stepper label="Water" unit="glasses" step={1} max={20} value={c.water} onChange={(water) => setCheckIn(date, { water })} />
          <Stepper label="Sleep" unit="hours" step={0.5} max={16} first={7} value={c.sleep} onChange={(sleep) => setCheckIn(date, { sleep })} />
          {full && <div className="col-span-2"><Stepper label="Movement" unit="minutes" step={10} max={300} value={c.movement} onChange={(movement) => setCheckIn(date, { movement })} /></div>}
        </div>
        {full && <Lines label="Notes" rows={2} placeholder="Symptoms, thoughts, anything worth keeping" value={c.note ?? ''} onChange={(e) => setCheckIn(date, { note: e.target.value || undefined })} />}
      </div>
    </Card>
  );
}
