# Phase 3C - Account Migration Rollback and Verification Plan

Status: preparation only. No SQL, account, invitation, Auth, database, role,
privilege, import, or production operation is approved or executed by this plan.

## 1. Verification objective

Verify each account independently and prove:

- The Base44 identity remains the same.
- The exact Supabase Auth email maps to one unique UUID.
- The profile trigger created or preserved the correct profile.
- Legacy ownership mapping is complete where evidence exists.
- The primary administrator is the only account with approved `app_admins`
  privilege.
- The invited admin-role account remains unprivileged unless separately
  approved.
- Password setup, Google OAuth, and TOTP behavior work in development.
- Rollback operations restore the prior state without deleting unrelated users.

## 2. Pre-migration backup and snapshot

Before future execution, an authorized reviewer should capture:

- Auth user count and exact matching rows using an authoritative method.
- Existing `public.profiles` rows for matched emails.
- Existing `public.legacy_user_map` rows.
- Existing `public.app_admins` rows.
- Relevant application owner-reference distributions.
- Supabase URL configuration and redirect allowlist.
- Google provider settings.
- SMTP configuration metadata, not secret values.
- Auth, Edge Function, and application deployment versions.
- Dashboard observation with timestamp and branch information.

Passwords and MFA secrets must not be exported.

## 3. Account verification procedure

For each identity A-D:

1. Confirm the exact Base44 email.
2. Confirm there is exactly one matching live Supabase Auth row.
3. Record the UUID only from that row.
4. Confirm confirmation, provider, and timestamp metadata.
5. Verify a profile row exists or was created.
6. Confirm no duplicate or conflicting identity exists.
7. Where available, correlate Base44 legacy ID and public profile evidence.
8. Mark the identity `unverified` until all applicable checks pass.

The invited account D remains separate even if it later has an Auth row.

## 4. Invitation and password verification

For each approved invitation:

- Confirm exactly one invitation or reset email targets the exact email.
- Confirm no generic UI response reveals whether an account exists.
- Open the setup link in a private browser session.
- Confirm the redirect is the approved `/reset-password` route.
- Set a new password and sign out.
- Sign in with the new password.
- Confirm `profiles.id` equals the verified Auth UUID.
- Confirm password or reset action does not modify `app_admins`.

## 5. Google OAuth verification

For each approved OAuth account:

- Confirm provider callback redirects stay on the approved domain.
- Sign in with Google.
- Confirm the resulting Auth UUID equals the verified account UUID.
- Confirm no new duplicate account was created.
- Confirm exact email identity and provider identity.
- Test with TOTP if MFA is enabled.
- Test sign-out and session restoration.
- Document a policy for email mismatch or account linking rejection.

Google OAuth must not merge identities based only on display name.

## 6. TOTP MFA verification

- Sign in to the MFA page.
- Enroll a TOTP factor as the account owner.
- Scan or enter the setup key in an authenticator app.
- Complete challenge and verification.
- Sign out and verify that AAL1 transitions to MFA challenge.
- Confirm the verified factor belongs to the intended Auth UUID.
- Test unenrollment only in an approved recovery workflow.
- Repeat for the primary administrator if MFA is required.
- Never copy or export TOTP secrets.

## 7. Primary administrator verification

Before granting privileges:

- Confirm identity A has exact email
  `thawfeeknaziff1@gmail.com`.
- Confirm Base44 legacy ID
  `6adb3dfbbc31436481cb6427`.
- Confirm public profile ID
  `6aed75647d4dee1a9e6e6110`.
- Confirm exactly one verified Supabase Auth UUID.
- Confirm a separate approval record for the privilege change.
- Confirm no other account appears in `app_admins`.

After the privileged operation:

- Sign in with identity A.
- Confirm `public.is_admin()` returns true.
- Confirm admin RLS paths permit approved operations.
- Confirm ordinary account B and C return false.
- Confirm account D returns false unless separately approved.
- Confirm all writes were audited.

## 8. Rollback procedure

Rollback must be scoped and reversible:

- Preserve the pre-migration snapshot.
- Remove only newly inserted `app_admins` rows for the restored identity.
- Remove only newly created legacy mappings tied to the migration approval.
- Revert only application ownership updates documented in the migration log.
- Revoke or delete newly issued invitation links only if that action is approved.
- Do not delete unrelated Supabase Auth users.
- Do not delete profiles or Auth accounts except under a separate approved
  account-removal procedure.
- Do not reverse existing Base44 data or functionality.
- Stop cutover if exact identity verification or audit evidence fails.
- Do not use the existing admin UI role selector or entity role update as an
  account privilege or app_admins rollback mechanism. Those controls are not a
  server-side migration authorization path.

For account setup failures:

- Cancel or invalidate only the migration invitation.
- Retain the account row if it was independently created and verified.
- Re-run password or OAuth setup instead of creating a duplicate account.
- Restore the previous profile and ownership state from the snapshot.

## 9. Rollback test cases

Before production:

- Restore an ordinary account mapping and verify its old state is recreated.
- Remove a test primary-admin mapping and verify `public.is_admin()` becomes
  false.
- Confirm the invited admin-role test account remains unprivileged.
- Confirm RLS blocks unauthorized profile, admin, listing, and storage changes.
- Verify that no unrelated user or application row was modified.
- Verify that Base44 remains usable until cutover approval.

## 10. Final cutover verification

Cutover is complete only after:

- Live Auth UUIDs are independently verified.
- All four identities remain separate.
- The primary administrator is verified and approved.
- The invited admin-role account has no implicit privilege.
- Password setup or invitation emails are confirmed.
- Google OAuth is confirmed if enabled.
- TOTP enrollment is confirmed where required.
- Legacy mappings and ownership reconciliation are complete.
- RLS and `public.is_admin()` checks pass.
- A rollback snapshot and audit trail remain available.

No item in this plan authorizes execution.
