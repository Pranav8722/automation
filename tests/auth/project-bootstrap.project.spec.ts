import { test } from '@playwright/test'
import {
  getProjectTestConfig,
  hasProjectCredentials,
  loginAndVerifyProject,
} from '../support/project-auth'

test('login renders the application selected by bootstrap', async ({ page }, testInfo) => {
  const config = getProjectTestConfig(testInfo)

  test.skip(
    !hasProjectCredentials(config),
    `Set the ${config.project} QA credentials in .env.e2e.local`,
  )

  await loginAndVerifyProject(page, config)
})
