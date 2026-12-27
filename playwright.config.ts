import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  workers: 1, // база одна на все тесты
  use: { baseURL: 'http://localhost:3100', trace: 'retain-on-failure' },
  webServer: {
    command: 'npm start',
    url: 'http://localhost:3100',
    env: { PORT: '3100', DB_FILE: 'data/test.db', MX_MODE: 'mock', TEST_MODE: '1' },
    reuseExistingServer: false,
  },
});
