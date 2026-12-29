import { useId } from 'react';
import { update, useData } from '@/state/store';

const COLOURS = [
  ['Plum', '#74304f'], ['Wine', '#8a1c3b'], ['Rose', '#b0426a'], ['Terracotta', '#a84a2c'], ['Honey', '#8d5c0a'],
  ['Olive', '#5f6a2b'], ['Forest', '#2f6046'], ['Teal', '#1f6a78'], ['Navy', '#2f4a7d'], ['Lavender', '#654dae'],
] as const;
const set = (tint?: string) => update((d) => { if (tint) d.settings.tint = tint; else delete d.settings.tint; });
const cell = 'relative flex flex-col items-center gap-1 rounded-control py-1.5 text-center text-[13px] leading-tight has-checked:bg-paper has-checked:font-semibold has-checked:shadow-card has-focus-visible:outline-2 has-focus-visible:outline-accent';
const dot = 'block h-9 w-9 rounded-full border-2 border-paper outline outline-control';
const hit = 'absolute inset-0 h-full w-full cursor-pointer appearance-none outline-none';

/** One colour for buttons, marks and banners. The paper stays that of the theme. */
export function ColourPicker() {
  const tint = useData((d) => d.settings.tint);
  const theme = useData((d) => d.settings.theme);
  const name = useId();
  const own = tint && !COLOURS.some(([, c]) => c === tint);
  return (
    <fieldset>
      <legend className="text-[15px] font-medium">Colour</legend>
      <p className="mb-2 text-sm text-muted">Tints the banners, buttons and marks. Words stay easy to read in every shade.</p>
      <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-6">
        <label className={cell}>
          <input type="radio" name={name} checked={!tint} onChange={() => set()} className={hit} />
          <span aria-hidden="true" data-look={theme} className={dot} style={{ background: 'linear-gradient(135deg, var(--accent) 50%, #3f1b30 50%)' }} />Theme’s own
        </label>
        {COLOURS.map(([n, c]) => (
          <label key={c} className={cell}>
            <input type="radio" name={name} checked={tint === c} onChange={() => set(c)} className={hit} />
            <span aria-hidden="true" className={dot} style={{ background: c }} />{n}
          </label>
        ))}
        <label className={`${cell} ${own ? 'bg-paper font-semibold shadow-card' : ''}`}>
          <input type="color" aria-label="Your own colour" value={tint ?? '#74304f'} onChange={(e) => set(e.target.value.toLowerCase())} className={`${hit} opacity-0`} />
          <span aria-hidden="true" className={dot} style={{ background: own ? tint : 'conic-gradient(#b0426a, #a84a2c, #c99a2e, #2f6046, #1f6a78, #2f4a7d, #654dae, #b0426a)' }} />Your own
        </label>
      </div>
    </fieldset>
  );
}
