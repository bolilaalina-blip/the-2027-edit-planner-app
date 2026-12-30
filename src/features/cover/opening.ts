import { deviceToday } from '@/lib/dates';
import type { Settings } from '@/lib/model';
import { calm } from '@/lib/motion';
import type { CoverKind } from '@/state/ui';

const KEY = 'edit2027:opened';
/** The whole story the first time on a device, the short one on every new day, and nothing in between. */
export function openingFor({ onboarded, opening }: Settings): CoverKind | null {
  let last: string | null;
  try { last = localStorage.getItem(KEY); localStorage.setItem(KEY, deviceToday()); } catch { last = deviceToday(); }
  if (!onboarded) return 'story';
  if (!opening || calm() || last === deviceToday() || !/^(#\/?(today.*)?)?$/.test(location.hash)) return null;
  return last ? 'daily' : 'story';
}
