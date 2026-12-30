import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/libre-bodoni/wght.css';
import '@fontsource-variable/libre-bodoni/wght-italic.css';
import '@fontsource-variable/outfit/wght.css';
import '@fontsource/pinyon-script/latin-400.css';
import '@fontsource/mali/latin-700.css';
import '@fontsource/mali/latin-ext-700.css';
import './styles/index.css';
import { App } from './app/App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { openingFor } from './features/cover/opening';
import { startApp } from './state/app';
import { start, useStore } from './state/store';
import { setCover } from './state/ui';

// Straight to Today: a redirect after the first picture would close a menu that was opened quickly.
if (/^#?\/?$/.test(location.hash)) history.replaceState(null, '', '#/today');
startApp();
void start().then(() => {
  if (useStore.getState().status === 'ready') setCover(openingFor(useStore.getState().data.settings));
  createRoot(document.getElementById('root')!).render(<StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>);
});
