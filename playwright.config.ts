import { defineConfig, devices } from '@playwright/test'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.e2e.local', quiet: true })

const desktopChrome = { ...devices['Desktop Chrome'] }

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
  ],
  use: {
    baseURL: process.env.E2E_BASE_URL ?? 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  webServer: {
    command: 'npm --prefix ../Roofing_CRM_FrontEnd run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    {
      name: 'smoke',
      testMatch: '**/*.smoke.spec.ts',
      use: desktopChrome,
    },
    {
      name: 'roofing',
      testMatch: '**/*.project.spec.ts',
      use: desktopChrome,
    },
    {
      name: 'medical',
      testMatch: '**/*.project.spec.ts',
      use: desktopChrome,
    },
    {
      name: 'nextgen',
      testMatch: '**/*.project.spec.ts',
      use: desktopChrome,
    },
  ],
})
