import { Suspense, useEffect, useRef, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router';
import { Icon } from '@/components/Icon';
import { Picture } from '@/components/Picture';
import { Sheet } from '@/components/Sheet';
import { BOTTOM_IDS, SECTIONS, sectionById, sectionForPath } from '@/data/sections';
import { AddButton } from '@/features/add/AddButton';
import { Cover } from '@/features/cover/Cover';
import { BloomDay } from '@/features/garden/BloomDay';
import { Moments } from '@/features/garden/Moments';
import { playOn } from '@/lib/play';
import { Toast } from '@/components/Toast';
import { CoinDrop } from '@/features/room/Coins';
import { Onboarding } from '@/features/onboarding/Onboarding';
import { useData } from '@/state/store';
import { setCover, useUi } from '@/state/ui';

const NOTES = { ...sectionById('library'), id: 'notes', path: '/library/notes', label: 'Notes', icon: 'notes' as const };
export function AppShell() {
  const { pathname } = useLocation();
  const cover = useUi((s) => s.cover);
  const settings = useData((d) => d.settings);
  const { onboarded, hidden } = settings;
  const blocked = cover || !onboarded;
  const visible = SECTIONS.filter((s) => !(hidden as string[]).includes(s.id) && (s.id !== 'garden' || playOn(settings)));
  const bottom = visible.filter((s) => BOTTOM_IDS.includes(s.id));
  const extra = [...visible.filter((s) => !BOTTOM_IDS.includes(s.id) && s.id !== 'settings'), ...(hidden.includes('library') ? [] : [NOTES]), sectionById('settings')];
  const [more, setMore] = useState(false);
  const main = useRef<HTMLElement>(null);
  const first = useRef(true);
  const section = pathname === '/kit' ? sectionById('settings') : sectionForPath(pathname);
  const label = pathname === '/kit' ? 'UI kit' : section.label;
  const inMore = !BOTTOM_IDS.includes(section.id);

  useEffect(() => {
    document.title = `${label} · 2027 Planner`;
    setMore(false);
    if (first.current) { first.current = false; return; }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname, label]);

  const bottomItem = 'mx-auto my-1 flex h-15 w-full max-w-[84px] flex-col items-center justify-center gap-0.5 rounded-[16px] text-[13px]';
  const chosen = 'bg-pill font-medium text-on-pill [--ink:var(--on-pill)] [--tone:var(--accent)]';
  return (
    <>
      <div inert={blocked} className="min-h-dvh lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
        <div aria-hidden="true" className="page backdrop no-print" />
        <a href="#main" onClick={(e) => { e.preventDefault(); main.current?.focus(); }} className="sr-only z-40 rounded-full bg-accent px-5 py-3 text-on-accent focus:not-sr-only focus:fixed focus:top-2 focus:left-2">Skip to the page</a>

        <nav aria-label="Sections" className="hidden text-on-side [--ink:var(--on-side)] [--tone:var(--accent)] lg:block">
          <div className="sticky top-4 mt-4 ml-4 flex h-[calc(100dvh-2rem)] flex-col overflow-y-auto rounded-[26px] bg-side px-3 py-4 shadow-card">
            <button type="button" onClick={() => setCover(true)} aria-label="2027, back to the cover" className="mb-3 min-h-11 px-4 text-left font-display text-2xl font-medium">2027</button>
            <NavLink to="/search" className={({ isActive }) => `mb-2 flex min-h-11 items-center gap-3 rounded-full border border-on-side/35 px-4 ${isActive ? 'bg-pill font-medium text-on-pill' : 'hover:bg-on-side/12'}`}><Icon name="search" size={20} />Search</NavLink>
            <ul className="flex flex-1 flex-col gap-1">
              {visible.map((s) => (
                <li key={s.id} className="last:mt-auto">
                  <NavLink to={s.path} className={({ isActive }) => `flex min-h-11 items-center gap-3 rounded-full px-4 transition-colors duration-150 ${isActive ? 'bg-pill font-medium text-on-pill [--ink:var(--on-pill)] [--tone:var(--accent)]' : 'hover:bg-on-side/12'}`}>
                    <Picture name={s.icon} size={26} />{s.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <main ref={main} id="main" tabIndex={-1} className="mx-auto w-full max-w-[1120px] px-4 pt-6 pb-32 md:px-8 lg:px-10 lg:pt-9 lg:pb-12">
          <div key={section.id} className="anim-page">
            <Suspense fallback={<p className="text-muted">One moment…</p>}><Outlet /></Suspense>
          </div>
        </main>
      </div>

      <nav aria-label="Main" inert={blocked} className="fixed inset-x-2.5 bottom-[calc(0.5rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-[640px] rounded-[24px] bg-(--bar) text-on-side shadow-float backdrop-blur-xl [--ink:var(--on-side)] [--tone:var(--accent)] lg:hidden">
        <ul className="mx-auto flex max-w-[640px] px-1">
          {bottom.map((s) => (
            <li key={s.id} className="flex-1"><NavLink to={s.path} className={({ isActive }) => `${bottomItem} ${isActive ? chosen : ''}`}><Picture name={s.icon} size={27} />{s.label}</NavLink></li>
          ))}
          <li className="flex-1"><button type="button" aria-haspopup="dialog" onClick={() => setMore(true)} className={`${bottomItem} ${inMore ? chosen : ''}`}><Picture name="more" size={27} />More</button></li>
        </ul>
      </nav>

      <Sheet open={more} onClose={() => setMore(false)} title="More">
        <NavLink to="/search" onClick={() => setMore(false)} className="mb-2.5 flex min-h-13 items-center gap-3 rounded-full border border-control px-4 text-muted aria-[current=page]:bg-soft aria-[current=page]:text-ink"><Icon name="search" size={20} />Search everything</NavLink>
        <ul className="grid grid-cols-2 gap-2.5">
          {extra.map((s) => (
            <li key={s.id} className="last:odd:col-span-2">
              <NavLink to={s.path} end onClick={() => setMore(false)} className="flex min-h-14 items-center gap-3 rounded-control bg-bg px-4 aria-[current=page]:bg-soft aria-[current=page]:font-semibold"><Picture name={s.icon} size={30} />{s.label}</NavLink>
            </li>
          ))}
        </ul>
      </Sheet>

      <AddButton hidden={blocked} />
      {!onboarded && <Onboarding hidden={cover} />}
      {cover && <Cover onOpened={() => setCover(false)} />}
      {!blocked && <BloomDay />}
      {!blocked && <Moments />}
      <Toast>{!blocked && <CoinDrop />}</Toast>
    </>
  );
}
