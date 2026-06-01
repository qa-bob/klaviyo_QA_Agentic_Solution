import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * SignupPage covers client-side validation and form rendering only.
 * Do NOT submit real signup forms against production — use @destructive tag
 * and run against a non-production environment only.
 */
export class SignupPage extends BasePage {
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly companyInput: Locator;
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly submitBtn: Locator;
  readonly errorMessage: Locator;
  readonly signupForm: Locator;
  readonly termsCheckbox: Locator;

  constructor(page: Page) {
    super(page);
    this.signupForm = page.getByRole('form').or(page.locator('form')).first();
    this.emailInput = page.getByLabel(/email/i).or(page.getByPlaceholder(/email/i)).first();
    this.passwordInput = page.getByLabel(/password/i).first();
    this.companyInput = page.getByLabel(/company|business/i).or(page.getByPlaceholder(/company|business/i)).first();
    this.firstNameInput = page.getByLabel(/first name/i).first();
    this.lastNameInput = page.getByLabel(/last name/i).first();
    this.submitBtn = page.getByRole('button', { name: /sign up|get started|create account|submit/i }).first();
    this.errorMessage = page.getByRole('alert').or(page.locator('[data-testid="error-message"]'));
    this.termsCheckbox = page.getByRole('checkbox', { name: /terms|privacy/i });
  }

  async goto() {
    await super.goto('/signup');
    await this.page.waitForLoadState('domcontentloaded');
  }

  async fillEmail(email: string) {
    await this.emailInput.fill(email);
  }

  async fillPassword(password: string) {
    await this.passwordInput.fill(password);
  }

  async fillCompany(company: string) {
    await this.companyInput.fill(company);
  }

  async fillFirstName(name: string) {
    await this.firstNameInput.fill(name);
  }

  async fillLastName(name: string) {
    await this.lastNameInput.fill(name);
  }

  async assertFormVisible() {
    await expect(this.emailInput).toBeVisible();
    await expect(this.submitBtn).toBeVisible();
  }

  async assertValidationError() {
    await this.submitBtn.click();
    await expect(this.errorMessage.or(this.page.getByText(/required|invalid|please/i).first())).toBeVisible();
  }
}
