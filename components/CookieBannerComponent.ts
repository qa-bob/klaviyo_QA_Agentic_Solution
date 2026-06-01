import { Page, Locator, expect } from '@playwright/test';

/**
 * CookieBannerComponent handles the GDPR/cookie consent overlay
 * that can appear on any page and block interactions.
 */
export class CookieBannerComponent {
  readonly page: Page;
  readonly banner: Locator;
  readonly acceptBtn: Locator;
  readonly rejectBtn: Locator;
  readonly manageBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.banner = page.locator('[id*="cookie"], [class*="cookie"], [id*="consent"], [class*="consent"]').first();
    this.acceptBtn = page.getByRole('button', { name: /accept all|accept cookies|allow all/i });
    this.rejectBtn = page.getByRole('button', { name: /reject all|decline|reject/i });
    this.manageBtn = page.getByRole('button', { name: /manage|customize|preferences/i });
  }

  async isVisible() {
    return this.banner.isVisible({ timeout: 3_000 }).catch(() => false);
  }

  async accept() {
    if (await this.isVisible()) {
      await this.acceptBtn.click();
      await this.banner.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => null);
    }
  }

  async reject() {
    if (await this.isVisible()) {
      await this.rejectBtn.click();
      await this.banner.waitFor({ state: 'hidden', timeout: 5_000 }).catch(() => null);
    }
  }
}
