import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { offline } from './build/offline.ts';
import pkg from './package.json' with { type: 'json' };

export default defineConfig({
  base: './', // relative paths: the build runs from any folder on any static host
  plugins: [react(), tailwindcss(), offline(['./manifest.webmanifest', './icon.svg', './icon-192.png'])],
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});
