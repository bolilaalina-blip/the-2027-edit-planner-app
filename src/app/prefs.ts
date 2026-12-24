import { create } from 'zustand';
import type { WeekStart } from '@/lib/dates';

export type Theme = 'rose' | 'sage' | 'lavender' | 'midnight';
export const THEMES: { id: Theme; label: string; note: string }[] = [
  { id: 'rose', label: 'Rose', note: 'Warm and soft' },
  { id: 'sage', label: 'Sage', note: 'Fresh and calm' },
  { id: 'lavender', label: 'Lavender', note: 'Light and dreamy' },
  { id: 'midnight', label: 'Midnight', note: 'For evenings' },
];

interface Prefs {
  theme: Theme;
  weekStart: WeekStart;
  coverOpened: boolean;
  setTheme: (t: Theme) => void;
  setWeekStart: (w: WeekStart) => void;
  setCoverOpened: (v: boolean) => void;
}

const KEY = 'edit2027:prefs';

function load(): Partial<Pick<Prefs, 'theme' | 'weekStart' | 'coverOpened'>> {
  try {
    const p = JSON.parse(localStorage.getItem(KEY) ?? '{}');
    return {
      ...(THEMES.some((t) => t.id === p.theme) && { theme: p.theme }),
      ...((p.weekStart === 'mon' || p.weekStart === 'sun') && { weekStart: p.weekStart }),
      ...(typeof p.coverOpened === 'boolean' && { coverOpened: p.coverOpened }),
    };
  } catch {
    return {};
  }
}

export const usePrefs = create<Prefs>()((set) => ({
  theme: 'rose',
  weekStart: 'mon',
  coverOpened: false,
  ...load(),
  setTheme: (theme) => set({ theme }),
  setWeekStart: (weekStart) => set({ weekStart }),
  setCoverOpened: (coverOpened) => set({ coverOpened }),
}));

function applyTheme(theme: Theme) {
  document.documentElement.dataset.look = theme;
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bg);
}

export function startPrefs() {
  applyTheme(usePrefs.getState().theme);
  usePrefs.subscribe(({ theme, weekStart, coverOpened }, prev) => {
    if (theme !== prev.theme) applyTheme(theme);
    try {
      localStorage.setItem(KEY, JSON.stringify({ theme, weekStart, coverOpened }));
    } catch {
      /* storage is blocked: preferences last for this visit only */
    }
  });
}
