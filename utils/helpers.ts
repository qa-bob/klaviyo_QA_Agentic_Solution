import { Page } from '@playwright/test';

/**
 * Waits for the page to settle (no pending network requests for 500ms).
 */
export async function waitForNetworkIdle(page: Page, timeout = 10_000) {
  await page.waitForLoadState('networkidle', { timeout });
}

/**
 * Scrolls to the bottom of the page to trigger lazy-loaded content.
 */
export async function scrollToBottom(page: Page) {
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page.waitForTimeout(500);
}

/**
 * Scrolls to the top of the page.
 */
export async function scrollToTop(page: Page) {
  await page.evaluate(() => window.scrollTo(0, 0));
}

/**
 * Returns true if the element at the selector is in the viewport.
 */
export async function isInViewport(page: Page, selector: string): Promise<boolean> {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return false;
    const rect = el.getBoundingClientRect();
    return rect.top >= 0 && rect.bottom <= window.innerHeight;
  }, selector);
}

/**
 * Retries a callback up to `attempts` times with `delay` ms between attempts.
 */
export async function retry<T>(
  fn: () => Promise<T>,
  attempts = 3,
  delay = 1_000
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < attempts - 1) {
        await new Promise((res) => setTimeout(res, delay));
      }
    }
  }
  throw lastError;
}

/**
 * Generates a unique email address for test use.
 * Does NOT create real accounts.
 */
export function generateTestEmail(prefix = 'test'): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).slice(2, 7);
  return `${prefix}+${timestamp}_${random}@example.com`;
}

/**
 * Formats a URL path for consistent comparisons.
 */
export function normalizePath(url: string): string {
  try {
    return new URL(url).pathname.replace(/\/$/, '');
  } catch {
    return url.replace(/\/$/, '');
  }
}
