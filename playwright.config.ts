import { availableParallelism } from 'node:os';
import { defineConfig } from '@playwright/test';

/** Uses the Edge or Chrome already on the machine. Set PW_CHANNEL=chrome, or PW_CHANNEL= for Playwright's own Chromium. */
const channel = process.env.PW_CHANNEL ?? 'msedge';

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  workers: Number(process.env.PW_WORKERS ?? Math.max(2, Math.min(5, Math.floor(availableParallelism() / 2)))),
  timeout: 30_000,
  expect: { timeout: 4_000 },
  reporter: 'line',
  use: { baseURL: 'http://127.0.0.1:4188/trails/punggol/', channel: channel || undefined, viewport: { width: 1440, height: 900 }, actionTimeout: 5_000 },
  // Tests the production build, so run `npm run build` first.
  webServer: { command: 'node scripts/serve-subpath.mjs', url: 'http://127.0.0.1:4188/trails/punggol/', reuseExistingServer: true },
});
