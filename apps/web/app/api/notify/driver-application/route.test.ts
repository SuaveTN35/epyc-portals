import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

const sendEmail = vi.fn();

vi.mock('@/lib/server/durable-rate-limit', () => ({
  checkDurableRateLimit: async () => ({ success: true }),
}));
vi.mock('@/lib/server/turnstile', () => ({
  verifyTurnstile: async () => ({ ok: true }),
  tokenFrom: () => 'test-token',
}));
vi.mock('@/lib/email', async (orig) => {
  const real = await orig<typeof import('@/lib/email')>();
  return { ...real, sendEmail: (...a: unknown[]) => sendEmail(...a) };
});

function req(b: unknown) {
  return new NextRequest('http://localhost/api/notify/driver-application', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.1.0.1' },
    body: JSON.stringify(b),
  });
}

const body = {
  full_name: 'Test Applicant',
  email: 'applicant@example.com',
  phone: '8185550100',
  has_resume: false,
};

describe('POST /api/notify/driver-application', () => {
  beforeEach(() => {
    sendEmail.mockReset();
    sendEmail.mockResolvedValue({ sent: true });
  });

  it('sends the applicant the confirmation with replies going to rico@epyccs.com', async () => {
    const { POST } = await import('./route');
    const res = await POST(req(body));
    expect(res.status).toBe(200);
    const toApplicant = sendEmail.mock.calls
      .map((c) => c[0])
      .find((m) => m.to === 'applicant@example.com');
    expect(toApplicant).toBeDefined();
    expect(toApplicant.replyTo).toBe('rico@epyccs.com');
    expect(toApplicant.text).toContain(
      "Thank you for applying to drive with EPYC Courier Service. We have your application and will contact you after we review it. If you haven't sent a resume, please reply with one."
    );
  });

  it('ops alert goes to rico@epyccs.com (P-732) with reply-to the applicant', async () => {
    const { POST } = await import('./route');
    await POST(req(body));
    const toOps = sendEmail.mock.calls.map((c) => c[0]).find((m) => m.to === 'rico@epyccs.com' && m.replyTo === 'applicant@example.com');
    expect(toOps).toBeDefined();
    expect(sendEmail.mock.calls.map((c) => c[0].to)).not.toContain('admin@epyccs.com');
    expect(toOps.replyTo).toBe('applicant@example.com');
  });
});
