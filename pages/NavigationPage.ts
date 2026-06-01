import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class NavigationPage extends BasePage {
  readonly mainNav: Locator;
  readonly productsMenu: Locator;
  readonly featuresMenu: Locator;
  readonly pricingLink: Locator;
  readonly resourcesMenu: Locator;
  readonly customersLink: Locator;
  readonly mobileMenuBtn: Locator;

  constructor(page: Page) {
    super(page);
    this.mainNav = page.getByRole('navigation').first();
    this.productsMenu = page.getByRole('navigation').getByRole('button', { name: /products/i });
    this.pricingLink = page.getByRole('navigation').getByRole('link', { name: /pricing/i });
    this.resourcesMenu = page.getByRole('navigation').getByRole('button', { name: /resources/i });
    this.customersLink = page.getByRole('navigation').getByRole('link', { name: /customers/i });
    this.mobileMenuBtn = page.getByRole('button', { name: /menu|open menu|hamburger/i });
    this.featuresMenu = page.getByRole('navigation').getByRole('button', { name: /features/i });
  }

  async openProductsMenu() {
    await this.productsMenu.click();
    await this.page.waitForTimeout(300);
  }

  async navigateToPricing() {
    await this.pricingLink.click();
    await this.page.waitForURL(/pricing/);
  }

  async navigateToCustomers() {
    await this.customersLink.click();
    await this.page.waitForURL(/customers/);
  }

  async assertNavVisible() {
    await expect(this.mainNav).toBeVisible();
  }

  async assertNavLinks() {
    await expect(this.pricingLink).toBeVisible();
  }
}
