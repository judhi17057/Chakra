import { defineConfig, devices } from '@playwright/test';

// Smoke tests run against the production build (npm run build && npm run preview),
// because offline behaviour needs the real service worker.
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60_000,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173/',
    ...devices['Pixel 5'],
    // Pixel 5 profile = small Android phone, touch enabled.
    serviceWorkers: 'allow',
  },
  webServer: {
    command: 'npm run preview',
    url: 'http://localhost:4173/',
    reuseExistingServer: true,
    timeout: 60_000,
  },
});
