import type { Metadata, MetadataRoute } from 'next';

/** The one public address of the site. The bare domain redirects here. */
export const SITE_URL = 'https://www.epyccs.com';
export const SITE_NAME = 'EPYC Courier Service';

type ChangeFrequency = MetadataRoute.Sitemap[number]['changeFrequency'];

/**
 * Every public marketing page. The sitemap is built from this list and each
 * page takes its canonical from it, so the two cannot disagree.
 */
export const PUBLIC_PAGES: ReadonlyArray<{
  path: string;
  priority: number;
  changeFrequency: ChangeFrequency;
}> = [
  { path: '/', priority: 1.0, changeFrequency: 'weekly' },
  { path: '/services/medical', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/services/legal', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/services/commercial', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/request-delivery', priority: 0.9, changeFrequency: 'monthly' },
  { path: '/contact', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/about', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/careers', priority: 0.6, changeFrequency: 'weekly' },
  { path: '/track', priority: 0.5, changeFrequency: 'monthly' },
  { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/accessibility', priority: 0.3, changeFrequency: 'yearly' },
  { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
];

/**
 * Absolute URL for a site path. The home page is the bare origin with no
 * trailing slash, the same string Next.js renders in its canonical tag.
 */
export function absoluteUrl(path: string): string {
  return path === '/' ? SITE_URL : `${SITE_URL}${path}`;
}

type OpenGraph = NonNullable<Metadata['openGraph']>;

/**
 * Canonical and Open Graph fields for one public page.
 *
 * Next.js replaces (does not deep-merge) a parent's openGraph when a page sets
 * its own, so the shared fields are repeated here with the page's own url.
 */
export function pageSeo(
  path: string,
  openGraph: Partial<Pick<OpenGraph, 'title' | 'description'>> & { type?: 'website' } = {}
): Pick<Metadata, 'alternates' | 'openGraph'> {
  return {
    alternates: { canonical: path },
    openGraph: {
      siteName: SITE_NAME,
      locale: 'en_US',
      type: 'website',
      ...openGraph,
      url: path,
    },
  };
}
