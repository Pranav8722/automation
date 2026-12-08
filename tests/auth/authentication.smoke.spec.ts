import { expect, test } from '@playwright/test'

test('protected route redirects a logged-out user to Auth0', async ({ page }) => {
  await page.goto('/dashboard')

  await page.waitForURL(/https:\/\/[^/]*auth0\.com\/u\/login(?:\?|$)/, {
    timeout: 30_000,
  })
  await expect(page).toHaveURL(/https:\/\/[^/]*auth0\.com\/u\/login(?:\?|$)/)
})
