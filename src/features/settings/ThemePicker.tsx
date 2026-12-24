import { useId } from 'react';
import { Bloom } from '@/components/bloom/Bloom';
import { update, useData } from '@/state/store';

export const THEMES = [
  { id: 'rose', label: 'Rose', note: 'Warm and soft' },
  { id: 'sage', label: 'Sage', note: 'Fresh and calm' },
  { id: 'lavender', label: 'Lavender', note: 'Light and dreamy' },
  { id: 'midnight', label: 'Midnight', note: 'For evenings' },
] as const;

export function ThemePicker() {
  const theme = useData((d) => d.settings.theme);
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-2 text-[15px] font-medium">Theme</legend>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {THEMES.map((t) => (
          <label key={t.id} data-look={t.id} className="dotted relative rounded-card p-3 text-center text-ink shadow-card has-checked:outline-3 has-checked:outline-accent has-focus-visible:outline-offset-4">
            <input type="radio" name={name} checked={theme === t.id} onChange={() => update((d) => { d.settings.theme = t.id; })} className="absolute inset-0 cursor-pointer appearance-none outline-none" />
            <span aria-hidden="true" className="mx-auto block w-20 [&_svg]:h-auto [&_svg]:w-full"><Bloom stage={5} /></span>
            <span className="mt-1 block font-display text-lg">{t.label}</span>
            <span className="text-sm text-muted">{t.note}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
