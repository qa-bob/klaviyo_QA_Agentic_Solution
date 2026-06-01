# GitHub Copilot Agent Instructions

## Project Overview
This is a **Playwright + TypeScript** test automation suite for **[klaviyo.com](https://www.klaviyo.com)** — a marketing automation and CDP platform. Tests are structured using the **Page Object Model (POM)** pattern and extended Playwright fixtures.

---

## Architecture

```
klaviyo_QA_Agentic_Solution/
├── tests/           # Test specs grouped by feature area
├── pages/           # Page Object Models (one per page)
├── components/      # Shared UI component objects (navbar, cookie banner, etc.)
├── fixtures/        # Custom Playwright test fixtures (pre-wired page objects)
├── utils/           # Helper functions and test data factories
├── data/            # Static test data (no real credentials)
└── playwright.config.ts
```

---

## How to Write Tests

**Always import `test` and `expect` from `../../fixtures` (not `@playwright/test`)** — this gives you pre-built page objects via dependency injection:

```typescript
import { test, expect } from '../../fixtures';

test('pricing page loads @smoke', async ({ pricingPage }) => {
  await pricingPage.goto();
  await pricingPage.assertPageLoaded();
});
```

### Available Fixtures
| Fixture | Type | Description |
|---|---|---|
| `homePage` | `HomePage` | Klaviyo.com homepage |
| `navigationPage` | `NavigationPage` | Navigation-focused page interactions |
| `signupPage` | `SignupPage` | Signup form page |
| `pricingPage` | `PricingPage` | Pricing page |
| `navbar` | `NavbarComponent` | Shared navbar component |
| `cookieBanner` | `CookieBannerComponent` | Cookie consent banner |
| `footer` | `FooterComponent` | Footer link discovery and section assertions |

---

## Locator Strategy (Preferred Order)
1. `getByRole()` — semantic and resilient
2. `getByLabel()` — for form inputs
3. `getByText()` — for visible text
4. `getByTestId()` — when `data-testid` attributes are available
5. CSS selectors — last resort only

**Never use** XPath, positional selectors like `nth-child`, or implementation-specific class names.

---

## Test Tags
Tag every test with at least one of these tags in both the `describe` block and the test name:

| Tag | When to Use |
|---|---|
| `@smoke` | Critical path, fast, run on every PR/push |
| `@regression` | Broader coverage, run nightly |
| `@auth` | Login/signup/account flows |
| `@destructive` | Creates/modifies real data — non-prod ONLY |

Example:
```typescript
test.describe('Homepage', { tag: '@smoke' }, () => {
  test('hero is visible @smoke', async ({ homePage }) => { ... });
});
```

---

## Prod-Safe vs Destructive Tests

### ✅ Prod-Safe (default)
- Page loads, navigation, element visibility
- Client-side form validation (filling fields, empty submit)
- Link resolution, HTTP status checks
- Layout checks

### 🚫 Destructive (non-prod only)
- Form submissions that create accounts
- API calls that write data
- Anything that changes state in the system

**Destructive tests must be guarded:**
```typescript
test.skip(
  !process.env.BASE_URL || process.env.BASE_URL.includes('klaviyo.com'),
  'Skipping destructive test on production'
);
```

---

## Adding a New Page Object

1. Create `pages/MyNewPage.ts` extending `BasePage`
2. Add a fixture in `fixtures/index.ts`
3. Write tests in `tests/<feature>/my-new-page.spec.ts`

```typescript
// pages/MyNewPage.ts
import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class MyNewPage extends BasePage {
  readonly heading: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { level: 1 });
  }

  async goto() {
    await super.goto('/my-path');
  }

  async assertPageLoaded() {
    await expect(this.heading).toBeVisible();
  }
}
```

---

## Running Tests

```bash
npm test                    # All tests
npm run test:smoke          # Smoke tests only
npm run test:regression     # Regression suite
npm run test:headed         # With browser visible
npm run test:debug          # Debug mode
BASE_URL=https://staging.example.com npm test  # Against staging
```

---

## Common Klaviyo.com Selectors Reference
- Main nav: `getByRole('navigation').first()`
- Logo: `getByRole('navigation').getByRole('link', { name: /klaviyo/i })`
- Cookie banner: `[id*="cookie"], [class*="cookie"]`
- Hero heading: `getByRole('heading', { level: 1 })`
- Footer: `getByRole('contentinfo')`

---

## Key Principles
- **Never hardcode credentials** in test code. Use `process.env` or runtime-generated values from `utils/test-data.ts`.
- **Always dismiss cookie banners** before interacting with page content — `BasePage.dismissCookieBanner()` handles this.
- **Tests must be independent** — no shared state between tests.
- **Prefer stable selectors** — marketing sites change copy often; use role/label selectors when possible.
- **Account for A/B tests and geo-targeting** — don't assert on specific marketing copy unless the test is explicitly about that copy.
