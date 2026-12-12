# Phase 3C - Account Migration Plan

Status: preparation only. No account, invitation, database, SQL, role, privilege,
import, or production operation has been proposed for execution in this phase.

Confirmed development project: `jdgykogytlmmatxtspjy`

## 1. Existing authentication implementation

The frontend is a React/Vite application that uses `@supabase/supabase-js`.
Browser configuration is in [src/lib/supabaseClient.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/lib/supabaseClient.js).

Existing behavior:

- Email/password registration uses `supabase.auth.signUp`.
- Email/password login uses `supabase.auth.signInWithPassword`.
- Password recovery uses `supabase.auth.resetPasswordForEmail`.
- Password update uses `supabase.auth.updateUser`.
- Google OAuth uses `supabase.auth.signInWithOAuth`.
- TOTP enrollment, challenge, verification, and unenrollment use
  `supabase.auth.mfa.*`.
- Auth state is persisted and restored through `AuthContext`.
- The current UI derives the application role from `public.is_admin()`;
  it does not rely on a mutable frontend role field.
- The compatibility `base44.users.inviteUser` method explicitly rejects direct
  client invitation and directs invitations to an Edge Function.

The existing source does not transfer Base44 passwords, Auth UUIDs, OAuth
accounts, or MFA factors. These credentials must be re-established in Supabase.

## 2. Supabase identity and authorization model

The schema is defined in
[supabase/migrations/0001_schema.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0001_schema.sql).

Relevant mechanisms:

- `public.profiles.id` references `auth.users(id)`.
- `public.legacy_user_map.legacy_id` is text and `user_id` references
  `auth.users(id)`.
- `public.app_admins.user_id` references `auth.users(id)`.
- `public.handle_new_user()` inserts a profile when an Auth user is created.
- `public.is_admin()` returns true only when `auth.uid()` exists in
  `public.app_admins`.
- `app_admins` is protected with RLS and has no `anon` or `authenticated`
  privileges.
- Application owner relationships are text legacy IDs or UUID strings until
  legacy-user reconciliation replaces or re-owns them.
- RLS policies for listings, inquiries, messages, investments, reports, and
  storage use the authenticated UUID, `created_by_id`, and `public.is_admin()`.

This means the primary administrator should not be granted privileges by
guessing a UUID or copying Base44 export role data. The privilege gate is
`app_admins`, keyed to the exact verified Supabase Auth UUID.

## 3. Account strategy for the four identities

The following identities remain separate throughout migration:

| Identity | Base44 status/role | Base44 legacy ID | Supabase UUID |
|---|---|---|---|
| Thawfeek Naziff | active/admin | `6adb3dfbbc31436481cb6427` | unverified |
| Thawfeek Muhammed | active/user | `6aed87ec234793d0001fe9d5` | unverified |
| Naziff | active/user | `6adb441bfcd4d90074be4959` | unverified |
| naziff2005 | invited/admin export role | unavailable | unverified |

The public profile ID `6aed75647d4dee1a9e6e6110` corroborates the primary
administrator identity only. It is not a Supabase UUID.

For each verified identity, the future migration should:

1. Confirm the exact email and unique Supabase Auth row.
2. Confirm the Base44 legacy ID and profile evidence where available.
3. Record the verified UUID in a mapping artifact before data writes.
4. Create the Auth account by the approved invitation mechanism.
5. Confirm the profile trigger creates `public.profiles`.
6. Record `legacy_user_map` only after UUID verification.
7. Reconcile ownership fields after account mapping.

## 4. Email invitation and password-reset strategy

Base44 passwords cannot be exported or transferred. Supabase passwords must be
created by the account owners.

Recommended preparation for execution approval:

- Use a server-side, administrator-authorized invite operation for each existing
  account, using `supabase.auth.admin.inviteUserByEmail(email)`.
- Implement a protected Edge Function rather than exposing the service role key
  to the browser.
- The Edge Function must validate the caller's authenticated UUID, check
  `app_admins`, verify the exact email allowlist, rate-limit calls, and return
  generic results.
- Invite links must redirect to the existing `/reset-password` or approved
  account setup route.
- Configure Supabase Site URL and redirect allowlists for the Vercel domain.
- Configure SMTP if default Supabase email delivery is not approved for migration.
- Do not send bulk invitations until email deliverability and exact identity
  verification are complete.
- Existing Supabase accounts with a password can instead receive a password
  reset email; a reset link must not overwrite an identity mapping.

The invited Base44 `naziff2005` export row must not be prioritized or privileged
because it is an invited account with an admin export role.

## 5. Google OAuth migration

Existing Google login support is already implemented in
`src/pages/Login.jsx` and the OAuth helpers.

For each account, the approved future procedure should:

- Configure the Google provider in Supabase.
- Configure Google Cloud redirect URIs and the Supabase callback URI.
- Configure Vercel and Supabase redirect allowlists.
- Require exact email verification after the account signs in with Google.
- Record the Google identity only as an additional provider identity on the
  same verified Auth UUID.
- Do not merge accounts or trust display names.
- Decide and approve one explicit policy for existing users who sign in with a
  Google email that differs from the Base44 export email.
- Test OAuth in development before production.

Existing TOTP factors and recovery codes cannot be inferred from Base44.

