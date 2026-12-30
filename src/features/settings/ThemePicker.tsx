import { useId } from 'react';
import { Bloom } from '@/components/bloom/Bloom';
import { update, useData } from '@/state/store';
import { ColourPicker } from './ColourPicker';

export const THEMES = [
  { id: 'cranberry', label: 'Burgundy', note: 'Wine, glass and candlelight' },
  { id: 'cream', label: 'White', note: 'Clean paper, burgundy ink' },
  { id: 'moss', label: 'Moss & Blush', note: 'Deep forest and peonies' },
  { id: 'lagoon', label: 'Lagoon & Melon', note: 'Night swim, warm air' },
  { id: 'citrus', label: 'Citrus Garden', note: 'Lemon light after sunset' },
  { id: 'espresso', label: 'Espresso & Sky', note: 'Calm, first coffee' },
  { id: 'sienna', label: 'Sienna & Mint', note: 'Warm clay and cool mint' },
  { id: 'rose', label: 'Rose', note: 'Mulberry and soft pink' },
  { id: 'sage', label: 'Sage', note: 'Quiet and green' },
  { id: 'lavender', label: 'Lavender', note: 'Violet and dreamy' },
  { id: 'midnight', label: 'Midnight', note: 'Nearly black' },
  { id: 'seaglass', label: 'Sea Glass', note: 'Clear and cool', earned: true },
  { id: 'apricot', label: 'Apricot', note: 'Late sunshine', earned: true },
  { id: 'dusk', label: 'Dusk', note: 'Blue and lamplight', earned: true },
] as const;

export function ThemePicker() {
  const theme = useData((d) => d.settings.theme);
  const owned = useData((d) => d.play.owned);
  const name = useId();
  return (
    <div className="space-y-5">
    <fieldset>
      <legend className="mb-2 text-[15px] font-medium">Theme</legend>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
        {THEMES.filter((t) => !('earned' in t) || t.id === theme || owned.includes(t.id)).map((t) => (
          <label key={t.id} data-look={t.id} className="page relative rounded-card p-3 text-center text-ink shadow-card has-checked:outline-3 has-checked:outline-accent has-focus-visible:outline-offset-4">
            <input type="radio" name={name} checked={theme === t.id} onChange={() => update((d) => { d.settings.theme = t.id; })} className="absolute inset-0 cursor-pointer appearance-none outline-none" />
            <span aria-hidden="true" className="mx-auto block w-20 [&_svg]:h-auto [&_svg]:w-full"><Bloom stage={5} /></span>
            <span className="mt-1 block font-display text-lg">{t.label}</span>
            <span className="text-sm text-muted">{t.note}</span>
          </label>
        ))}
      </div>
    </fieldset>
    <ColourPicker />
    </div>
  );
}
