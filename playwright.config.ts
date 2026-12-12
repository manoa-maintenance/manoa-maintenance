import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Directory containing tests
  testDir: './tests',

  // Allow parallel testing
  fullyParallel: true,

  // Prevent test.only in CI
  forbidOnly: !!process.env.CI,

  // Retry failed tests once
  retries: 1,

  // Limit workers to prevent server overload
  workers: process.env.CI ? 1 : 4,

  // Increase assertion timeout
  expect: {
    timeout: 10000,
  },

  // Generate HTML reports
  reporter: 'html',

  // Shared browser settings
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },

  // Browser configurations
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
  ],

  // Start the application before testing
  webServer: {
    command: 'npm run start',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
});
