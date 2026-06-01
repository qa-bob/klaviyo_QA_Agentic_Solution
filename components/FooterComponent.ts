import { Page, Locator, expect } from '@playwright/test';

export interface FooterLink {
  text: string;
  href: string;
  isExternal: boolean;
}

/**
 * FooterComponent wraps the site footer (`<footer>` / `contentinfo` role).
 * Provides dynamic link discovery and section-level assertions.
 */
export class FooterComponent {
  readonly page: Page;
  readonly footer: Locator;
  readonly socialLinks: Locator;
  readonly legalSection: Locator;
  readonly copyrightText: Locator;

  constructor(page: Page) {
    this.page = page;
    this.footer = page.getByRole('contentinfo');
    this.socialLinks = page.getByRole('contentinfo').locator('a[href*="linkedin.com"], a[href*="twitter.com"], a[href*="x.com"], a[href*="facebook.com"], a[href*="instagram.com"], a[href*="youtube.com"]');
    this.legalSection = page.getByRole('contentinfo').getByRole('link', { name: /privacy|terms|cookie/i }).first();
    this.copyrightText = page.getByRole('contentinfo').getByText(/©|copyright/i).first();
  }

  async scrollIntoView() {
    await this.footer.scrollIntoViewIfNeeded();
  }

  async assertVisible() {
    await this.scrollIntoView();
    await expect(this.footer).toBeVisible();
  }

  /**
   * Collects all <a> links within the footer and classifies them.
   * Call this after navigating to a page.
   */
  async getAllLinks(baseURL: string): Promise<FooterLink[]> {
    await this.scrollIntoView();
    return this.footer.evaluate((el, base) => {
      const anchors = Array.from(el.querySelectorAll('a[href]'));
      return anchors.map((a) => {
        const anchor = a as HTMLAnchorElement;
        const href = anchor.href;
        const text = anchor.textContent?.trim() ?? '';
        const isExternal = !href.startsWith(base) && !href.startsWith('/');
        return { text, href, isExternal };
      });
    }, baseURL);
  }

  /** Returns only internal (same-origin) footer links. */
  async getInternalLinks(baseURL: string): Promise<FooterLink[]> {
    const all = await this.getAllLinks(baseURL);
    return all.filter((l) => !l.isExternal && l.href.startsWith(baseURL));
  }

  /** Returns only external footer links (social, partners, etc.). */
  async getExternalLinks(baseURL: string): Promise<FooterLink[]> {
    const all = await this.getAllLinks(baseURL);
    return all.filter((l) => l.isExternal);
  }

  async assertSectionPresent(sectionName: string | RegExp) {
    const section = this.footer.getByText(sectionName).first();
    await this.scrollIntoView();
    await expect(section).toBeVisible();
  }

  async assertSocialLinksPresent() {
    await this.scrollIntoView();
    await expect(this.socialLinks.first()).toBeVisible();
  }

  async assertLegalLinksPresent() {
    await this.scrollIntoView();
    await expect(this.legalSection).toBeVisible();
  }

  async assertNoEmptyHrefs() {
    const allLinks = await this.footer.evaluate((el) => {
      return Array.from(el.querySelectorAll('a')).map((a) => ({
        text: a.textContent?.trim() ?? '',
        href: (a as HTMLAnchorElement).getAttribute('href') ?? '',
      }));
    });

    const empty = allLinks.filter(
      (l) => !l.href || l.href === '#' || l.href.startsWith('javascript:')
    );
    return empty;
  }
}
