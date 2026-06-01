import { test, expect } from '../../fixtures';

/**
 * @smoke
 * Homepage smoke tests — verify the page loads correctly with key elements visible.
 * These are prod-safe: read-only, no form submissions, no account creation.
 */
test.describe('Homepage - Smoke', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('page loads with correct title @smoke', async ({ page }) => {
    await expect(page).toHaveTitle(/klaviyo/i);
  });

  test('hero heading is visible @smoke', async ({ homePage }) => {
    await expect(homePage.heroHeading).toBeVisible();
  });

  test('navigation bar is visible @smoke', async ({ homePage }) => {
    await expect(homePage.navBar).toBeVisible();
  });

  test('primary CTA button is visible @smoke', async ({ homePage }) => {
    await homePage.assertCTAsVisible();
  });

  test('sign in link is visible @smoke', async ({ homePage }) => {
    await expect(homePage.signInLink).toBeVisible();
  });

  test('page returns HTTP 200 @smoke', async ({ page }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
  });

  test('page has no console errors @smoke', async ({ page, homePage }) => {
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    await homePage.goto();
    // Filter out known third-party errors
    const criticalErrors = errors.filter(
      (e) =>
        !e.includes('favicon') &&
        !e.includes('analytics') &&
        !e.includes('third-party') &&
        !e.toLowerCase().includes('optimizely') &&
        !e.toLowerCase().includes('segment') &&
        !e.toLowerCase().includes('intercom') &&
        !e.toLowerCase().includes('sandboxed') &&
        !e.toLowerCase().includes('about:blank')
    );
    expect(criticalErrors).toHaveLength(0);
  });
});
