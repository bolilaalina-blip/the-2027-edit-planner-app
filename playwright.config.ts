import { defineConfig } from '@playwright/test';

/** Flows in a real browser against the built planner: npm run build && npm run e2e */
export default defineConfig({
  testDir: 'e2e',
  outputDir: 'node_modules/.cache/e2e',
  fullyParallel: true,
  timeout: 30_000,
  use: { baseURL: 'http://localhost:4327/', viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' },
  webServer: { command: 'npx vite preview --port 4327 --strictPort', port: 4327 },
});
