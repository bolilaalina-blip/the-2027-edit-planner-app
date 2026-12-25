import { create } from 'zustand';
import { toast } from './ui';

/** The planner as an app: kept for offline use, on the home screen, and moved to a new edition only when asked. */
interface App {
  offline: boolean;
  refresh: (() => void) | null;
  install: (() => void) | null;
}
export const useApp = create<App>()(() => ({ offline: false, refresh: null, install: null }));

export const isInstalled = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
/** iPadOS calls itself a Mac, but no Mac has a touch screen. */
export const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

interface InstallEvent extends Event { prompt: () => Promise<unknown> }

const HOUR = 3_600_000;

export function startApp() {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // the offer waits in Settings
    useApp.setState({ install: () => { useApp.setState({ install: null }); void (e as InstallEvent).prompt(); } });
  });
  addEventListener('appinstalled', () => { useApp.setState({ install: null }); toast('On your home screen'); });

  // A page left open while the host got a new edition may miss a file. One reload brings everything in line.
  addEventListener('vite:preloadError', (e) => {
    try {
      if (Date.now() - Number(sessionStorage.getItem('edit2027:reloaded') ?? 0) < 60_000) return;
      sessionStorage.setItem('edit2027:reloaded', String(Date.now()));
    } catch { return; }
    e.preventDefault();
    location.reload();
  });

  if (import.meta.env.PROD && 'serviceWorker' in navigator) void keepOffline().catch(() => { /* opened from a file or in a private window: works online */ });
}

async function keepOffline() {
  const sw = navigator.serviceWorker;
  let known = !!sw.controller;
  sw.addEventListener('controllerchange', () => { if (known) location.reload(); known = true; });
  const reg = await sw.register('./sw.js');
  const offer = () => {
    if (!reg.waiting || !sw.controller || useApp.getState().refresh) return;
    const refresh = () => reg.waiting?.postMessage('open-new-edition');
    useApp.setState({ refresh });
    toast('An updated planner is ready', refresh, 'Refresh');
  };
  offer();
  reg.addEventListener('updatefound', () => { const next = reg.installing; next?.addEventListener('statechange', () => next.state === 'installed' && offer()); });
  void sw.ready.then(() => useApp.setState({ offline: true }));
  let asked = Date.now();
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || Date.now() - asked < HOUR) return;
    asked = Date.now();
    void reg.update().catch(() => { /* offline */ });
  });
}
