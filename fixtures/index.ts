import { test as base } from '@playwright/test';
import { HomePage } from '../pages/HomePage';
import { NavigationPage } from '../pages/NavigationPage';
import { SignupPage } from '../pages/SignupPage';
import { PricingPage } from '../pages/PricingPage';
import { NavbarComponent } from '../components/NavbarComponent';
import { CookieBannerComponent } from '../components/CookieBannerComponent';
import { FooterComponent } from '../components/FooterComponent';

/**
 * Extended Playwright fixtures providing pre-built page objects and components.
 * Import `test` and `expect` from this file rather than @playwright/test.
 */
type KlaviyoFixtures = {
  homePage: HomePage;
  navigationPage: NavigationPage;
  signupPage: SignupPage;
  pricingPage: PricingPage;
  navbar: NavbarComponent;
  cookieBanner: CookieBannerComponent;
  footer: FooterComponent;
};

export const test = base.extend<KlaviyoFixtures>({
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },

  navigationPage: async ({ page }, use) => {
    await use(new NavigationPage(page));
  },

  signupPage: async ({ page }, use) => {
    await use(new SignupPage(page));
  },

  pricingPage: async ({ page }, use) => {
    await use(new PricingPage(page));
  },

  navbar: async ({ page }, use) => {
    await use(new NavbarComponent(page));
  },

  cookieBanner: async ({ page }, use) => {
    await use(new CookieBannerComponent(page));
  },

  footer: async ({ page }, use) => {
    await use(new FooterComponent(page));
  },
});

export { expect } from '@playwright/test';
