/**
 * Where sign-up verification links land.
 *
 * Without emailRedirectTo, Supabase sends a verified user to the project's
 * Site URL (the home page) and the one-time code is never exchanged, so the
 * customer arrives signed out. Every sign-up link goes through /auth/callback
 * on the same site the person signed up on.
 */
export type Portal = 'client' | 'driver';

const LANDING: Record<Portal, string> = {
  client: '/client/deliveries',
  driver: '/driver/onboarding',
};

// Same unencoded shape as the driver link already live
// (/auth/callback?next=/driver/onboarding), so the Supabase redirect
// allow-list matches it the same way.
export function verifyEmailRedirectTo(origin: string, portal: Portal): string {
  return `${origin.replace(/\/+$/, '')}/auth/callback?next=${LANDING[portal]}`;
}

/** Sign-in page to send someone to when their link fails. */
export function loginPathFor(next: string | null): string {
  return next && next.startsWith('/client') ? '/client/login' : '/driver/login';
}
