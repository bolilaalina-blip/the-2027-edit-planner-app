import type { Settings } from '@/lib/model';
import { calm } from '@/lib/motion';

const KEY = 'edit2027:opened';
/** The opening is shown the first time the planner is opened on a device, and never again by itself. */
export function openingFor({ onboarded }: Settings): boolean {
  let seen = true; // without storage it would come back at every visit
  try { seen = localStorage.getItem(KEY) !== null; localStorage.setItem(KEY, '1'); } catch { /* private window */ }
  return !onboarded || (!seen && !calm() && /^(#\/?(today.*)?)?$/.test(location.hash));
}
