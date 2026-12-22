# HANDOFF

One file per repo. Overwrite it at the end of every work session (Claude Duet or
Claude Code on the Mac). Do not append or keep old copies.

Last updated: 2026-11-21, Claude Duet
main now includes the accessibility pass (claude/accessibility-wcag22, merged
on Rico's yes, fast-forward to 046b326 plus this file). Pushing main deploys
epyccs.com.

## Done (live on main)
- Public Request a Delivery form (/request-delivery and home #quote), contact
  form (/contact), driver signup with resume, dispatch Requests inbox.
- Spam limit shared across instances (rate_limit_hits table, applied in Supabase).
- Cloudflare Turnstile widget "epyccs" exists; NEXT_PUBLIC_TURNSTILE_SITE_KEY is
  set in Vercel (Production and Preview).
- Two TEST requests saved (REQ-1DCA6237, REQ-D8FA85B2); customer confirmation
  email from noreply@epyccs.com arrives.

## Done (accessibility, WCAG 2.2 AA, merged 2026-11-20 or 2026-11-21)
- Skip to main content link; <main> landmark on every public and sign-in page;
  one h1 per page; footer headings are h2.
- Desktop Services and Login menus open by keyboard (Enter/Space, Escape closes),
  not only on hover. Mobile menu button has a name and aria-expanded.
- Social links named; decorative icons hidden from screen readers.
- Focus ring is green with a white halo so it shows on white, the dark footer
  and the gradient. Inputs that had focus:outline-none now get focus:ring-2.
- Contrast: field borders gray-300 -> gray-500, placeholders gray-500, footer
  small text gray-400, white/70 and white/80 on the gradient -> white/90, small
  yellow links -> yellow-200, red asterisks -> red-600/700.
- Forms: "Fields marked * are required" note, errors linked to fields, focus
  moves to the first bad field (or the error box) after a failed send and to the
  confirmation after a good one. Hint under the submit button while waiting on
  the Cloudflare check; message with the phone number if the check fails to load.
- Track page: visible label on the tracking number field, error announced.
- Sign-up pages: autocomplete on name, phone, company and new passwords; hidden
  file inputs taken out of the tab order; remove-photo buttons named.
- scroll-padding-top so the sticky header never covers a focused field;
  reduced-motion setting respected.
- New /accessibility statement page, linked in the footer and sitemap.
- New app/not-found.tsx with a real heading and a link home.
- Checks: axe-core (wcag2a/aa, 2.1, 2.2, best practice) reports 0 issues on 19
  public and sign-in pages of a local production build; a class-based contrast
  check reports 0 failures. No real browser was available in the cloud session,
  so color contrast was checked from Tailwind classes, not rendered pixels.
- 382 vitest tests pass, tsc clean, next build passes.

## Open
1. Confirm the live deploy: Cloudflare check shows and verifies on /contact and
   /request-delivery, /accessibility loads. TURNSTILE_SECRET_KEY (capitals) is
   set in Vercel as Secret for Production and Preview (Rico, 2026-11-20 or
   2026-11-21; the exact day was lost when this file was damaged).
2. Rico: check admin@epyccs.com for the TEST alerts, then mark REQ-1DCA6237 and
   REQ-D8FA85B2 as spam on /dispatch/requests.
3. Optional: switch Production SUPABASE_SERVICE_ROLE_KEY in Vercel to Secret type.
4. Signed-in dashboards (client, driver, dispatch) were not part of the
   accessibility pass.

## Next step
Check the live forms after the deploy; then the dashboards accessibility pass if
Rico wants it.

## Also under way
Driver app and the end-to-end test script are in the "Plan the Epyc driver app"
task (PR #2 is a draft there).
