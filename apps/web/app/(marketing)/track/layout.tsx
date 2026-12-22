import type { Metadata } from 'next';
import { pageSeo } from '@/lib/seo';

// The track page is a client component, so its metadata lives here.
export const metadata: Metadata = {
  title: 'Track a Delivery',
  description: 'Track your EPYC Courier Service delivery. Sign in to the client portal or call (818) 217-0070 for a live status.',
  ...pageSeo('/track', {
    title: 'Track a Delivery | EPYC Courier Service',
    description: 'Track your EPYC Courier Service delivery. Sign in to the client portal or call (818) 217-0070 for a live status.',
  }),
};

export default function TrackLayout({ children }: { children: React.ReactNode }) {
  return children;
}
