/**
 * Drawings for places, rituals and rooms on a 48 grid: a fine ink line over a tone that sits slightly out of register,
 * like an old print. The tone follows the theme, or --tone where a habit has its own colour. Controls such as arrows
 * and plus signs stay plain line icons, see Icon.tsx.
 */
interface Drawing { line: string; tone?: string; gold?: string }
const dot = (x: number, y: number, r: number) => `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0z`;
const rays = (n: number, a: number, b: number) => Array.from({ length: n }, (_, i) => { const t = (i / n) * Math.PI * 2; const p = (r: number) => `${(24 + Math.sin(t) * r).toFixed(1)} ${(24 - Math.cos(t) * r).toFixed(1)}`; return `M${p(a)}L${p(b)}`; }).join('');

const PICTURES = {
  today: { line: 'M5 36h38M13 36a11 11 0 0 1 22 0M24 19v-7M12 24l-5-5M36 24l5-5M15 42h18', gold: 'M16 38.500a11 11 0 0 1 22 0z' },
  week: { line: 'M8 10h32v30H8zM8 17.500h32M18.700 17.500V40M29.300 17.500V40M16 6v7M32 6v7', tone: 'M21 20h10.500v22.500H21z' },
  month: { line: `M8 10h32v30H8zM8 17.500h32M16 6v7M32 6v7${[[15, 25], [24, 25], [33, 25], [15, 33], [24, 33]].map(([x, y]) => `M${x} ${y}h.01`).join('')}${dot(33, 33, 4)}`, tone: dot(34.5, 34.5, 5) },
  year: { line: `${dot(24, 24, 17)}${rays(12, 13, 17)}M24 24V15M24 24l6 4`, tone: 'M26 26V9a17 17 0 0 1 17 17z' },
  habits: { line: 'M15 9c4 2 6 1 9-4 3 5 5 6 9 4 1 10-2 17-9 17S14 19 15 9zM24 26v17M24 41c-6 0-9.500-3-10.500-9 6 0 10.500 3 10.500 9zM24 36c5 0 8.500-2.500 9.500-8-5.500 0-9.500 3-9.500 8z', tone: 'M18 12c4 2 6 1 9-4 3 5 5 6 9 4 1 10-2 17-9 17s-10-7-9-17z' },
  money: { line: `M15 7h18v5.500H15zM17 12.500c-4.500 3-7 6-7 11V37a5 5 0 0 0 5 5h18a5 5 0 0 0 5-5V23.500c0-5-2.500-8-7-11${dot(18.5, 36, 3.6)}${dot(28.5, 34.5, 3.6)}${dot(22.5, 28, 3.6)}`, gold: 'M13 27.500h27.500V39a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5z' },
  goals: { line: 'M5 40l14-23 8 13 4-6 12 16zM19 17V6l10 3.500-10 3.500M14 25.500l5 3 4-4', tone: 'M21 20l8 13 4-6 12 15H21z' },
  garden: { line: 'M13 19h20l-2 22H15zM17 19c0-11 12-11 12 0M33 26l8-12M37.500 11l7 5M13.500 25c-9-1-8 11 1 10.500', tone: 'M16 21.500h20l-2 22H18z' },
  wellbeing: { line: 'M24 10c7 8 8 17 0 29-8-12-7-21 0-29zM24 39C14 40 7 35 5 23c6 0 10 2 13 6M24 39c10 1 17-4 19-16-6 0-10 2-13 6M15 23.500c-1-4-.5-7 .5-10 2.500 1 4 2 5 3.500M33 23.500c1-4 .5-7-.5-10-2.500 1-4 2-5 3.500', tone: 'M26.500 12.500c7 8 8 17 0 29-8-12-7-21 0-29z' },
  candle: { line: 'M14 22h20v20H14zM24 22v-4.500M24 5c4 4 5 6 5 8a5 5 0 0 1-10 0c0-2 1-4 5-8zM19 30h10v6H19z', tone: 'M17 24.500h20v20H17z', gold: 'M26 7c4 4 5 6 5 8a5 5 0 0 1-10 0c0-2 1-4 5-8z' },
  home: { line: 'M6 22L24 7l18 15M11 18v23h26V18M20 41V31a4 4 0 0 1 8 0v10M32 13.500V8h4.500v9.500', tone: 'M22 43.500v-10a4 4 0 0 1 8 0v10zM13.500 20l12.500-10.500L39.500 21v3h-26z' },
  library: { line: 'M8 8h8.500v33H8zM16.500 14H24v27h-7.500zM26 13.500l7-2 7.500 27.500-7 2zM8 15h8.500M8 34h8.500M28 20.500l7-2', tone: 'M10.500 10.500H19v33h-8.500zM29 16l7-2 7.500 27.500-7 2z' },
  notes: { line: 'M27 41H10V7h24v13M16 15h12M16 22h9M16 29h5M39 20.500l4 4L30 38l-5.500 1.500L26 34z', tone: 'M13 9.500h24V43H13z' },
  settings: { line: `M7 15h16M33 15h8M7 33h8M25 33h16${dot(28, 15, 5)}${dot(20, 33, 5)}`, tone: `${dot(30.5, 17.5, 5)}${dot(22.5, 35.5, 5)}` },
  more: { line: `${dot(14, 14, 6)}${dot(34, 14, 6)}${dot(14, 34, 6)}${dot(34, 34, 6)}`, tone: `${dot(36.5, 16.5, 6)}${dot(16.5, 36.5, 6)}` },
  cup: { line: 'M8 19h26v9a11 11 0 0 1-11 11h-4A11 11 0 0 1 8 28zM34 22h2.500a5 5 0 0 1 0 10H33M7 43h28M16.500 13c-2-3 2-4.500 0-7.500M25 13c-2-3 2-4.500 0-7.500', tone: 'M11 21.500h26v9a11 11 0 0 1-11 11h-4a11 11 0 0 1-11-11z' },
  book: { line: 'M24 13c-5-4-11-5-18-4v28c7-1 13 0 18 4 5-4 11-5 18-4V9c-7-1-13 0-18 4zM24 13v28M11 17c3 0 6 .5 8 2M11 23.500c3 0 6 .5 8 2M37 17c-3 0-6 .5-8 2', tone: 'M26.500 15.500c5-4 11-5 18-4v28c-7-1-13 0-18 4z' },
  moon: { line: 'M37.500 29.500A16.500 16.500 0 1 1 20 8a14 14 0 0 0 17.500 21.500zM34 7v8M30 11h8M42 18.500v5M39.500 21h5', gold: 'M40 32a16.500 16.500 0 1 1-17.500-21.500A14 14 0 0 0 40 32z' },
  bloom: { line: 'M24 6c5 0 8 3 8 7 5 0 7.500 4 6.500 8.500S32 29 24 29 10.500 26 9.500 21.500 11 13 16 13c0-4 3-7 8-7zM17.500 18.500c0-4 2.500-6 6.500-6s6.500 2 6.500 6-2.500 6-6.500 6-6.500-2-6.500-6zM24 16c2 0 3.500 1 3.500 3M24 29v14M24 42c-5.500 0-9-2-10-7 5.500 0 9 2 10 7z', tone: 'M27 9c5 0 8 3 8 7 5 0 7.500 4 6.500 8.500S35 32 27 32s-13.500-3-14.500-7.500S14 16 19 16c0-4 3-7 8-7z' },
  walk: { line: 'M8 12c4 2 8 1 10-2 5 8 11 11.500 19 13.500 4 1 6 4 6 9H8c-2-7-2-13.500 0-20.500zM8 32.500V38h35v-5.500M21 17.500l4-3.500M26 21.500l4-3.500M31.500 24l3.500-3', tone: 'M10.500 14.500c4 2 8 1 10-2 5 8 11 11.500 19 13.500 4 1 6 4 6 9h-35c-2-7-2-13.500 0-20.500z' },
  bath: { line: `M4.500 25h39M7 25v3a12 12 0 0 0 12 12h10a12 12 0 0 0 12-12v-3M15 40l-2 4M33 40l2 4M11 25V11a5 5 0 0 1 10 0v3M17.500 14h7${dot(30, 19, 2.5)}${dot(36, 14, 1.8)}`, tone: 'M9.500 27.500h34v3a12 12 0 0 1-12 12h-10a12 12 0 0 1-12-12z' },
  music: { line: `M18 35V12l20-5v23M18 19l20-5${dot(13, 35, 5)}${dot(33, 30, 5)}`, tone: `${dot(15.5, 37.5, 5)}${dot(35.5, 32.5, 5)}` },
  leaf: { line: 'M9.500 38.500C7 20 19 8 41 7c1 22-10 35-27 31.500M6 43C13 30 22 21 33 14.500M19 28l-1-9.500M25.500 22l9.500 1', tone: 'M12 41C16 31 26 21 43.500 9.500c1 22-10 35-31.500 31.500z' },
  sun: { line: `${dot(24, 24, 9)}${rays(8, 14, 19)}`, gold: dot(26.5, 26.5, 9) },
  drop: { line: 'M24 5c8 10 13 16.500 13 24a13 13 0 0 1-26 0C11 21.500 16 15 24 5zM17 30a7 7 0 0 0 6 7', tone: 'M26.500 8c8 10 13 16.500 13 24a13 13 0 0 1-26 0c0-7.500 5-14 13-24z' },
  sofa: { line: 'M11 21v-6a5 5 0 0 1 5-5h16a5 5 0 0 1 5 5v6M5 25a4 4 0 0 1 8 0v6h22v-6a4 4 0 0 1 8 0v13H5zM24 10v14M13 24.500h22M10 38v4.500M38 38v4.500', tone: 'M7.500 27.500a4 4 0 0 1 8 0v6h22v-6a4 4 0 0 1 8 0v13h-38z' },
  pot: { line: 'M9 20h30v15a6 6 0 0 1-6 6H15a6 6 0 0 1-6-6zM6 20h36M13 20c1-5 6-6.500 11-6.500S34 15 35 20M24 13.500V9M20.500 9h7M9 27H4.500M39 27h4.500', tone: 'M11.500 22.500h30v15a6 6 0 0 1-6 6h-18a6 6 0 0 1-6-6z' },
  bed: { line: 'M6 11v31M42 27v15M6 36.500h36M6 28h36M6 21.500h9a5 5 0 0 1 5 5V28M20 28v-5.500h16a6 6 0 0 1 6 5.500', tone: 'M22.500 30.500V25h16a6 6 0 0 1 6 5.500V39h-22z' },
  basket: { line: 'M5 21h38M8 21l3.500 20h25L40 21M14 21C14 4 34 4 34 21M9.500 28h29M10.500 34.500h27M18.500 21l1.500 20M29.500 21L28 41', tone: 'M10.500 23.500h32l-3.500 20H14z' },
  mirror: { line: 'M13 42V19a11 11 0 0 1 22 0v23zM16.500 38.500V19.500a7.500 7.500 0 0 1 15 0v19zM9 42h30M20.500 21l4-4M20.500 27l7-7', tone: 'M16 44V21.500a10.500 10.500 0 0 1 21 0V44z' },
  gift: { line: 'M8 21h32v20H8zM5.500 14h37v7h-37zM24 14v27M24 14c-3-8-13-9-12-3 .5 2.500 6 3 12 3zM24 14c3-8 13-9 12-3-.5 2.500-6 3-12 3z', tone: 'M10.500 23.500h32v20h-32z' },
  suitcase: { line: 'M12 13h24a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V17a4 4 0 0 1 4-4zM18 13V7h12v6M17 13v27M31 13v27M14 40v3M34 40v3M21 24h6', tone: 'M14.500 15.500h24a4 4 0 0 1 4 4v19a4 4 0 0 1-4 4h-24a4 4 0 0 1-4-4v-19a4 4 0 0 1 4-4z' },
  camera: { line: `M9 14h6l3-5h12l3 5h6a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3V17a3 3 0 0 1 3-3z${dot(24, 26, 8)}${dot(24, 26, 4)}M36 19.500h1.500`, tone: 'M11.500 16.500h30a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3h-30a3 3 0 0 1-3-3v-19a3 3 0 0 1 3-3z' },
  laptop: { line: 'M12 11h24a2 2 0 0 1 2 2v18H10V13a2 2 0 0 1 2-2zM5 31h38l-2 6H7zM21 34h6', tone: 'M14.500 13.500h24a2 2 0 0 1 2 2v18h-28v-18a2 2 0 0 1 2-2z' },
  bag: { line: 'M10 20h28l4 21H6zM16 24v-7c0-12 16-12 16 0v7M7 34.500h34', tone: 'M12.500 22.500h28l4 21h-36z' },
  bicycle: { line: `${dot(12, 32, 7.5)}${dot(36, 32, 7.5)}M12 32l6-13h13l-8 13zM18 19l5 13M36 32l-6-18h5M15 15.500h6M18 19l-1-3.500`, tone: `${dot(14.5, 34.5, 7.5)}${dot(38.5, 34.5, 7.5)}` },
  guitar: { line: `M27 21c-4-4-9-2-10 2-1 3-3 3-6 4-6 2-7 9-3 13s11 3 13-3c1-3 1-5 4-6 4-1 6-6 2-10zM24.500 23.500L40 8M37 5.500l5.500 5.500${dot(18, 30, 3)}M12.500 34l2.500 2.500`, tone: 'M29.500 23.500c-4-4-9-2-10 2-1 3-3 3-6 4-6 2-7 9-3 13s11 3 13-3c1-3 1-5 4-6 4-1 6-6 2-10z' },
} satisfies Record<string, Drawing>;

export type PictureName = keyof typeof PICTURES;
export const PICTURE_NAMES = Object.keys(PICTURES) as PictureName[];

export function Picture({ name, size = 28 }: { name: PictureName; size?: number }) {
  const { line, tone, gold }: Drawing = PICTURES[name];
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="shrink-0">
      {tone && <path d={tone} className="fill-(--tone,var(--accent)) opacity-30" />}
      {gold && <path d={gold} fill="#d9a441" opacity="0.5" />}
      <path d={line} fill="none" stroke="var(--ink)" strokeWidth={size > 40 ? 1.7 : 1.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
