import { test, expect } from '../../fixtures';
import { INVALID_EMAILS, createSignupFormData } from '../../utils/test-data';

/**
 * @regression
 * Signup form tests — client-side validation only.
 * These are prod-safe: no form submissions are completed.
 *
 * @destructive tests (actual account creation) must only run against
 * a non-production environment via BASE_URL env variable.
 */
test.describe('Signup Page - Form Validation', { tag: '@regression' }, () => {
  test.beforeEach(async ({ signupPage }) => {
    await signupPage.goto();
  });

  test('signup page loads and form is visible @regression', async ({ signupPage }) => {
    await signupPage.assertFormVisible();
  });

  test('signup page has correct URL @regression', async ({ page }) => {
    await expect(page).toHaveURL(/sign-up/);
  });

  test('email field is present and accepts input @regression', async ({ signupPage }) => {
    const data = createSignupFormData();
    await signupPage.fillEmail(data.email);
    await expect(signupPage.emailInput).toHaveValue(data.email);
  });

  test('submit button is visible @regression', async ({ signupPage }) => {
    await expect(signupPage.submitBtn).toBeVisible();
  });

  test('empty form submission triggers validation @regression', async ({ signupPage }) => {
    await signupPage.assertValidationError();
  });

  test('invalid email triggers validation error @regression', async ({ signupPage, page }) => {
    for (const email of INVALID_EMAILS.slice(0, 2)) {
      await signupPage.fillEmail(email);
      await signupPage.submitBtn.click();
      const error = page.getByRole('alert').or(page.getByText(/invalid|required|valid email/i).first());
      await expect(error).toBeVisible({ timeout: 5_000 });
    }
  });
});

/**
 * @destructive
 * Actual form submission tests — only run against non-production environments.
 * Gated by the @destructive tag and skipped unless BASE_URL is set to non-prod.
 */
test.describe('Signup - Account Creation', { tag: '@destructive' }, () => {
  test.skip(
    !process.env.BASE_URL || process.env.BASE_URL.includes('klaviyo.com'),
    'Skipping destructive tests on production. Set BASE_URL to a non-prod environment.'
  );

  test('can complete signup flow @destructive', async ({ signupPage, page }) => {
    const data = createSignupFormData();
    await signupPage.goto();
    await signupPage.fillEmail(data.email);
    await signupPage.fillFirstName(data.firstName);
    await signupPage.fillLastName(data.lastName);
    await signupPage.fillCompany(data.company);
    await signupPage.submitBtn.click();
    await expect(page).not.toHaveURL(/signup/);
  });
});
