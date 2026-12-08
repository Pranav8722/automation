import { expect, test } from '@playwright/test'
import {
  getProjectTestConfig,
  hasProjectCredentials,
  loginAndVerifyProject,
  type ProductProject,
} from '../support/project-auth'

const expectedColumns: Record<ProductProject, string[]> = {
  roofing: [
    'Contact Name',
    'Address',
    'Contact Info',
    'Assigned To',
    'Status',
    'Actions',
  ],
  medical: [
    'Organization Name',
    'Address',
    'Phone',
    'Contact Person',
    'Provider Speciality',
    'Assigned to',
    'Actions',
  ],
  nextgen: [
    'Organization Name',
    'Address',
    'Phone',
    'Speciality',
    'Assigned to',
    'Status',
    'Actions',
  ],
}

test('Leads tab supports navigation, list controls, and the create form', async ({
  page,
}, testInfo) => {
  test.setTimeout(90_000)

  const config = getProjectTestConfig(testInfo)

  test.skip(
    !hasProjectCredentials(config),
    `Set the ${config.project} QA credentials in .env.e2e.local`,
  )

  await loginAndVerifyProject(page, config)

  const isRoofing = config.project === 'roofing'
  const navigationLabel = isRoofing ? 'Leads' : 'New Leads'
  const pageHeading = isRoofing ? 'Leads' : 'New Leads'
  const createButtonLabel = isRoofing ? 'Add Lead' : 'Create Lead'

  await test.step('navigate using the Leads sidebar tab', async () => {
    if (isRoofing) {
      const closeTasksPanel = page.getByRole('button', { name: 'Close tasks panel' })
      await closeTasksPanel.waitFor({ state: 'visible', timeout: 10_000 })
      await closeTasksPanel.click()
    }

    const leadsNavigationLink = page.locator('a[href="/leads"]')
    await expect(leadsNavigationLink).toContainText(navigationLabel)
    await leadsNavigationLink.click()
    await expect(page).toHaveURL(/\/leads(?:[/?#]|$)/)
    await expect(
      page.getByRole('heading', { name: pageHeading, exact: true }),
    ).toBeVisible()
    await expect(
      page.locator('p:visible', { hasText: 'Manage and track incoming leads' }),
    ).toBeVisible()
  })

  await test.step('load the leads table successfully', async () => {
    await expect(page.getByRole('table')).toBeVisible()
    await expect(page.getByText(/Loaded \d+ out of \d+ leads/)).toBeVisible({
      timeout: 30_000,
    })
    await expect(page.getByText(/Could not load leads/)).toHaveCount(0)
  })

  await test.step('show the correct columns for the bootstrap project', async () => {
    for (const column of expectedColumns[config.project]) {
      await expect(
        page.getByRole('columnheader', { name: column, exact: true }),
      ).toBeVisible()
    }
  })

  await test.step('expand, enter, and clear lead search', async () => {
    await page.getByRole('button', { name: 'Expand search' }).click()
    const searchInput = page.getByPlaceholder('Search the leads')
    await searchInput.fill('playwright-search-check')
    await expect(searchInput).toHaveValue('playwright-search-check')
    await page.getByRole('button', { name: 'Clear search' }).click()
    await expect(searchInput).toHaveValue('')
  })

  await test.step('open and close the create-lead form without saving', async () => {
    await page.getByRole('button', { name: createButtonLabel, exact: true }).click()
    await expect(
      page.getByRole('heading', { name: 'Create a New Lead', exact: true }),
    ).toBeVisible()
    await page.getByRole('button', { name: 'Close create lead' }).click()
    await expect(
      page.getByRole('heading', { name: 'Create a New Lead', exact: true }),
    ).toHaveCount(0)
  })
})
