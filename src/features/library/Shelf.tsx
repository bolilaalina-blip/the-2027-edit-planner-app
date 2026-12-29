import type { Book } from '@/lib/model';

const ROW = 176;
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
/** A long title takes two lines on its spine. */
function titleLines(title: string, room: number) {
  if (title.length <= room) return [title];
  const words = title.split(' ');
  let first = '';
  while (words.length && `${first} ${words[0]}`.trim().length <= room) first = `${first} ${words.shift()}`.trim();
  return first ? [first, cut(words.join(' '), room)] : [cut(title, room)];
}

/** Finished books as cloth spines, standing on as many shelves as they need. */
export function Shelf({ books, onOpen }: { books: Book[]; onOpen: (b: Book) => void }) {
  return (
    <ul className="flex flex-wrap items-end px-2" style={{ background: `repeating-linear-gradient(transparent 0 ${ROW - 10}px, var(--pot-rim) ${ROW - 10}px ${ROW - 7}px, var(--pot) ${ROW - 7}px ${ROW}px)` }}>
      {books.map((b) => {
        const n = hash(b.id + b.title);
        const h = 128 + (n % 5) * 8;
        const lines = titleLines(b.title, Math.floor((h - 34) / 7.6));
        const w = lines.length > 1 ? 52 : 44 + (n % 3) * 3;
        const band = (n >> 3) % 3;
        const pale = { stroke: 'var(--paper)', strokeWidth: 1.4, opacity: 0.75, fill: 'none' };
        return (
          <li key={b.id} className="flex items-end" style={{ height: ROW, paddingBottom: 10 }}>
            <button type="button" aria-label={`${b.title}${b.author ? ` by ${b.author}` : ''}`} onClick={() => onOpen(b)} className="block transition-transform duration-150 hover:-translate-y-1.5">
              <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
                <rect x="0.800" width={w - 1.6} height={h} rx="3.500" fill={`var(--h-${b.color})`} />
                <path d={`M4.500 3v${h - 6}`} stroke="var(--paper)" strokeWidth="1.500" opacity="0.25" />
                {band === 0 && <path d={`M1 10h${w - 2}M1 14h${w - 2}M1 ${h - 12}h${w - 2}`} {...pale} />}
                {band === 1 && <path d={`M1 ${h - 18}h${w - 2}M1 ${h - 8}h${w - 2}M${w / 2} ${h - 16}l3 3-3 3-3-3z`} {...pale} />}
                {band === 2 && <circle cx={w / 2} cy={h - 12} r="4" {...pale} />}
                {lines.map((t, i) => <text key={i} transform={`translate(${w / 2 + (lines.length > 1 ? (i ? -14 : 4) : -5)} 19) rotate(90)`} fontFamily="'Libre Bodoni Variable', Georgia, serif" fontSize="14.500" fill="var(--paper)">{`${t} `}</text>)}
              </svg>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
