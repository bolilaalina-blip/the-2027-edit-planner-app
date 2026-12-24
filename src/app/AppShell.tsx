import { Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { Icon } from '@/components/Icon';
import { Sheet } from '@/components/Sheet';
import { BOTTOM_IDS, SECTIONS, sectionById, sectionForPath } from '@/data/sections';
import { Cover } from '@/features/cover/Cover';
import { usePrefs } from './prefs';

const NOTES = { ...sectionById('library'), id: 'notes', path: '/library/notes', label: 'Notes', icon: 'notes' as const };
const MORE = [...SECTIONS.filter((s) => !BOTTOM_IDS.includes(s.id) && s.id !== 'settings'), NOTES, sectionById('settings')];

export function AppShell() {
  const { pathname } = useLocation();
  const { coverOpened, setCoverOpened } = usePrefs();
  const [more, setMore] = useState(false);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const section = pathname === '/kit' ? sectionById('settings') : sectionForPath(pathname);
  const label = pathname === '/kit' ? 'UI kit' : section.label;
  const inMore = !BOTTOM_IDS.includes(section.id);

  useEffect(() => {
    document.title = `${label} · The 2027 Edit`;
    setMore(false);
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname, label]);

  const bottomItem = 'flex h-16 w-full flex-col items-center justify-center gap-0.5 text-[13px]';
  return (
    <>
      <div inert={!coverOpened} className="dotted min-h-dvh lg:grid lg:grid-cols-[232px_minmax(0,1fr)]">
        <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="sr-only z-40 rounded-full bg-accent px-5 py-3 text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to the page</a>

        <nav aria-label="Sections" className="hidden border-r border-line bg-paper/70 lg:block">
          <div className="sticky top-0 flex h-dvh flex-col overflow-y-auto px-3.5 py-5">
            <button type="button" onClick={() => setCoverOpened(false)} aria-label="The 2027 Edit, back to the cover" className="mb-3 min-h-11 px-3 text-left font-display text-2xl">The 2027 Edit</button>
            <ul className="flex flex-1 flex-col gap-0.5">
              {SECTIONS.map((s) => (
                <li key={s.id} className="last:mt-auto">
                  <NavLink to={s.path} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-control px-3 transition-colors duration-150 ${isActive ? 'bg-soft font-semibold' : 'text-muted hover:bg-line hover:text-ink'}`}>
                    <Icon name={s.icon} />{s.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <main ref={main} id="main" tabIndex={-1} className="mx-auto w-full max-w-[1120px] px-4 pt-6 pb-28 md:px-8 lg:px-10 lg:pt-9 lg:pb-12">
          <div key={pathname} className="anim-page">
            <Suspense fallback={<p className="text-muted">One moment…</p>}><Outlet /></Suspense>
          </div>
        </main>
      </div>

      <nav aria-label="Main" inert={!coverOpened} className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
        <ul className="mx-auto grid max-w-[640px] grid-cols-5">
          {BOTTOM_IDS.map(sectionById).map((s) => (
            <li key={s.id}><NavLink to={s.path} className={({ isActive }) => `${bottomItem} ${isActive ? 'font-bold text-accent' : ''}`}><Icon name={s.icon} />{s.label}</NavLink></li>
          ))}
          <li><button type="button" aria-haspopup="dialog" onClick={() => setMore(true)} className={`${bottomItem} ${inMore ? 'font-bold text-accent' : ''}`}><Icon name="more" />More</button></li>
        </ul>
      </nav>

      <Sheet open={more} onClose={() => setMore(false)} title="More">
        <ul className="grid grid-cols-2 gap-2.5">
          {MORE.map((s) => (
            <li key={s.id} className="last:col-span-2">
              <NavLink to={s.path} end onClick={() => setMore(false)} className="flex min-h-14 items-center gap-3 rounded-control bg-bg px-4 aria-[current=page]:bg-soft aria-[current=page]:font-semibold"><Icon name={s.icon} />{s.label}</NavLink>
            </li>
          ))}
        </ul>
      </Sheet>

      {!coverOpened && <Cover onOpened={() => setCoverOpened(true)} />}
    </>
  );
}
