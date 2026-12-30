import { useEffect, useState } from 'react';
import { create } from 'zustand';
import type { Act } from '@/lib/acts';
import { deviceToday } from '@/lib/dates';

export type Moment = { kind: 'badge' | 'challenge'; id: string; gift?: string } | { kind: 'badges'; ids: string[] } | { kind: 'level'; level: number } | { kind: 'golden'; month: string };

export type CoverKind = 'story' | 'daily';

interface Ui {
  /** The opening: the whole story, or the short one of every day. */
  cover: CoverKind | null;
  /** Month key of the postcard on screen. */
  postcard: string | null;
  /** Seals, levels and other good news, shown one at a time. */
  moments: Moment[];
  /** What the figure in the room plays next. It waits until the room is on screen. */
  act: Act | null;
  toast: { text: string; undo?: () => void; label?: string; id: number } | null;
}
export const useUi = create<Ui>()(() => ({ cover: null, postcard: null, moments: [], act: null, toast: null }));
export const tellMoments = (list: Moment[]) => useUi.setState((s) => ({ moments: [...s.moments, ...list] }));
export const perform = (act: Act | null) => useUi.setState({ act });
export const nextMoment = () => useUi.setState((s) => ({ moments: s.moments.slice(1) }));
export const setCover = (cover: CoverKind | null) => useUi.setState({ cover });
export const showPostcard = (postcard: string | null) => useUi.setState({ postcard });

let n = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
export function toast(text: string, undo?: () => void, label = 'Undo') {
  clearTimeout(timer);
  useUi.setState({ toast: { text, undo, label, id: ++n } });
  timer = setTimeout(() => useUi.setState({ toast: null }), undo ? 7000 : 3500);
}
export const closeToast = () => { clearTimeout(timer); useUi.setState({ toast: null }); };

/** The device date. Moves on by itself when midnight passes or the app is reopened. */
export function useDeviceToday() {
  const [today, setToday] = useState(deviceToday);
  useEffect(() => {
    const check = () => setToday(deviceToday());
    const t = setInterval(check, 30_000);
    document.addEventListener('visibilitychange', check);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', check); };
  }, []);
  return today;
}
