import { Page, Locator, expect } from '@playwright/test';

/**
 * BasePage provides shared navigation, wait helpers, and cookie-banner
 * dismissal used by all page objects.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async goto(path = '/') {
    await this.page.goto(path);
    await this.dismissCookieBanner();
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('networkidle');
  }

  /** Dismiss cookie/consent banner if present — prevents it from blocking interactions. */
  async dismissCookieBanner() {
    const acceptBtn = this.page.getByRole('button', { name: /accept|accept all|allow all/i });
    if (await acceptBtn.isVisible({ timeout: 3_000 }).catch(() => false)) {
      await acceptBtn.click();
    }
  }

  async getTitle() {
    return this.page.title();
  }

  async getURL() {
    return this.page.url();
  }

  async waitForURL(urlPattern: string | RegExp) {
    await this.page.waitForURL(urlPattern);
  }

  async takeScreenshot(name: string) {
    await this.page.screenshot({ path: `test-results/screenshots/${name}.png`, fullPage: true });
  }
}
