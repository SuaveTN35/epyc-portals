import type { MetadataRoute } from 'next';
import { PUBLIC_PAGES, absoluteUrl } from '@/lib/seo';

// Built from the same list that gives each page its canonical, so the sitemap
// and the canonical tags always name the same addresses.
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_PAGES.map((page) => ({
    url: absoluteUrl(page.path),
    lastModified,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
}
