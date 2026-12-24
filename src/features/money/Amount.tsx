import { useId } from 'react';
import { useData } from '@/state/store';

/** A large amount to type. The text stays as typed; parseMoney reads it. */
export function Amount({ label, value, onChange, big, autoFocus, bad }: { label: string; value: string; onChange: (v: string) => void; big?: boolean; autoFocus?: boolean; bad?: boolean }) {
  const id = useId();
  const cur = useData((d) => d.settings.currency);
  return (
    <div>
      <label htmlFor={id} className="text-[15px] font-medium">{label}</label>
      <div className="mt-1 flex min-h-12 items-center gap-2 rounded-control border border-control bg-paper px-3.5 focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-accent">
        <span aria-hidden="true" className={big ? 'font-display text-[26px] text-muted' : 'text-muted'}>{cur}</span>
        <input id={id} inputMode="decimal" autoComplete="off" data-first={autoFocus || undefined} maxLength={13} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={bad} aria-describedby={bad ? `${id}-bad` : undefined} placeholder="0" className={`min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted ${big ? 'min-h-14 font-display text-[32px]' : 'min-h-11 text-base'}`} />
      </div>
      {bad && <p id={`${id}-bad`} className="mt-1 text-sm text-muted">Write it like 12 or 12.50.</p>}
    </div>
  );
}
