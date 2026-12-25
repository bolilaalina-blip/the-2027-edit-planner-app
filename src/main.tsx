import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/gloock/400.css';
import '@fontsource-variable/figtree/wght.css';
import '@fontsource/caveat/latin-600.css';
import './styles/index.css';
import { App } from './app/App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { startApp } from './state/app';
import { start, useStore } from './state/store';
import { setCover } from './state/ui';

startApp();
void start().then(() => {
  setCover(useStore.getState().status === 'ready' && !useStore.getState().data.settings.onboarded);
  createRoot(document.getElementById('root')!).render(<StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>);
});
