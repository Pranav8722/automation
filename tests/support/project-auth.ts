import { expect, type Page, type TestInfo } from '@playwright/test'

export type ProductProject = 'roofing' | 'medical' | 'nextgen'

export interface ProjectTestConfig {
  project: ProductProject
  email: string | undefined
  password: string | undefined
}

const projectCredentials: Record<
  ProductProject,
  { email: string | undefined; password: string | undefined }
> = {
  roofing: {
    email: process.env.E2E_ROOFING_EMAIL,
    password: process.env.E2E_ROOFING_PASSWORD,
  },
  medical: {
    email: process.env.E2E_MEDICAL_EMAIL,
    password: process.env.E2E_MEDICAL_PASSWORD,
  },
  nextgen: {
    email: process.env.E2E_NEXTGEN_EMAIL,
    password: process.env.E2E_NEXTGEN_PASSWORD,
  },
}

function normalizeProjectType(projectType: unknown): ProductProject | 'unknown' {
  const normalized = String(projectType ?? '').trim().toLowerCase()

  if (normalized === 'roofing') return 'roofing'
  if (normalized === 'nextgen') return 'nextgen'
  if (normalized === 'medical' || normalized === '96meridian') return 'medical'
  return 'unknown'
}

export function getProjectTestConfig(testInfo: TestInfo): ProjectTestConfig {
  const projectName = testInfo.project.name

  if (!(projectName in projectCredentials)) {
    throw new Error(`Unsupported Playwright project: ${projectName}`)
  }

  const project = projectName as ProductProject
  return { project, ...projectCredentials[project] }
}

export function hasProjectCredentials(config: ProjectTestConfig): boolean {
  return Boolean(config.email && config.password)
}

export async function loginAndVerifyProject(
  page: Page,
  config: ProjectTestConfig,
): Promise<void> {
  await page.goto('/login')
  await page.waitForURL(/https:\/\/[^/]*auth0\.com\/u\/login(?:\?|$)/, {
    timeout: 30_000,
  })

  await page.getByLabel(/email address|email/i).fill(config.email!)
  await page.locator('input[name="password"]').fill(config.password!)

  const bootstrapResponsePromise = page.waitForResponse(
    (response) =>
      response.request().method() === 'GET' &&
      new URL(response.url()).pathname.toLowerCase().endsWith('/users/bootstrap'),
    { timeout: 30_000 },
  )

  await page
    .getByRole('button', { name: /continue|log in|sign in/i })
    .click()

  const bootstrapResponse = await bootstrapResponsePromise
  expect(bootstrapResponse.ok()).toBeTruthy()

  const bootstrap = (await bootstrapResponse.json()) as { projectType?: unknown }
  expect(normalizeProjectType(bootstrap.projectType)).toBe(config.project)

  const expectedLandingRoute =
    config.project === 'nextgen'
      ? /\/leads(?:[/?#]|$)/
      : /\/dashboard(?:[/?#]|$)/

  await expect(page).toHaveURL(expectedLandingRoute, { timeout: 30_000 })
}
