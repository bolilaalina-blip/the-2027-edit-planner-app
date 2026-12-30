import { lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { useStore } from '@/state/store';
import { AppShell } from './AppShell';

const Today = lazy(() => import('@/features/today/Today'));
const Week = lazy(() => import('@/features/week/Week'));
const Month = lazy(() => import('@/features/month/Month'));
const Year = lazy(() => import('@/features/year/Year'));
const Habits = lazy(() => import('@/features/habits/Habits'));
const Wellbeing = lazy(() => import('@/features/wellbeing/Wellbeing'));
const Garden = lazy(() => import('@/features/garden/Garden'));
const Settings = lazy(() => import('@/features/settings/Settings'));
const Money = lazy(() => import('@/features/money/Money'));
const Goals = lazy(() => import('@/features/goals/Goals'));
const SelfCare = lazy(() => import('@/features/care/SelfCare'));
const Home = lazy(() => import('@/features/home/Home'));
const Letters = lazy(() => import('@/features/letters/Letters'));
const Library = lazy(() => import('@/features/library/Library'));
const Search = lazy(() => import('@/features/search/Search'));
const Kit = lazy(() => import('@/features/kit/Kit'));

export function App() {
  const status = useStore((s) => s.status);
  if (status === 'failed') {
    return (
      <div className="dotted grid min-h-dvh place-content-center gap-3 p-6">
        <h1 className="font-display text-3xl">Your planner could not be opened</h1>
        <p className="max-w-[46ch]">Your entries were not changed. Close other tabs with the planner and reload this page.</p>
      </div>
    );
  }
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/today" element={<Today />} />
          <Route path="/day/:date" element={<Today />} />
          <Route path="/week/:date?" element={<Week />} />
          <Route path="/month/:mm?" element={<Month />} />
          <Route path="/year/:view?" element={<Year />} />
          <Route path="/habits/:view?" element={<Habits />} />
          <Route path="/wellbeing" element={<Wellbeing />} />
          <Route path="/self-care" element={<SelfCare />} />
          <Route path="/home" element={<Home />} />
          <Route path="/letters" element={<Letters />} />
          <Route path="/garden/:view?" element={<Garden />} />
          <Route path="/search" element={<Search />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/kit" element={<Kit />} />
          <Route path="/money/:view?" element={<Money />} />
          <Route path="/goals/:view?/:id?" element={<Goals />} />
          <Route path="/library/:view?/:id?" element={<Library />} />
          <Route path="*" element={<Navigate to="/today" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
