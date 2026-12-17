import { defineConfig, devices } from '@playwright/test';

const apps = [
  { name: 'cliente', port: 3000 },
  { name: 'organizador', port: 3001 },
  { name: 'admin', port: 3002 },
  { name: 'checkin', port: 3003 },
];

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  projects: apps.map((app) => ({
    name: app.name,
    testMatch: `${app.name}.spec.ts`,
    use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${app.port}` },
  })),
});
