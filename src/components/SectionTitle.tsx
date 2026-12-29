import type { ReactNode } from 'react';

export function SectionTitle({ children, aside }: { children: ReactNode; aside?: ReactNode }) {
  return <div className="mb-2 flex items-baseline justify-between gap-3 px-0.5"><h2 className="font-display text-[21px]">{children}</h2>{aside && <span className="text-sm text-muted">{aside}</span>}</div>;
}
