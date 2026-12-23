import { lazy } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router';
import { SECTIONS } from '@/data/sections';
import { AppShell } from './AppShell';

const Today = lazy(() => import('@/features/today/Today'));
const Month = lazy(() => import('@/features/month/Month'));
const Settings = lazy(() => import('@/features/settings/Settings'));
const Opener = lazy(() => import('@/features/sections/Opener'));
const Kit = lazy(() => import('@/features/kit/Kit'));

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route path="/today" element={<Today />} />
          <Route path="/month/:mm?" element={<Month />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/kit" element={<Kit />} />
          {SECTIONS.filter((s) => s.contents.length).map((s) => <Route key={s.id} path={`${s.path}/*`} element={<Opener section={s} />} />)}
          <Route path="*" element={<Navigate to="/today" replace />} />
        </Route>
      </Routes>
    </HashRouter>
  );
}
