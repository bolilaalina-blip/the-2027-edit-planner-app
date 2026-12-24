import { useEffect, useState } from 'react';
import { create } from 'zustand';
import { deviceToday } from '@/lib/dates';

interface Ui {
  coverOpen: boolean;
  /** Month key of the postcard on screen. */
  postcard: string | null;
  toast: { text: string; undo?: () => void; id: number } | null;
}
export const useUi = create<Ui>()(() => ({ coverOpen: false, postcard: null, toast: null }));
export const setCover = (coverOpen: boolean) => useUi.setState({ coverOpen });
export const showPostcard = (postcard: string | null) => useUi.setState({ postcard });

let n = 0;
let timer: ReturnType<typeof setTimeout> | undefined;
export function toast(text: string, undo?: () => void) {
  clearTimeout(timer);
  useUi.setState({ toast: { text, undo, id: ++n } });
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
