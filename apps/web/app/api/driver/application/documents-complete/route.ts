import { NextResponse } from 'next/server';
import { getCallerDriver } from '@/lib/server/driver-session';

/**
 * POST /api/driver/application/documents-complete
 *
 * Called by onboarding right after the applicant's drivers row is created.
 * Moves the caller's own application from pending_review / contacted to
 * screening so dispatch can see who finished their documents.
 *
 * The applicant cannot do this from the browser: driver_applications UPDATE
 * is staff-only under RLS ("Staff can update applications"), so the old
 * client-side update silently changed nothing. Here the caller comes from the
 * session cookie, the drivers row must exist, and only that caller's
 * application row is touched.
 */
export async function POST() {
  const caller = await getCallerDriver();
  if (!caller) return NextResponse.json({ ok: false, error: 'Sign in again' }, { status: 401 });
  if (!caller.driver) {
    return NextResponse.json({ ok: false, error: 'Finish your driver profile first' }, { status: 409 });
  }

  const { data, error } = await caller.admin
    .from('driver_applications')
    .update({ status: 'screening', updated_at: new Date().toISOString() })
    .eq('profile_id', caller.userId)
    .in('status', ['pending_review', 'contacted'])
    .select('id');

  if (error) {
    // Code only: the message can carry row values.
    console.error('[application/documents-complete] update failed', { code: error.code });
    return NextResponse.json({ ok: false, error: 'Could not update the application' }, { status: 500 });
  }
  return NextResponse.json({ ok: true, updated: data?.length ?? 0 });
}
