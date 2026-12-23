import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/bodoni-moda/opsz.css';
import '@fontsource/cormorant-garamond/400-italic.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource-variable/dm-sans/wght.css';
import '@fontsource/caveat/400.css';
import './styles/index.css';
import { App } from './app/App';
import { startPrefs } from './app/prefs';

startPrefs();
createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
