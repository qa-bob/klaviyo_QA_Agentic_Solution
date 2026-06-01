import { Page, Locator, expect } from '@playwright/test';

/**
 * NavbarComponent wraps the primary site navigation.
 * Handles both desktop and mobile nav states.
 */
export class NavbarComponent {
  readonly page: Page;
  readonly nav: Locator;
  readonly logo: Locator;
  readonly pricingLink: Locator;
  readonly signInLink: Locator;
  readonly getStartedLink: Locator;
  readonly mobileMenuBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nav = page.getByRole('navigation').first();
    this.logo = page.getByRole('navigation').getByRole('link', { name: /klaviyo/i }).first();
    this.pricingLink = page.getByRole('navigation').getByRole('link', { name: /pricing/i });
    this.signInLink = page.getByRole('navigation').getByRole('link', { name: /log in|sign in/i });
    this.getStartedLink = page.locator('header')
      .getByRole('link', { name: /sign up|get started/i })
      .or(page.locator('header').getByRole('button', { name: /sign up|get started/i }))
      .first();
    this.mobileMenuBtn = page.getByRole('button', { name: /menu|open navigation/i });
  }

  async assertVisible() {
    await expect(this.nav).toBeVisible();
    await expect(this.logo).toBeVisible();
  }

  async clickLogo() {
    await this.logo.click();
    await this.page.waitForURL(/\/$|\/?(\?.*)?$/);
  }

  async clickPricing() {
    await this.pricingLink.click();
    await this.page.waitForURL(/pricing/);
  }

  async clickSignIn() {
    await this.signInLink.click();
    await this.page.waitForURL(/login|signin|account/);
  }

  async openMobileMenu() {
    await this.mobileMenuBtn.click();
  }
}
