import { Component, type ReactNode } from 'react';
import { deviceToday } from '@/lib/dates';
import { saveText, toBackup } from '@/lib/storage/backup';
import { useStore } from '@/state/store';
import { Button } from './ui';

/** If a screen breaks, the data stays reachable. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { broken: boolean }> {
  state = { broken: false };
  static getDerivedStateFromError = () => ({ broken: true });
  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <div className="dotted grid min-h-dvh place-content-center justify-items-start gap-4 p-6">
        <h1 className="font-display text-3xl">This page did not open</h1>
        <p className="max-w-[46ch]">Your entries are still on this device. Reload to try again. You can also save a backup first.</p>
        <div className="flex flex-wrap gap-2.5">
          <Button onClick={() => { location.hash = '#/today'; location.reload(); }}>Reload</Button>
          <Button variant="outline" onClick={() => { const t = deviceToday(); void saveText(`the-2027-edit-${t}.json`, toBackup(useStore.getState().data, t)); }}>Save a backup</Button>
        </div>
      </div>
    );
  }
}
