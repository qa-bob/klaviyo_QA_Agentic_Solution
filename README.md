# klaviyo QA Agentic Solution

A **Playwright + TypeScript** test automation suite for [klaviyo.com](https://www.klaviyo.com), designed to work with **GitHub Copilot Agents** for AI-assisted test generation and maintenance.

## Stack

- **[Playwright](https://playwright.dev/)** — end-to-end browser testing
- **TypeScript** — type-safe test code
- **Page Object Model** — maintainable test architecture
- **GitHub Copilot Agents** — AI-assisted test writing via `.github/copilot-instructions.md`
- **GitHub Actions** — CI smoke tests on PRs, nightly regression

## Project Structure

```
├── tests/
│   ├── smoke/          # @smoke — critical path, fast, runs on every PR
│   ├── navigation/     # @regression — nav and routing tests
│   ├── auth/           # @auth — signup/login form tests
│   └── features/       # @regression — feature-specific tests (pricing, etc.)
├── pages/              # Page Object Models
├── components/         # Shared UI components (navbar, cookie banner)
├── fixtures/           # Custom Playwright fixtures (pre-wired page objects)
├── utils/              # Helpers and test data factories
├── data/               # Static test data (no credentials)
├── playwright.config.ts
└── .github/
    ├── copilot-instructions.md   # Copilot agent instructions for this repo
    └── workflows/
        ├── playwright.yml         # CI: smoke on PR, regression nightly
        └── copilot-setup-steps.yml  # Cloud agent environment setup
```

## Setup

**Prerequisites:** Node.js 18+

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install --with-deps chromium

# Copy environment config
cp .env.example .env
```

## Running Tests

```bash
# All tests
npm test

# Smoke tests only (fastest, runs on every PR)
npm run test:smoke

# Regression suite (full coverage, runs nightly)
npm run test:regression

# Headed mode (watch tests run)
npm run test:headed

# Debug mode (step through tests)
npm run test:debug

# Interactive UI mode
npm run test:ui

# Specific browser
npm run test:chromium
npm run test:firefox
npm run test:webkit

# Against a specific environment
BASE_URL=https://staging.example.com npm test

# View last HTML report
npm run report
```

## Test Tags

| Tag | Description | When it Runs |
|---|---|---|
| `@smoke` | Critical path checks | Every PR/push |
| `@regression` | Full coverage suite | Nightly scheduled run |
| `@auth` | Auth/signup form tests | Nightly |
| `@destructive` | Creates real data — non-prod only | Manual, non-prod `BASE_URL` only |

## Writing New Tests

Import from `fixtures` to get pre-built page objects:

```typescript
import { test, expect } from '../../fixtures';

test.describe('My Feature', { tag: '@regression' }, () => {
  test('my feature works @regression', async ({ homePage, navbar }) => {
    await homePage.goto();
    await navbar.assertVisible();
  });
});
```

See `.github/copilot-instructions.md` for the full guide used by Copilot agents.

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `BASE_URL` | `https://www.klaviyo.com` | Target environment |
| `CI` | — | Set automatically by GitHub Actions |

See `.env.example` for all available variables.

## CI/CD

- **Pull Requests & Pushes** → Chromium smoke tests (`@smoke`)
- **Nightly Schedule** → Multi-browser regression (`@regression`) across Chromium, Firefox, WebKit
- **Manual `workflow_dispatch`** → Choose tag, URL, and browser

Test artifacts (HTML reports, traces, screenshots) are uploaded to GitHub Actions for 14–30 days.

## Prod-Safe Test Policy

Tests against `www.klaviyo.com` are **read-only by default**. No form submissions create real accounts. Destructive tests (`@destructive`) are automatically skipped when `BASE_URL` is the production URL.
