import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for the ServeRest QA suite.
 *
 * Two logical test areas live under `tests/`:
 *   - tests/e2e  → Frontend end-to-end flows (https://front.serverest.dev)
 *   - tests/api  → API scenarios (https://serverest.dev)
 *
 * Reporters:
 *   - list                       → human-friendly console output
 *   - html (default Playwright)  → kept for deep trace/debugging
 *   - ./reporters/dashboard-reporter.js → custom personalized dashboard
 *   - json                       → raw data consumed by the dashboard
 */
export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: { timeout: 10_000 },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/playwright-report', open: 'never' }],
    ['json', { outputFile: 'reports/results.json' }],
    ['./reporters/dashboard-reporter.js', { outputDir: 'reports/dashboard' }],
  ],

  use: {
    actionTimeout: 10_000,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: 'https://serverest.dev',
        extraHTTPHeaders: { 'Content-Type': 'application/json' },
      },
    },
    {
      name: 'e2e',
      testDir: './tests/e2e',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: 'https://front.serverest.dev',
      },
    },
  ],
});
