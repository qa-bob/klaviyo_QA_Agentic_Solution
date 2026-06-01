import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly heroHeading: Locator;
  readonly heroSubheading: Locator;
  readonly primaryCTA: Locator;
  readonly secondaryCTA: Locator;
  readonly navBar: Locator;
  readonly getStartedBtn: Locator;
  readonly signInLink: Locator;

  constructor(page: Page) {
    super(page);
    this.heroHeading = page.getByRole('heading', { level: 1 });
    this.heroSubheading = page.locator('section').first().getByRole('paragraph').first();
    this.navBar = page.getByRole('navigation').first();
    this.primaryCTA = page.getByRole('link', { name: /get started|sign up|start free/i }).first();
    this.secondaryCTA = page.getByRole('link', { name: /get a demo|request a demo/i }).first();
    this.getStartedBtn = page.getByRole('link', { name: /get started/i }).first();
    this.signInLink = page.getByRole('link', { name: /sign in|log in/i }).first();
  }

  async goto() {
    await super.goto('/');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async assertPageLoaded() {
    await expect(this.page).toHaveTitle(/klaviyo/i);
    await expect(this.navBar).toBeVisible();
    await expect(this.heroHeading).toBeVisible();
  }

  async assertCTAsVisible() {
    await expect(this.primaryCTA).toBeVisible();
  }

  async clickGetStarted() {
    await this.getStartedBtn.click();
  }

  async clickSignIn() {
    await this.signInLink.click();
  }
}
