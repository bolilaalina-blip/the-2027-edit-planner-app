const PATHS = {
  today: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v2M12 20v2M2 12h2M20 12h2M5 5l1 1M18 18l1 1M19 5l-1 1M6 18l-1 1',
  week: 'M4 5h16v15H4zM4 10h16M9.500 10v10M14.500 10v10',
  month: 'M4 6h16v14H4zM8 3v5M16 3v5M4 11h16',
  year: 'M12 21v-9M12 12c-5 0-6-4-6-7 4 0 6 3 6 7zM12 14c0-4 2-6 6-6 0 4-2 6-6 6zM7 21h10',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  habits: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 12l3 3 5-6',
  money: 'M4 9h16l-1.5 11h-13zM8 9c0-7 8-7 8 0M12 13v3',
  goals: 'M6 21V4M6 4c5-2 7 3 12 1v8c-5 2-7-3-12-1',
  wellbeing: 'M12 20C5 15 3 12 3 8.500a4.500 4.500 0 0 1 9-1 4.500 4.500 0 0 1 9 1c0 3.500-2 6.500-9 11.500z',
  library: 'M4 4h4v16H4zM8 6h4v14H8zM13 7l4-1 3.500 13.500-4 1z',
  notes: 'M5 3h14v18H5zM8 8h8M8 12h8M8 16h4',
  settings: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4',
  close: 'M6 6l12 12M18 6L6 18',
  left: 'M14 5l-7 7 7 7',
  right: 'M10 5l7 7-7 7',
  drop: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  leaf: 'M5 19C4 9 10 4 20 4c0 10-5 16-15 15zM5 19c3-5 6-8 10-10',
  walk: 'M6 4c3 0 4 3 4 6l-1 4H5c-1-4-1-10 1-10zM5 17h4v2a2 2 0 0 1-4 0zM17 7c-3 0-4 3-4 5l1 4h4c1-4 1-9-1-9zM14 18h4v1a2 2 0 0 1-4 0z',
  book: 'M12 6c-3-2-6-2-9-1v13c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v13',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13M10.500 11v5M13.500 11v5',
  repeat: 'M5 10a7 7 0 0 1 12-3l2 2M19 5v4h-4M19 14a7 7 0 0 1-12 3l-2-2M5 19v-4h4',
  clock: 'M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8v4l3 2',
  moon: 'M19 14A8 8 0 0 1 10 5a8 8 0 1 0 9 9z',
  gift: 'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-5 0-5-5-2-4 1 .5 2 2 2 4zM12 7c5 0 5-5 2-4-1 .5-2 2-2 4z',
  star: 'M12 4l2.500 5.200 5.500.8-4 4 1 5.600-5-2.700-5 2.700 1-5.600-4-4 5.500-.8z',
  camera: 'M4 7h16v13H4zM9 7l1-3h4l1 3M12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  garden: 'M7 10h9v10H7zM16 14l4.500-6M18.500 6.500l4 3M7 12c-4 0-4 6 0 6M8.500 10c0-6 6-6 6 0',
  bloom: 'M12 14c-6 0-7-5-6-8 3 0 4 1 6 3 2-2 3-3 6-3 1 3 0 8-6 8zM12 9V4M12 14v7M12 19c-2 0-4-1-4-3M12 19c2 0 4-1 4-3',
  bird: 'M4 13c0-5 4-7 8-6 1-3 6-3 6 1l3 1-3 2c0 5-3 8-8 8H5l3-3c-3 0-4-1-4-3zM15 8h.01M8 13c2 1 4 1 5-1',
  swap: 'M4 8h13l-3-3M20 16H7l3 3',
  lock: 'M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3',
  pin: 'M9 3h6l-1 6 4 4H6l4-4zM12 13v8',
  print: 'M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z',
  search: 'M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500L20 20',
  film: 'M4 5h16v14H4zM8 5v14M16 5v14M4 10h4M4 14h4M16 10h4M16 14h4',
  chevron: 'M7 10l5 5 5-5',
  tick: 'M5 13l4.500 4.500L19 7',
  edit: 'M5 19l1-4L16 5l3 3L9 18zM14 7l3 3',
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d={PATHS[name]} />
    </svg>
  );
}
