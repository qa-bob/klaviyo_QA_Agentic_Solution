import { generateTestEmail } from './helpers';

/**
 * Test data factories — generate values at runtime to avoid storing
 * real credentials or identities in the repository.
 */

export interface TestUser {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  company: string;
}

export interface SignupFormData {
  email: string;
  company: string;
  firstName: string;
  lastName: string;
}

/**
 * Creates a valid-but-fake test user for form validation tests.
 * Never use real email addresses or credentials here.
 */
export function createTestUser(overrides: Partial<TestUser> = {}): TestUser {
  return {
    email: generateTestEmail('qa'),
    password: 'TestP@ss1234!',
    firstName: 'Test',
    lastName: 'User',
    company: 'QA Test Company',
    ...overrides,
  };
}

export function createSignupFormData(overrides: Partial<SignupFormData> = {}): SignupFormData {
  return {
    email: generateTestEmail('signup'),
    company: 'Acme QA Corp',
    firstName: 'Jane',
    lastName: 'Tester',
    ...overrides,
  };
}

export const INVALID_EMAILS = [
  'notanemail',
  'missing@domain',
  '@nodomain.com',
  'spaces in@email.com',
  '',
];

export const INVALID_PASSWORDS = [
  '',
  'short',
  'nouppercase1!',
  'NOLOWER1!',
];

/** klaviyo.com URL paths used across tests */
export const PATHS = {
  HOME: '/',
  PRICING: '/pricing',
  SIGNUP: '/signup',
  LOGIN: '/login',
  FEATURES: '/features',
  CUSTOMERS: '/case-studies',
  BLOG: '/blog',
  ABOUT: '/about-us',
  CAREERS: '/careers',
  INTEGRATIONS: '/integrations',
  // Footer paths
  PRESS: '/press',
  PARTNERS: '/partners',
  DEVELOPERS: '/developers',
  PRIVACY_POLICY: '/legal/privacy-policy',
  TERMS_OF_SERVICE: '/legal/terms-of-service',
  COOKIE_POLICY: '/legal/cookie-notice',
  PLATFORM: '/platform',
  EMAIL_MARKETING: '/products/email-marketing',
  SMS_MARKETING: '/products/sms-marketing',
  CDP: '/products/customer-data-platform',
} as const;
