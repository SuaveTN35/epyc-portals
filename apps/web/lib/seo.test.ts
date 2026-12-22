// P-702 item 1: every public page names itself as canonical (not the home
// page), og:url matches, and the sitemap lists exactly the same addresses.
import { describe, it, expect, vi } from 'vitest';
import type { Metadata } from 'next';
import { PUBLIC_PAGES, SITE_URL } from '@/lib/seo';

// next/font only works inside the Next compiler.
vi.mock('next/font/google', () => ({ Inter: () => ({ className: 'font-inter' }) }));
import sitemap from '@/app/sitemap';
import { metadata as rootMetadata } from '@/app/layout';

// One module per public route. /track is a client page, so its metadata
// lives in its layout.
const modules: Record<string, () => Promise<{ metadata: Metadata }>> = {
  '/': () => import('@/app/(marketing)/page'),
  '/about': () => import('@/app/(marketing)/about/page'),
  '/accessibility': () => import('@/app/(marketing)/accessibility/page'),
  '/careers': () => import('@/app/(marketing)/careers/page'),
  '/contact': () => import('@/app/(marketing)/contact/page'),
  '/privacy': () => import('@/app/(marketing)/privacy/page'),
  '/request-delivery': () => import('@/app/(marketing)/request-delivery/page'),
  '/services/commercial': () => import('@/app/(marketing)/services/commercial/page'),
  '/services/legal': () => import('@/app/(marketing)/services/legal/page'),
  '/services/medical': () => import('@/app/(marketing)/services/medical/page'),
  '/terms': () => import('@/app/(marketing)/terms/page'),
  '/track': () => import('@/app/(marketing)/track/layout'),
};

function abs(u: unknown): string {
  return new URL(String(u), SITE_URL).toString();
}

describe('per-page canonical URLs', () => {
  it('the root layout no longer forces canonical "/" or og:url home on every page', () => {
    expect(rootMetadata.alternates?.canonical).toBeUndefined();
    expect((rootMetadata.openGraph as { url?: unknown } | undefined)?.url).toBeUndefined();
  });

  it('the list of public pages matches the route modules', () => {
    expect([...PUBLIC_PAGES.map((p) => p.path)].sort()).toEqual(Object.keys(modules).sort());
  });

  for (const path of Object.keys(modules)) {
    it(`${path} names itself as canonical, with a matching og:url`, async () => {
      const { metadata } = await modules[path]();
      const canonical = metadata.alternates?.canonical;
      expect(canonical, `${path} has no canonical`).toBeDefined();
      expect(abs(canonical)).toBe(abs(path));
      const og = metadata.openGraph as { url?: unknown; siteName?: unknown } | undefined;
      expect(og?.url, `${path} has no og:url`).toBeDefined();
      expect(abs(og?.url)).toBe(abs(path));
      // A page-level openGraph replaces the root one, so the shared fields
      // must be carried on every page.
      expect(og?.siteName).toBe('EPYC Courier Service');
    });
  }

  it('the sitemap lists exactly the canonical address of every public page', async () => {
    const urls = sitemap().map((e) => abs(e.url)).sort();
    const canonicals: string[] = [];
    for (const path of Object.keys(modules)) {
      const { metadata } = await modules[path]();
      canonicals.push(abs(metadata.alternates?.canonical));
    }
    expect(urls).toEqual(canonicals.sort());
    for (const u of urls) expect(u.startsWith('https://www.epyccs.com/')).toBe(true);
  });

  it('sitemap strings match the rendered canonical strings exactly', () => {
    const locs = sitemap().map((e) => e.url);
    expect(locs).toContain('https://www.epyccs.com'); // home: no trailing slash, as Next renders it
    expect(locs).toContain('https://www.epyccs.com/about');
    expect(locs).not.toContain('https://www.epyccs.com/');
  });
});
