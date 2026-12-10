// @ts-check
const { defineConfig } = require('@playwright/test');

// The game is a single static file, so tests open it straight from disk: no server needed.
module.exports = defineConfig({
  testDir: './tests',
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    viewport: { width: 1400, height: 860 },
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
