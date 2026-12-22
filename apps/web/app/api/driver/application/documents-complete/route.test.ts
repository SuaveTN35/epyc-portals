// @vitest-environment node
// P-702 item 3a: finishing onboarding moves the caller's own application to
// screening. The browser cannot do this (driver_applications UPDATE is
// staff-only under RLS), so a server route does it for the session user only.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Call = { table: string; ops: Array<[string, ...unknown[]]> };
const state = {
  caller: null as null | { userId: string; driver: { id: string } | null },
  calls: [] as Call[],
  result: { data: [{ id: 'app-1' }], error: null } as { data: unknown; error: unknown },
};

function admin() {
  return {
    from(table: string) {
      const call: Call = { table, ops: [] };
      state.calls.push(call);
      const q = {
        update: (...a: unknown[]) => (call.ops.push(['update', ...a]), q),
        eq: (...a: unknown[]) => (call.ops.push(['eq', ...a]), q),
        in: (...a: unknown[]) => (call.ops.push(['in', ...a]), q),
        select: (...a: unknown[]) => (call.ops.push(['select', ...a]), Promise.resolve(state.result)),
      };
      return q;
    },
  };
}

vi.mock('@/lib/server/driver-session', () => ({
  getCallerDriver: async () => (state.caller ? { ...state.caller, admin: admin() } : null),
}));

describe('POST /api/driver/application/documents-complete', () => {
  beforeEach(() => {
    state.caller = null;
    state.calls = [];
    state.result = { data: [{ id: 'app-1' }], error: null };
  });

  it('401 with no session, and touches nothing', async () => {
    const { POST } = await import('./route');
    const res = await POST();
    expect(res.status).toBe(401);
    expect(state.calls).toHaveLength(0);
  });

  it('409 until the drivers row exists', async () => {
    state.caller = { userId: 'u-1', driver: null };
    const { POST } = await import('./route');
    const res = await POST();
    expect(res.status).toBe(409);
    expect(state.calls).toHaveLength(0);
  });

  it("moves only the caller's own open application to screening", async () => {
    state.caller = { userId: 'u-1', driver: { id: 'd-1' } };
    const { POST } = await import('./route');
    const res = await POST();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true, updated: 1 });
    expect(state.calls).toHaveLength(1);
    const { table, ops } = state.calls[0];
    expect(table).toBe('driver_applications');
    const update = ops.find((o) => o[0] === 'update')![1] as Record<string, unknown>;
    expect(update.status).toBe('screening');
    expect(ops).toContainEqual(['eq', 'profile_id', 'u-1']);
    expect(ops).toContainEqual(['in', 'status', ['pending_review', 'contacted']]);
  });

  it('500 on a database error, logging the code only', async () => {
    state.caller = { userId: 'u-1', driver: { id: 'd-1' } };
    state.result = { data: null, error: { code: '42501', message: 'row for u-1 pat@example.com' } };
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const { POST } = await import('./route');
    const res = await POST();
    expect(res.status).toBe(500);
    expect(JSON.stringify(spy.mock.calls)).not.toMatch(/pat@example\.com|u-1/);
    spy.mockRestore();
  });

  it('onboarding calls this route instead of updating driver_applications from the browser', () => {
    const page = readFileSync(
      join(__dirname, '../../../../driver/(auth)/onboarding/page.tsx'),
      'utf8'
    );
    expect(page).not.toMatch(/from\('driver_applications'\)/);
    expect(page).toMatch(/\/api\/driver\/application\/documents-complete/);
  });
});
