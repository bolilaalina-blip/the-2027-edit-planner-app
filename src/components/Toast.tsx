import type { ReactNode } from 'react';
import { closeToast, useUi } from '@/state/ui';
import { useStore } from '@/state/store';

/** Everything that speaks up at the foot of the screen, one above the other. */
export function Toast({ children }: { children?: ReactNode }) {
  const t = useUi((s) => s.toast);
  const saveFailed = useStore((s) => s.saveFailed);
  return (
    <div className="no-print pointer-events-none fixed inset-x-3 bottom-[calc(5rem+env(safe-area-inset-bottom))] z-40 grid justify-items-center gap-2 lg:bottom-6">
      {children}
      <div role="status" className="grid justify-items-center gap-2">
        {saveFailed && <p className="pointer-events-auto rounded-control bg-(--urgent) px-4 py-3 text-on-accent">Your last changes are not saved yet. Trying again. Please keep this page open.</p>}
      {t && (
        <p key={t.id} className="anim-sheet pointer-events-auto flex min-h-12 items-center gap-2 rounded-full bg-ink py-1 pr-2 pl-5 text-ground shadow-float">
          <span className="py-1.5 pr-3">{t.text}</span>
          {t.undo && <button type="button" onClick={() => { t.undo!(); closeToast(); }} className="min-h-11 rounded-full px-4 font-semibold underline underline-offset-4">{t.label}</button>}
        </p>
      )}
      </div>
    </div>
  );
}
