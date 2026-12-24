import { useId } from 'react';

const STAR = 'M12 4l2.500 5.200 5.500.8-4 4 1 5.600-5-2.700-5 2.700 1-5.600-4-4 5.500-.8z';
type Stars = 1 | 2 | 3 | 4 | 5;
const Star = ({ on, size }: { on: boolean; size: number }) => <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill={on ? 'var(--accent)' : 'none'} stroke={on ? 'var(--accent)' : 'var(--control)'} strokeWidth="1.600" strokeLinejoin="round"><path d={STAR} /></svg>;

export function Rating({ value, onChange }: { value?: Stars; onChange: (v?: Stars) => void }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="text-[15px] font-medium">Rating</legend>
      <div className="-ml-1.5 flex items-center">
        {([1, 2, 3, 4, 5] as const).map((n) => <label key={n} className="relative grid h-11 w-11 place-items-center rounded-full has-focus-visible:outline-2 has-focus-visible:outline-accent"><input type="radio" name={name} checked={value === n} onChange={() => onChange(n)} aria-label={`${n} of 5`} className="absolute inset-0 cursor-pointer appearance-none outline-none" /><Star on={n <= (value ?? 0)} size={28} /></label>)}
        {value && <button type="button" onClick={() => onChange(undefined)} className="ml-2 min-h-11 px-2 text-[15px] text-muted hover:underline">Clear</button>}
      </div>
    </fieldset>
  );
}

export const Rated = ({ value }: { value: number }) => <span role="img" aria-label={`${value} of 5`} className="inline-flex">{[1, 2, 3, 4, 5].map((n) => <Star key={n} on={n <= value} size={16} />)}</span>;
