# Roofing CRM Automation

Playwright end-to-end tests for the Roofing CRM frontend.

## Prerequisites

- Node.js and npm
- The frontend repository at `C:\Users\Axis3\Roofing_CRM_FrontEnd`
- Valid frontend/Auth0 environment configuration in that repository
- One fully onboarded QA user for each product project that will be tested

## First-time setup

```powershell
Copy-Item .env.example .env.e2e.local
npm install
npx playwright install chromium
```

Update `.env.e2e.local` with dedicated QA Auth0 accounts. The backend bootstrap response for each account must return its expected project type. Never commit this file.

## Run tests

Run the logged-out smoke test without credentials:

```powershell
npm run test:smoke
```

Run one product project:

```powershell
npm run test:roofing
npm run test:medical
npm run test:nextgen
```

Run all configured projects:

```powershell
npm test
```

Playwright automatically starts the frontend at `http://localhost:3000`. If it is already running, Playwright reuses it. A product-project test is skipped when its credentials are not configured.

Each product test verifies that `/Users/bootstrap` returns the expected project type. `96meridian` and `medical` are both treated as the medical project, matching the frontend behavior.

Useful commands:

```powershell
npm run test:headed -- --project=roofing
npm run test:ui
npm run report
```
