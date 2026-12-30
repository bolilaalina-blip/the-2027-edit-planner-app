import { contrast, mix } from '@/lib/tint';
import type { Tones } from './petals';

export const DARK = '#160a10';

/** The opening takes the colours of the chosen look. The ground is always deep, so that everything on it glows. */
export function tones(): Tones {
  const css = getComputedStyle(document.documentElement);
  const get = (name: string, or: string) => { const v = css.getPropertyValue(name).trim(); return /^#[0-9a-f]{6}$/i.test(v) ? v : or; };
  let ground = get('--room', '#4a1a33');
  if (contrast(ground, '#ffffff') < 3) ground = get('--on-room', '#4a1a33');
  for (let i = 0; i < 20 && contrast(ground, '#ffffff') < 14.5; i++) ground = mix(ground, DARK, 0.12);
  const deep = get('--petal-2', '#d07e8c');
  return { ground, deep, core: mix(deep, DARK, 0.62), petal: get('--petal', '#e8a5ae'), heart: get('--heart', '#f0cb78') };
}
