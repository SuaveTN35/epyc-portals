// @vitest-environment node
// P-702 item 4: no visitor data (names, email addresses) in server logs.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { sendEmail, opsNewContactMessage } from '@/lib/email';

const NAME = 'Pat Visitor';
const EMAIL = 'pat.visitor@example.com';

function logged(spies: Array<ReturnType<typeof vi.spyOn>>): string {
  return JSON.stringify(spies.flatMap((s) => s.mock.calls));
}

describe('email logging carries no visitor data', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  let error: ReturnType<typeof vi.spyOn>;
  const savedKey = process.env.RESEND_API_KEY;

  beforeEach(() => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    error = vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => {
    warn.mockRestore();
    error.mockRestore();
    vi.unstubAllGlobals();
    if (savedKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = savedKey;
  });

  it('a skipped send (no API key) does not log the subject', async () => {
    delete process.env.RESEND_API_KEY;
    const alert = opsNewContactMessage({
      fullName: NAME,
      email: EMAIL,
      phone: null,
      subject: 'General',
      message: 'hello',
      saved: true,
    });
    expect(alert.subject).toContain(NAME); // the subject really does carry the name
    const r = await sendEmail({ to: 'admin@epyccs.com', subject: alert.subject, html: '', text: '' });
    expect(r.sent).toBe(false);
    expect(logged([warn, error])).not.toContain(NAME);
  });

  it('a rejected send logs the status, not the provider body (which can echo addresses)', async () => {
    process.env.RESEND_API_KEY = 'test-key-not-real';
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        new Response(JSON.stringify({ name: 'validation_error', message: `Invalid to: ${EMAIL}` }), {
          status: 422,
        })
      )
    );
    const r = await sendEmail({ to: EMAIL, subject: `Hi ${NAME}`, html: '', text: '' });
    expect(r.sent).toBe(false);
    const out = logged([warn, error]);
    expect(out).not.toContain(EMAIL);
    expect(out).not.toContain(NAME);
    expect(out).toContain('422');
    expect(out).toContain('validation_error');
  });

  it('the driver application notifier does not log the applicant email', async () => {
    delete process.env.RESEND_API_KEY; // both sends skip, so the "incomplete" log fires
    const { POST } = await import('@/app/api/notify/driver-application/route');
    const res = await POST(
      new NextRequest('http://localhost/api/notify/driver-application', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-forwarded-for': '10.9.9.9' },
        body: JSON.stringify({ full_name: NAME, email: EMAIL, phone: '8185550100' }),
      })
    );
    expect(res.status).toBe(200);
    expect(error).toHaveBeenCalled();
    const out = logged([warn, error]);
    expect(out).not.toContain(EMAIL);
    expect(out).not.toContain(NAME);
  });
});
