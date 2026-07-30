import { defineConfig, devices } from '@playwright/test';

// Assumes the Django backend (+ Postgres/Redis) is already running on
// :8000 with LLM_PROVIDER=mock (no external network needed). Only the
// Vite dev server is managed here since Playwright can't set up Django's
// database dependencies generically.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:8080',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:8080',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});
