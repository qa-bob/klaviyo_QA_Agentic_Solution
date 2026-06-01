import { test, expect } from '../../fixtures';
import { PATHS } from '../../utils/test-data';

/**
 * @regression
 * Navigation tests — verify links work, pages resolve, and nav structure is correct.
 * These are prod-safe: read-only navigation checks.
 */
test.describe('Navigation', { tag: '@regression' }, () => {
  test.beforeEach(async ({ homePage }) => {
    await homePage.goto();
  });

  test('navbar is visible on homepage @regression', async ({ navbar }) => {
    await navbar.assertVisible();
  });

  test('logo links back to homepage @regression', async ({ navbar, page }) => {
    await page.goto(PATHS.PRICING);
    await navbar.clickLogo();
    await expect(page).toHaveURL(/\/$|\/?(\?.*)?$/);
  });

  test('pricing link navigates to pricing page @regression', async ({ navbar, page }) => {
    await navbar.clickPricing();
    await expect(page).toHaveURL(/pricing/);
    await expect(page).toHaveTitle(/pricing/i);
  });

  test('get started link is visible in nav @regression', async ({ navbar }) => {
    await expect(navbar.getStartedLink).toBeVisible();
  });

  test('sign in link is visible in nav @regression', async ({ navbar }) => {
    await expect(navbar.signInLink).toBeVisible();
  });

  test('sign in link navigates to login page @regression', async ({ navbar, page }) => {
    await navbar.clickSignIn();
    await expect(page).toHaveURL(/login|signin|account\.klaviyo\.com/);
  });

  test('all main nav pages return 200 @regression', async ({ page }) => {
    const paths = [PATHS.HOME, PATHS.PRICING, PATHS.BLOG, PATHS.ABOUT];
    for (const path of paths) {
      const res = await page.goto(path);
      expect(res?.status(), `Expected 200 for ${path}`).toBe(200);
    }
  });

  test('footer is visible on homepage @regression', async ({ page }) => {
    await page.goto(PATHS.HOME);
    const footer = page.getByRole('contentinfo');
    await footer.scrollIntoViewIfNeeded();
    await expect(footer).toBeVisible();
  });
});
