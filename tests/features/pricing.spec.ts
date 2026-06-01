import { test, expect } from '../../fixtures';

/**
 * @regression
 * Pricing page tests — verify pricing page loads, tiers are visible, and CTAs work.
 * These are prod-safe: read-only checks.
 */
test.describe('Pricing Page', { tag: '@regression' }, () => {
  test.beforeEach(async ({ pricingPage }) => {
    await pricingPage.goto();
  });

  test('pricing page loads @regression', async ({ pricingPage }) => {
    await pricingPage.assertPageLoaded();
  });

  test('pricing page has correct title @regression', async ({ page }) => {
    await expect(page).toHaveTitle(/pricing/i);
  });

  test('page heading is visible @regression', async ({ pricingPage }) => {
    await expect(pricingPage.pageHeading).toBeVisible();
  });

  test('get started buttons are visible @regression', async ({ pricingPage }) => {
    await pricingPage.assertGetStartedButtonsVisible();
  });

  test('contact sales link is visible @regression', async ({ pricingPage }) => {
    await expect(pricingPage.contactSalesBtn).toBeVisible();
  });

  test('FAQ section is visible @regression', async ({ pricingPage }) => {
    await pricingPage.assertFAQVisible();
  });

  test('pricing page is accessible via nav @regression', async ({ homePage, navbar, page }) => {
    await homePage.goto();
    await navbar.clickPricing();
    await expect(page).toHaveURL(/pricing/);
  });
});
