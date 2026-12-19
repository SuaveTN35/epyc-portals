// @vitest-environment node
// P-702 item 3b: a customer who clicks the sign-up verification link lands in
// the client portal on the same site, and a failed link sends them to the
// client sign-in page, not the driver one.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { verifyEmailRedirectTo } from '@/lib/auth-redirects';

const state = {
  exchangeError: null as null | { message: string },
  user: { id: 'u-1' } as null | { id: string },
  role: 'client' as string | null,
};

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: {
      exchangeCodeForSession: async () => ({ error: state.exchangeError }),
      getUser: async () => ({ data: { user: state.user } }),
    },
    from: () => {
      const q = {
        select: () => q,
        eq: () => q,
        single: async () => ({ data: state.role ? { role: state.role } : null }),
        maybeSingle: async () => ({ data: null }),
      };
      return q;
    },
  }),
}));

const ORIGIN = 'https://www.epyccs.com';
function get(qs: string) {
  return new NextRequest(`${ORIGIN}/auth/callback${qs}`);
}

describe('client sign-up verification link', () => {
  beforeEach(() => {
    state.exchangeError = null;
    state.user = { id: 'u-1' };
    state.role = 'client';
  });

  it('the link goes through /auth/callback on the same site and asks for the client portal', () => {
    expect(verifyEmailRedirectTo(ORIGIN, 'client')).toBe(
      'https://www.epyccs.com/auth/callback?next=/client/deliveries'
    );
    expect(verifyEmailRedirectTo(ORIGIN, 'driver')).toBe(
      'https://www.epyccs.com/auth/callback?next=/driver/onboarding'
    );
  });

  it('the client register page passes emailRedirectTo built by that helper', () => {
    const page = readFileSync(join(__dirname, '../../client/(auth)/register/page.tsx'), 'utf8');
    expect(page).toMatch(/emailRedirectTo:\s*verifyEmailRedirectTo\(window\.location\.origin, 'client'\)/);
  });

  it('a verified customer lands on /client/deliveries on the same origin', async () => {
    const { GET } = await import('./route');
    const res = await GET(get('?code=abc&next=%2Fclient%2Fdeliveries'));
    expect(res.headers.get('location')).toBe(`${ORIGIN}/client/deliveries`);
  });

  it('a failed customer link goes to the client sign-in page', async () => {
    state.exchangeError = { message: 'expired' };
    const { GET } = await import('./route');
    const res = await GET(get('?code=abc&next=%2Fclient%2Fdeliveries'));
    expect(res.headers.get('location')).toBe(`${ORIGIN}/client/login?error=verification_failed`);
  });

  it('a customer link with no code goes to the client sign-in page', async () => {
    const { GET } = await import('./route');
    const res = await GET(get('?next=%2Fclient%2Fdeliveries'));
    expect(res.headers.get('location')).toBe(`${ORIGIN}/client/login?error=missing_code`);
  });

  it('driver failures still go to the driver sign-in page', async () => {
    state.exchangeError = { message: 'expired' };
    const { GET } = await import('./route');
    const res = await GET(get('?code=abc&next=%2Fdriver%2Fonboarding'));
    expect(res.headers.get('location')).toBe(`${ORIGIN}/driver/login?error=verification_failed`);
  });

  it('an outside address in next is never followed', async () => {
    const { GET } = await import('./route');
    const res = await GET(get('?code=abc&next=%2F%2Fevil.example'));
    expect(res.headers.get('location')).toBe(`${ORIGIN}/client/deliveries`);
  });
});
