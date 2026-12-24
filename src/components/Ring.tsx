/** Days left, as a ring that fills while the date comes closer. */
export function Ring({ days, span = 16, size = 44 }: { days: number; span?: number; size?: number }) {
  const len = 2 * Math.PI * 17;
  return (
    <svg width={size} height={size} viewBox="0 0 42 42" fill="none" strokeWidth="5" aria-hidden="true">
      <circle cx="21" cy="21" r="17" stroke="var(--line)" />
      <circle cx="21" cy="21" r="17" stroke={toneFor(days)} strokeLinecap="round" strokeDasharray={`${len * Math.max(0.04, 1 - days / span)} ${len}`} transform="rotate(-90 21 21)" />
    </svg>
  );
}

export const toneFor = (days: number) => (days <= 3 ? 'var(--urgent)' : days <= 7 ? 'var(--soon)' : 'var(--accent)');
