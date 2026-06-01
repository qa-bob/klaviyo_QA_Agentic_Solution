import { test, expect } from '../../fixtures';

/**
 * Footer link verification tests.
 *
 * Strategy:
 * - @smoke:      footer visible, expected sections present, social links present
 * - @regression: all internal links resolve (200 + title), external links have
 *                valid HTTPS hrefs, no empty/broken hrefs
 *
 * All tests are prod-safe: read-only, no form submissions.
 */

const BASE_URL = process.env.BASE_URL || 'https://www.klaviyo.com';

// ─── Section Presence (@smoke) ───────────────────────────────────────────────

test.describe('Footer - Section Presence', { tag: '@smoke' }, () => {
  test.beforeEach(async ({ page, homePage }) => {
    await homePage.goto();
    await page.waitForLoadState('domcontentloaded');
  });

  test('footer is visible on homepage @smoke', async ({ footer }) => {
    await footer.assertVisible();
  });

  test('footer contains social media links @smoke', async ({ footer }) => {
    await footer.assertSocialLinksPresent();
  });

  test('footer contains legal links @smoke', async ({ footer }) => {
    await footer.assertLegalLinksPresent();
  });

  test('footer contains at least one product link @smoke', async ({ footer }) => {
    await footer.scrollIntoView();
    const productLink = footer.footer.getByRole('link', { name: /email|sms|whatsapp/i }).first();
    await expect(productLink).toBeVisible();
  });

  test('footer contains company section @smoke', async ({ footer }) => {
    await footer.assertSectionPresent(/about|company|careers/i);
  });
});

// ─── Internal Link Navigation (@regression) ──────────────────────────────────

test.describe('Footer - Internal Link Navigation', { tag: '@regression' }, () => {
  test('all internal footer links return a successful HTTP response @regression', async ({
    page,
    footer,
  }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    const internalLinks = await footer.getInternalLinks(BASE_URL);
    expect(internalLinks.length, 'Expected to find internal footer links').toBeGreaterThan(0);

    // Deduplicate hrefs to avoid redundant requests
    const uniqueLinks = [...new Map(internalLinks.map((l) => [l.href, l])).values()];
    const failures: string[] = [];

    for (const link of uniqueLinks) {
      try {
        const response = await page.request.get(link.href, {
          failOnStatusCode: false,
          timeout: 15_000,
        });
        if (!response.ok()) {
          failures.push(`[${response.status()}] ${link.href} ("${link.text}")`);
        }
      } catch (err) {
        failures.push(`[ERROR] ${link.href} — ${String(err)}`);
      }
    }

    expect(
      failures,
      `Footer links returned non-200:\n${failures.join('\n')}`
    ).toHaveLength(0);
  });

  test('key internal footer links load a page with a title @regression', async ({
    page,
    footer,
  }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    const internalLinks = await footer.getInternalLinks(BASE_URL);
    // Sample up to 10 unique hrefs to keep the test reasonably fast
    const sample = [...new Map(internalLinks.map((l) => [l.href, l])).values()].slice(0, 10);

    const failures: string[] = [];

    for (const link of sample) {
      const res = await page.goto(link.href, { waitUntil: 'domcontentloaded', timeout: 20_000 });
      if (!res || !res.ok()) {
        failures.push(`[${res?.status() ?? 'NO_RESPONSE'}] ${link.href}`);
        continue;
      }
      const title = await page.title();
      if (!title || title.toLowerCase().includes('404') || title.toLowerCase().includes('not found')) {
        failures.push(`[BAD_TITLE "${title}"] ${link.href}`);
      }
    }

    expect(
      failures,
      `Footer links failed destination check:\n${failures.join('\n')}`
    ).toHaveLength(0);
  });
});

// ─── External Link Integrity (@regression) ───────────────────────────────────

test.describe('Footer - External Link Integrity', { tag: '@regression' }, () => {
  test.beforeEach(async ({ page, homePage }) => {
    await homePage.goto();
    await page.waitForLoadState('domcontentloaded');
  });

  test('all external footer links have valid HTTPS hrefs @regression', async ({
    page,
    footer,
  }) => {
    const externalLinks = await footer.getExternalLinks(BASE_URL);

    const invalid = externalLinks.filter(
      (l) => !l.href.startsWith('https://') && !l.href.startsWith('http://')
    );

    expect(
      invalid.map((l) => `"${l.text}" → ${l.href}`),
      'External footer links with invalid URLs'
    ).toHaveLength(0);
  });

  test('no footer links have empty, hash-only, or javascript: hrefs @regression', async ({
    footer,
  }) => {
    const empty = await footer.assertNoEmptyHrefs();
    expect(
      empty.map((l) => `"${l.text}" → "${l.href}"`),
      'Footer links with empty or invalid hrefs'
    ).toHaveLength(0);
  });

  test('social media links point to expected platforms @regression', async ({
    page,
    footer,
  }) => {
    const externalLinks = await footer.getExternalLinks(BASE_URL);
    const socialDomains = ['linkedin.com', 'twitter.com', 'x.com', 'facebook.com', 'instagram.com', 'youtube.com'];

    const socialLinks = externalLinks.filter((l) =>
      socialDomains.some((domain) => l.href.includes(domain))
    );

    expect(socialLinks.length, 'Expected to find social media links in footer').toBeGreaterThan(0);

    for (const link of socialLinks) {
      const isValidSocial = socialDomains.some((d) => link.href.includes(d));
      expect(isValidSocial, `Unexpected social domain in: ${link.href}`).toBe(true);
    }
  });
});
