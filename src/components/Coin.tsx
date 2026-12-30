import { useId } from 'react';

/** A gold coin with a tulip on it. Gold in every look. */
export function Coin({ size = 24 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="shrink-0">
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe9ae" /><stop offset="0.5" stopColor="#f0c057" /><stop offset="1" stopColor="#c98d2b" /></linearGradient></defs>
      <circle cx="16" cy="16" r="14.6" fill={`url(#${id})`} stroke="#8f5f17" strokeWidth="1.3" />
      <circle cx="16" cy="16" r="11.2" fill="none" stroke="#a97320" strokeWidth="1" />
      <path d="M16 17.500c-3.600 0-5-2.300-5-4.800V9l2.600 2L16 7.600 18.400 11 21 9v3.700c0 2.500-1.400 4.800-5 4.800z" fill="#8f5f17" />
      <path d="M16 17v7.200M16 23.600c-.3-2.300-1.800-3.600-4.300-3.800M16 23.600c.3-2.300 1.800-3.600 4.300-3.800" fill="none" stroke="#8f5f17" strokeWidth="1.500" strokeLinecap="round" />
    </svg>
  );
}