## 6. TOTP MFA re-enrolment

The frontend already contains TOTP enrollment and challenge UI at `/mfa`.

The migration procedure should:

- Treat MFA as a new Supabase TOTP enrollment, not a carried Base44 factor.
- Require each account owner to sign in or verify an invitation/password reset.
- Direct enrolled users to `/mfa` and run `mfa.enroll({ factorType: "totp" })`.
- Require a successful TOTP challenge to confirm enrollment.
- Preserve existing verified factors if an account is already Supabase-managed.
- Never copy secrets or QR codes between systems.
- Decide whether MFA is optional or mandatory for the primary administrator.
- Test MFA after password, invitation, and Google login flows.

## 7. Secure primary administrator restoration

Primary administrator candidate:

- Name: Thawfeek Naziff
- Email: `thawfeeknaziff1@gmail.com`
- Base44 legacy ID: `6adb3dfbbc31436481cb6427`
- Public profile ID: `6aed75647d4dee1a9e6e6110`

Required approval gate:

1. Verify exactly one Supabase Auth row by exact email.
2. Verify that row's UUID independently.
3. Correlate the Base44 legacy ID and public profile evidence.
4. Create or verify the account through the approved invitation flow.
5. Add `legacy_user_map` for the Base44 legacy ID.
6. Add one `app_admins` row for the exact verified UUID through a server-side
   transaction or other separately reviewed privileged operation.
7. Verify `public.is_admin()` for that authenticated user.
8. Log and retain an audit trail outside source exports.

The browser and ordinary authenticated users must never be able to write
`app_admins`. The primary restore operation must remain server-side or in a
reviewed SQL Editor session, and must require explicit approval.

## 8. Handling the invited admin-role account

The `naziff2005@gmail.com` row is `invited/admin` in the Base44 export.

It must remain separate and have no automatic privilege. The future sequence
should be:

1. Keep the row as a Base44 export identity only until it has a verified Auth
   identity.
2. Confirm whether the account owner and exact email are authorized.
3. Recover no Base44 legacy ID or public profile by inference.
4. Create or invite only with explicit approval.
5. Never add it to `app_admins` solely because the export says `admin`.
6. Decide by separate security review whether it should become an application
   administrator after account verification.

## 9. Frontend and backend changes needed

Frontend changes may include:

- Add no account-management privileges before a protected server-side Edge
  Function exists.
- Remove or disable invitation and role-selection controls in the existing
  `UsersPanel` until they call a trusted server-side function.
- Do not treat the existing `base44.entities.User.update({ role })` call or
  export `role` field as `app_admins` authorization.
- Add an authenticated account-management page or protected admin workflow.
- Replace or supplement direct client registration if open signup is undesired.
- Improve setup/invitation state handling.
- Add Google provider configuration and callback test coverage.
- Add MFA enrollment/recovery guidance.
- Surface generic invitation/reset success states without account enumeration.
- Keep privacy acceptance and MFA redirect behavior intact.
- Verify that stale Base44 compatibility calls do not initiate invitations.

Backend changes may include:

- Add a protected Supabase Edge Function for invitations and account operations.
- Add server-side authorization against `app_admins`.
- Add exact-email allowlist validation and rate limits.
- Add transaction-safe legacy mapping and primary-admin restoration workflows.
- Define SMTP/Site URL/redirect configuration.
- Add audit logging for privileged operations.
- Optionally add an identity-verification endpoint or migration status table.

No schema change is required by this plan if `profiles`, `legacy_user_map`, and
`app_admins` are sufficient and the existing migration has been applied.

## 10. Proposed migration sequence

1. Freeze account and privilege changes.
2. Obtain an authoritative Supabase Auth row listing and resolve the Dashboard
   counter inconsistency.
3. Identify and verify all four exact emails and UUIDs.
4. Approve Google OAuth and MFA requirements.
5. Configure SMTP, Site URL, and redirect URLs.
6. Deploy a protected invitation Edge Function.
7. Invite ordinary accounts one at a time.
8. Have owners complete password setup or OAuth login.
9. Verify profiles and legacy mappings.
10. Reconcile application ownership fields.
11. Restore only the single verified primary administrator to `app_admins`.
12. Keep the invited admin-role account unprivileged until separate approval.
13. Run verification and rollback checks.

## 11. Outstanding blockers

- Exact Supabase UUIDs are unavailable.
- The Dashboard zero-row display conflicts with an estimated counter of 10.
- The four account emails require live exact Auth verification.
- The invited account has no legacy ID or public-profile evidence.
- SMTP, Google OAuth, and Vercel callback configuration require approval.
- TOTP factors and Base44 passwords cannot be migrated.
- Existing application relationship rows require mapped UUID re-ownership.
- Existing `app_admins` and `legacy_user_map` live contents require an
  authorized read-only review.

## 12. Decisions requiring approval

- Whether password setup uses invitations or password-reset emails.
- Whether Google OAuth account linking is enabled.
- Whether MFA is required for administrators or all users.
- Whether the invited admin-role account should ever receive privileges.
- Which authorized server-side mechanism performs admin restoration.
- Production and Vercel cutover timing.
- Whether a new Edge Function or existing backend tooling is approved.
