import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/libre-bodoni/wght.css';
import '@fontsource-variable/outfit/wght.css';
import '@fontsource/pinyon-script/latin-400.css';
import './styles/index.css';
import { App } from './app/App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { startApp } from './state/app';
import { start, useStore } from './state/store';
import { setCover } from './state/ui';

// Straight to Today: a redirect after the first picture would close a menu that was opened quickly.
if (/^#?\/?$/.test(location.hash)) history.replaceState(null, '', '#/today');
startApp();
void start().then(() => {
  setCover(useStore.getState().status === 'ready' && !useStore.getState().data.settings.onboarded);
  createRoot(document.getElementById('root')!).render(<StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>);
});
