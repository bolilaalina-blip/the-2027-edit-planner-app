import { useStore } from '@/state/store';
import { useUi } from '@/state/ui';

/**
 * Two moving pictures at once are too much for a phone. A room waits until the opening has left,
 * and the room on Today also until the first page, which has a room of its own.
 */
export function whenFree(first = false) {
  const free = () => !useUi.getState().cover && (first || useStore.getState().data.settings.onboarded);
  return new Promise<void>((done) => {
    if (free()) return done();
    const look = () => { if (free()) { a(); b(); done(); } };
    const a = useUi.subscribe(look);
    const b = useStore.subscribe(look);
  });
}
