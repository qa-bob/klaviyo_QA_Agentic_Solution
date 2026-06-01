import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class PricingPage extends BasePage {
  readonly pageHeading: Locator;
  readonly pricingTiers: Locator;
  readonly emailTier: Locator;
  readonly smsTier: Locator;
  readonly cdpTier: Locator;
  readonly getStartedBtns: Locator;
  readonly contactSalesBtn: Locator;
  readonly faqSection: Locator;
  readonly monthlyToggle: Locator;
  readonly annualToggle: Locator;
  readonly channelTabs: Locator;

  constructor(page: Page) {
    super(page);
    this.pageHeading = page.getByRole('heading', { level: 1 });
    this.pricingTiers = page.locator('[data-testid="pricing-tier"]').or(page.locator('.pricing-tier, [class*="pricing"]'));
    this.emailTier = page.getByText(/email/i, { exact: false }).first();
    this.smsTier = page.getByText(/sms/i, { exact: false }).first();
    this.cdpTier = page.getByText(/cdp|customer data/i, { exact: false }).first();
    this.getStartedBtns = page.getByRole('link', { name: /get started|sign up/i });
    this.contactSalesBtn = page.getByRole('link', { name: /contact us|get a demo|talk to sales|contact sales/i }).first();
    this.faqSection = page.getByRole('region', { name: /faq|frequently asked/i })
      .or(page.locator('section').filter({ hasText: /frequently asked/i }));
    this.monthlyToggle = page.getByRole('radio', { name: /monthly/i }).or(page.getByText(/monthly/i));
    this.annualToggle = page.getByRole('radio', { name: /annual/i }).or(page.getByText(/annual/i));
    this.channelTabs = page.getByRole('tab');
  }

  async goto() {
    await super.goto('/pricing');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async assertPageLoaded() {
    await expect(this.page).toHaveURL(/pricing/);
    await expect(this.pageHeading).toBeVisible();
  }

  async assertGetStartedButtonsVisible() {
    await expect(this.getStartedBtns.first()).toBeVisible();
  }

  async assertFAQVisible() {
    await this.faqSection.scrollIntoViewIfNeeded();
    await expect(this.faqSection).toBeVisible();
  }

  async switchToMonthly() {
    await this.monthlyToggle.first().click();
  }

  async switchToAnnual() {
    await this.annualToggle.first().click();
  }
}
