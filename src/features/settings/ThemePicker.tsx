import { useId } from 'react';
import { THEMES, usePrefs } from '@/app/prefs';

export function ThemePicker() {
  const { theme, setTheme } = usePrefs();
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-3 text-[13px] text-muted">Theme</legend>
      <div className="grid gap-3 sm:grid-cols-3">
        {THEMES.map((t) => (
          <label key={t.id} data-look={t.id} className="relative flex min-h-20 items-center gap-4 border border-line bg-bg p-4 text-ink has-checked:border-accent has-checked:ring-1 has-checked:ring-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent sm:flex-col sm:items-start">
            <input type="radio" name={name} checked={theme === t.id} onChange={() => setTheme(t.id)} className="absolute inset-0 cursor-pointer appearance-none outline-none" />
            <span aria-hidden="true" className="font-display text-4xl leading-none text-accent">27</span>
            <span><span className="block">{t.label}</span><span className="font-serif text-[17px] text-muted italic">{t.note}</span></span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
