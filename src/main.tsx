import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/gloock/400.css';
import '@fontsource-variable/figtree/wght.css';
import './styles/index.css';
import { App } from './app/App';
import { startPrefs } from './app/prefs';

startPrefs();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
