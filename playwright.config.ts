import { defineConfig, devices } from '@playwright/test';

try {
  process.loadEnvFile('.env');
} catch {
  // En CI no hay .env.
}

const dbUrl = process.env.TEST_DATABASE_URL || process.env.DATABASE_URL || '';

export default defineConfig({
  testDir: 'tests/e2e',
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:3100',
    trace: 'on-first-retry',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node db/migrate.ts && npm run build && node src/app/server.ts',
    url: 'http://localhost:3100/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
    env: {
      PORT: '3100',
      DATABASE_URL: dbUrl,
      TEST_DATABASE_URL: dbUrl,
    },
  },
});