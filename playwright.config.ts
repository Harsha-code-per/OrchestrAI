// End-to-end: the production build served by the real server, with the rules agents answering (no API key).
import { defineConfig, devices } from '@playwright/test';

const PORT = 8123;

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: `http://localhost:${String(PORT)}`, trace: 'retain-on-failure' },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    // Keyboard-path tests are tagged @desktop: a phone has no Tab key.
    { name: 'phone', use: { ...devices['Pixel 7'] }, grepInvert: /@desktop/ },
  ],
  webServer: {
    command: 'node dist/server/main.js',
    port: PORT,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(PORT), LOG_LEVEL: 'warn', NODE_ENV: 'production', GEMINI_API_KEY: '' },
  },
});
