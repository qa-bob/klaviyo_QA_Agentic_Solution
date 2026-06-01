# Klaviyo QA Agentic Solution

A **Playwright + TypeScript** end-to-end test automation suite for [klaviyo.com](https://www.klaviyo.com), built to work hand-in-hand with **GitHub Copilot Agents** for AI-assisted test generation, maintenance, and expansion.

---

## What Is This Project?

This repo is a quality assurance (QA) automation framework that:

1. **Tests the Klaviyo marketing website** (`www.klaviyo.com`) using real browser automation — verifying that pages load, navigation works, forms behave correctly, footer links resolve, and more.
2. **Integrates with GitHub Copilot Agents** so that AI can read the codebase, understand its conventions, and write or extend tests autonomously — guided by `.github/copilot-instructions.md`.
3. **Runs in CI/CD** via GitHub Actions on every pull request (smoke tests) and on a nightly schedule (full regression across multiple browsers).

The goal is a living test suite that grows with the site — where both human engineers and Copilot Agents can confidently add coverage without needing to understand the full codebase from scratch.

---

## How It Works

### Architecture: Page Object Model (POM)

Tests never interact with the browser directly. Instead, they use **Page Objects** and **Components** — TypeScript classes that wrap Playwright locators and actions for a specific page or UI region. This means:

- Selectors live in one place; if the site changes, you fix it once.
- Tests read like plain English: `await pricingPage.assertPageLoaded()`.
- Copilot Agents can find and reuse existing locators rather than inventing new ones.

```
Browser ← Playwright ← Test ← Fixture (Page Object / Component)
```

### Fixtures: Dependency Injection for Page Objects

Every page object is pre-wired as a [Playwright fixture](https://playwright.dev/docs/test-fixtures) in `fixtures/index.ts`. Tests declare what they need and receive it automatically:

```typescript
import { test, expect } from '../../fixtures';

test('pricing page loads', async ({ pricingPage }) => {
  await pricingPage.goto();
  await pricingPage.assertPageLoaded();
});
```

No manual `new PricingPage(page)` — fixtures handle construction and cleanup.

### Prod-Safe by Default

All tests run against the live `www.klaviyo.com` production site. To protect against accidental data creation:

- **No real form submissions** are made in default tests — only client-side validation is tested.
- **`@destructive` tests** (e.g., actually creating an account) are automatically **skipped** unless `BASE_URL` is set to a non-production environment.
- Tests are **read-only**: page loads, link checks, element visibility.

### GitHub Copilot Agents

`.github/copilot-instructions.md` teaches Copilot the repo's conventions:
- Which fixture to use for which page
- Preferred locator strategy (`getByRole` > `getByLabel` > `getByText`)
- Tagging rules (`@smoke`, `@regression`, `@destructive`)
- What's prod-safe vs. what requires a non-prod environment
- How to add a new Page Object from scratch

`.github/workflows/copilot-setup-steps.yml` pre-installs Node and Playwright browsers in the Copilot cloud agent environment so agents can run tests as part of their workflow.

---

## Project Structure

```
klaviyo_QA_Agentic_Solution/
│
├── tests/                          # Test specs, grouped by area
│   ├── smoke/                      # @smoke — runs on every PR (fast, critical path)
│   │   └── homepage.spec.ts
│   ├── navigation/                 # Nav, routing, and footer link tests
│   │   ├── nav.spec.ts
│   │   └── footer.spec.ts
│   ├── auth/                       # Signup/login form validation
│   │   └── signup.spec.ts
│   └── features/                   # Feature-specific page tests
│       └── pricing.spec.ts
│
├── pages/                          # Page Object Models (one class per page)
│   ├── BasePage.ts                 # Shared: goto, cookie banner, waitForLoad
│   ├── HomePage.ts
│   ├── NavigationPage.ts
│   ├── SignupPage.ts
│   └── PricingPage.ts
│
├── components/                     # Shared UI component objects
│   ├── NavbarComponent.ts          # Primary site navigation
│   ├── CookieBannerComponent.ts    # GDPR/cookie consent overlay
│   └── FooterComponent.ts          # Footer link discovery + section assertions
│
├── fixtures/
│   └── index.ts                    # All page objects wired as Playwright fixtures
│
├── utils/
│   ├── helpers.ts                  # scroll, retry, URL utils, test email generator
│   └── test-data.ts                # Runtime data factories, PATHS constants
│
├── data/                           # Static test data (no real credentials ever)
│
├── playwright.config.ts            # Browsers, timeouts, reporters, BASE_URL
├── tsconfig.json
├── package.json
│
└── .github/
    ├── copilot-instructions.md     # ← Copilot Agent guide for this repo
    └── workflows/
        ├── playwright.yml          # CI: smoke on PR, regression nightly
        └── copilot-setup-steps.yml # Copilot cloud agent environment setup
```

---

## Quickstart for New Users

### Prerequisites

- **Node.js 18+** — [download here](https://nodejs.org/)
- **Git**
- A terminal (bash, zsh, PowerShell)

### 1. Clone and install

```bash
git clone https://github.com/qa-bob/klaviyo_QA_Agentic_Solution.git
cd klaviyo_QA_Agentic_Solution
npm install
```

### 2. Install browser binaries

```bash
# Install Chromium (minimum required for local dev)
npx playwright install --with-deps chromium

# Or install all browsers for full regression
npx playwright install --with-deps
```

### 3. Configure environment

```bash
cp .env.example .env
# .env is gitignored — safe to edit locally
```

The only required variable is `BASE_URL`, which defaults to `https://www.klaviyo.com` if not set.

### 4. Run your first test

```bash
# Run the smoke suite (fastest, ~30 seconds)
npm run test:smoke

# Open the HTML report
npm run report
```

### 5. Watch tests run visually (optional)

```bash
# Headed mode — browser window opens
npm run test:headed

# Interactive Playwright UI — pick and replay individual tests
npm run test:ui
```

---

## Running Tests

| Command | What It Does |
|---|---|
| `npm test` | Run all tests (Chromium) |
| `npm run test:smoke` | `@smoke` tagged tests only — fastest |
| `npm run test:regression` | `@regression` tagged tests only |
| `npm run test:headed` | All tests with visible browser window |
| `npm run test:debug` | Step-through debugger |
| `npm run test:ui` | Playwright interactive UI |
| `npm run test:chromium` | Chromium only |
| `npm run test:firefox` | Firefox only |
| `npm run test:webkit` | WebKit/Safari only |
| `npm run report` | Open last HTML test report |
| `npm run type-check` | TypeScript type validation |
| `npm run lint` | ESLint |

**Target a different environment:**
```bash
BASE_URL=https://staging.example.com npm test
```

---

## Test Tags

Every test is tagged so CI can run the right subset:

| Tag | When It Runs | Purpose |
|---|---|---|
| `@smoke` | Every PR and push | Critical path — must always pass |
| `@regression` | Nightly scheduled run | Full coverage across all pages |
| `@auth` | Nightly | Signup/login form behavior |
| `@destructive` | Manual only, non-prod `BASE_URL` | Creates real data — **auto-skipped on production** |

---

## Writing Your First Test

### Step 1 — Create the spec file

Add a file under the appropriate `tests/` subfolder:

```
tests/features/my-new-feature.spec.ts
```

### Step 2 — Import from fixtures (not @playwright/test)

```typescript
import { test, expect } from '../../fixtures';
```

### Step 3 — Write the test using pre-built page objects

```typescript
test.describe('My Feature', { tag: '@regression' }, () => {
  test('feature page loads @regression', async ({ page }) => {
    const res = await page.goto('/my-feature');
    expect(res?.status()).toBe(200);
    await expect(page).toHaveTitle(/my feature/i);
  });
});
```

### Step 4 — Use an existing Page Object or create a new one

```typescript
// Using an existing fixture
test('pricing CTA is visible @smoke', async ({ pricingPage }) => {
  await pricingPage.goto();
  await pricingPage.assertGetStartedButtonsVisible();
});
```

To add a **new page**, create `pages/MyPage.ts` extending `BasePage`, add a fixture in `fixtures/index.ts`, then use it in tests. See `.github/copilot-instructions.md` for the full pattern.

### Available Fixtures

| Fixture | Page / Component |
|---|---|
| `homePage` | `HomePage` — klaviyo.com homepage |
| `navigationPage` | `NavigationPage` — navigation interactions |
| `signupPage` | `SignupPage` — signup form |
| `pricingPage` | `PricingPage` — pricing page |
| `navbar` | `NavbarComponent` — primary nav bar |
| `cookieBanner` | `CookieBannerComponent` — GDPR consent overlay |
| `footer` | `FooterComponent` — footer link discovery & assertions |

---

## Using GitHub Copilot to Write Tests

With Copilot Agents enabled on this repo, you can open a Copilot chat and ask:

> *"Write a regression test for the /about-us page that checks the page title and that the main heading is visible."*

Copilot will read `.github/copilot-instructions.md` and generate a test that:
- Imports from `fixtures`
- Uses `getByRole` locators
- Applies the correct `@regression` tag
- Follows the prod-safe policy

You can also use the **Copilot coding agent** (cloud agent) to implement entire test files autonomously — the `copilot-setup-steps.yml` workflow pre-installs all dependencies so it can run tests as part of its session.

---

## CI/CD

| Trigger | Tests Run | Browsers |
|---|---|---|
| Pull request / push to `main` or `develop` | `@smoke` | Chromium |
| Nightly schedule (2 AM UTC) | `@regression` | Chromium, Firefox, WebKit |
| Manual `workflow_dispatch` | Configurable tag + browser | Your choice |

**Artifacts** (HTML reports, traces, failure screenshots) are uploaded to GitHub Actions and retained for 14–30 days.

---

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `BASE_URL` | `https://www.klaviyo.com` | Target site URL |
| `CI` | *(set by GitHub Actions)* | Enables retries, `forbidOnly`, GitHub reporter |

See `.env.example` for all variables. **Never commit `.env` or real credentials.**

---

## Prod-Safe Policy

| Allowed on production | Not allowed on production |
|---|---|
| Page load checks | Form submissions that create accounts |
| Navigation and link verification | API calls that write data |
| Element visibility assertions | Any test tagged `@destructive` |
| Client-side form validation | |

`@destructive` tests guard themselves automatically:
```typescript
test.skip(
  !process.env.BASE_URL || process.env.BASE_URL.includes('klaviyo.com'),
  'Skipping destructive test on production'
);
```

---

## Contributing

1. Branch from `main`
2. Add or update tests following the patterns in this README and `.github/copilot-instructions.md`
3. Run `npm run type-check && npm run test:smoke` before opening a PR
4. Tag your tests appropriately (`@smoke`, `@regression`, etc.)
5. PR smoke tests must pass before merging
