# Phase 3C.2 - Independent Security Audit

Status: read-only independent review complete. No SQL, account, invitation,
deployment, database, production, or privilege operation was performed.

## Final determination

**FAIL - security remediation remains necessary.**

The OAuth and SQL permission foundations are generally sound, but concurrent
idempotency can allow duplicate invitations and the MFA unenrollment restriction
is bypassable through the Supabase client API. These findings require correction
before proceeding beyond preparation.

## Validation executed

| Check | Exit status | Result |
|---|---|---|
| `npm.cmd test` | 0 | 11 tests passed, 0 failed |
| `npm.cmd run lint` | 0 | No ESLint errors |
| `npm.cmd run build` | 0 | Vite production build completed; existing environment-variable and bundle-size warnings remain |

The tests cover local helper behavior only. They do not execute the Edge
Function, PostgreSQL RPCs, Supabase Auth, MFA APIs, or live RLS.

## Findings

### 1. Direct MFA unenrollment bypass

Classification: **HIGH**

- Exact file and lines:
  [Mfa.jsx](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/pages/Mfa.jsx:148)
  [Mfa.jsx](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/pages/Mfa.jsx:164)
  [accountMigrationSecurity.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/lib/accountMigrationSecurity.js:63)
- Evidence: The UI checks AAL2 and local email/role, then calls
  `supabase.auth.mfa.unenroll()` directly. The helper does not become a
  server-side authorization boundary.
- Exploit/failure scenario: A browser-capable caller can invoke the Supabase MFA
  API outside the React handler and remove a factor. A direct caller can also
  ignore the local `accountRole` value.
- Fixed locally: Partially. AAL2 is checked and UI removal is blocked for
  migration and admin identities.
- Live Supabase verification: Required. Server-side MFA policy or a
  privileged recovery workflow must be separately verified.
- Recommended correction: Provide a backend-authorized MFA recovery procedure,
  require exact identity verification and a fresh AAL2 session, log factor
  changes, and prevent direct browser unenrollment where the security policy
  requires it.

### 2. MFA administrator and migration-account protection

Classification: **MEDIUM**

- Exact file and lines:
  [accountMigrationSecurity.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/lib/accountMigrationSecurity.js:63)
  [AuthContext.jsx](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/lib/AuthContext.jsx:82)
- Evidence: Removal is blocked for any local `accountRole === "admin"` and for
  allowlisted migration emails. It is not derived only from `app_admins` inside
  the MFA helper.
- Exploit/failure scenario: Stale or inconsistent frontend role/profile state
  can change UI behavior. Direct API calls remain available regardless.
- Fixed locally: Partially.
- Live Supabase verification: Required for factor state and any server-side
  recovery mechanism.
- Recommended correction: Use server authorization and AAL/session verification
  rather than frontend email or role values.

### 3. OAuth exact normalized email matching

Classification: **PASS**

- Exact file and lines:
  [accountMigrationSecurity.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/lib/accountMigrationSecurity.js:36)
  [Login.jsx](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/pages/Login.jsx:35)
- Evidence: The session email and Google identity email are normalized and
  compared exactly; missing or mismatched values fail closed.
- Exploit/failure scenario: A mismatched Google identity should not continue.
- Fixed locally: Yes, for the callback helper.
- Live Supabase verification: Required to confirm live identity metadata and
  provider linking behavior.
- Recommended correction: None for exact matching. Add server-side identity
  verification for linked identities when live migration begins.

### 4. OAuth verified-email handling

Classification: **MEDIUM**

- Exact file and lines:
  [accountMigrationSecurity.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/lib/accountMigrationSecurity.js:45)
- Evidence: The check requires `user.email_confirmed_at`, but Google
  verification is accepted if `google.email_confirmed_at` is truthy or
  `identity_data.email_verified` is truthy.
- Exploit/failure scenario: Metadata supplied as the string `"false"` is truthy
  and could be treated as verified. Unexpected provider metadata shapes could
  weaken fail-closed behavior.
- Fixed locally: Partially.
- Live Supabase verification: Required to confirm the exact provider metadata
  fields and types returned.
- Recommended correction: Require strict boolean `true` or a validated
  provider timestamp, and reject all unknown, boolean-false, string-false,
  missing, or unexpected metadata shapes.

### 5. OAuth unintended account linking

Classification: **PASS**

- Exact file and lines:
  [accountMigrationSecurity.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/lib/accountMigrationSecurity.js:36)
  [Login.jsx](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/pages/Login.jsx:35)
- Evidence: The repository has no custom display-name or profile-based linking
  implementation. It compares exact Supabase and Google emails and rejects
  mismatch/missing verification.
- Fixed locally: Yes for repository code.
- Live Supabase verification: Required because Supabase provider/account
  linking behavior is external.
- Recommended correction: Verify and document live account-linking policy
  before migration.

### 6. Edge JWT authentication

Classification: **PASS**

- Exact file and lines:
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:39)
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:52)
  [invite-user/config.toml](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/config.toml:1)
- Evidence: A Bearer JWT is required, `admin.auth.getUser(jwt)` verifies the
  caller, and `verify_jwt = true` is configured.
- Fixed locally: Yes.
- Live Supabase verification: Required for gateway deployment behavior.
- Recommended correction: Add live invalid-token and expired-token tests.

### 7. Server-side administrator authorization

Classification: **PASS**

- Exact file and lines:
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:65)
  [0001_schema.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0001_schema.sql:16)
- Evidence: The verified caller UUID is queried against `app_admins` before
  invitation processing. Missing/error rows return `403`.
- Fixed locally: Yes.
- Live Supabase verification: Required for live `app_admins` contents and RPC
  deployment.
- Recommended correction: Add live unauthorized-caller tests.

### 8. Service-role key isolation

Classification: **PASS**

- Exact file and lines:
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:46)
  [supabaseClient.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/src/lib/supabaseClient.js:3)
- Evidence: The service-role key is read only from Edge environment variables.
  Stable response codes do not expose it.
- Fixed locally: Yes.
- Live Supabase verification: Required for hosted secret configuration.
- Recommended correction: Configure and verify secrets only after deployment
  approval.

### 9. Distributed invitation rate limiting

Classification: **PASS**

- Exact file and lines:
  [0002_invitation_security.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0002_invitation_security.sql:29)
  [0002_invitation_security.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0002_invitation_security.sql:35)
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:72)
- Evidence: The Edge Function calls an atomic database upsert RPC keyed by
  verified caller UUID. RPC errors fail closed.
- Fixed locally: Yes in repository code.
- Live Supabase verification: Required because the migration and RPC are not
  executed/deployed.
- Recommended correction: Execute only after approved migration and test
  window rollover and multi-instance behavior.

### 10. Idempotency unique constraint

Classification: **PASS**

- Exact file and lines:
  [0002_invitation_security.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0002_invitation_security.sql:12)
- Evidence: `invitation_operations` has a primary key covering caller, key,
  and normalized email.
- Fixed locally: Partially. The key scopes an operation but does not prevent
  same-key reuse for a different email.
- Live Supabase verification: Required.
- Recommended correction: Reject same-key/different-email reuse and bind a
  completion to the exact operation claim.

### 11. Concurrent idempotency claim race

Classification: **CRITICAL**

- Exact file and lines:
  [0002_invitation_security.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0002_invitation_security.sql:115)
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:119)
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:132)
- Evidence: An existing `in_progress` row is returned unchanged. The Edge
  Function sees `in_progress` as authorized to proceed; it does not know
  whether this request acquired the operation.
- Exploit/failure scenario: Two concurrent requests can both pass
  `begin_invitation_operation`, both pass duplicate checks, and both call
  `inviteUserByEmail`.
- Fixed locally: No.
- Live Supabase verification: Required, but the local SQL logic remains
  incomplete even before deployment.
- Recommended correction: Return `acquired`, `completed`, or `conflict` with
  a unique operation attempt ID. Only the acquired attempt may invoke the
  invitation API. Reject same-key/different-email reuse.

### 12. Stale completion and retry handling

Classification: **HIGH**

- Exact file and lines:
  [0002_invitation_security.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0002_invitation_security.sql:163)
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:145)
- Evidence: `complete_invitation_operation` updates by caller/key/email only.
  It has no attempt ID or expected prior state.
- Exploit/failure scenario: A stale or concurrent attempt may overwrite the
  final result or mark a successful operation failed.
- Fixed locally: No.
- Live Supabase verification: Required after correction.
- Recommended correction: Add attempt/lease identity and condition completion
  updates on both operation status and attempt ID.

### 13. Duplicate-account lookup scope

Classification: **MEDIUM**

- Exact file and lines:
  [invite-user/index.ts](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/functions/invite-user/index.ts:136)
- Evidence: Duplicate lookup pages through at most 10 pages of 100 users.
- Exploit/failure scenario: A target beyond the 1000-user boundary could be
  missed, allowing a duplicate invitation call.
- Fixed locally: Partially.
- Live Supabase verification: Required.
- Recommended correction: Use exact-email lookup if available, or loop until
  exhaustion rather than stopping at 1000; add a database uniqueness assertion.

### 14. RPC search path and privilege safety

Classification: **PASS**

- Exact file and lines:
  [0002_invitation_security.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0002_invitation_security.sql:36)
  [0002_invitation_security.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0002_invitation_security.sql:91)
  [0002_invitation_security.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0002_invitation_security.sql:150)
- Evidence: Functions use `SECURITY DEFINER` with `search_path = public, pg_temp`.
  Tables and functions revoke client privileges and grant only `service_role`.
- Fixed locally: Yes.
- Live Supabase verification: Required for applied role privileges.
- Recommended correction: None before deployment; retain explicit `service_role`
  execution and add live grant verification.

### 15. RLS and direct privilege escalation

Classification: **PASS**

- Exact file and lines:
  [0001_schema.sql](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/migrations/0001_schema.sql:16)
  [base44Shim.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/supabase/adapter/base44Shim.js:141)
- Evidence: `app_admins` is RLS-protected and revoked from client roles.
  Repository adapter payloads reject `role` fields.
- Fixed locally: Yes.
- Live Supabase verification: Required for deployed RLS.
- Recommended correction: Add live direct-API negative tests.

### 16. Missing concurrency and integration tests

Classification: **HIGH**

- Exact file and lines:
  [accountMigrationSecurity.test.js](/C:/Users/Naziff%20Thawfeek/Desktop/New%20owner/new-owner/tests/accountMigrationSecurity.test.js:1)
- Evidence: The suite contains 11 helper tests but no Edge/SQL concurrency
  tests, direct MFA API tests, unauthorized RPC tests, or live RLS tests.
- Fixed locally: No.
- Live Supabase verification: Required.
- Recommended correction: Add mocked Edge authorization tests and separate
  local SQL integration tests using a disposable database if available.

## Report consistency findings

The Phase 3C.1 and Phase 3C.2 reports state that persistent idempotency and
distributed rate limiting are fixed locally; this audit agrees only about the
local implementation. The reports should not call concurrent idempotency fully
resolved, because the RPC/Edge race remains.

The Phase 3C.2 report also describes an "in-progress conflict" as a normal
result; the current Edge code does not implement that conflict and proceeds
instead.

## Missing security test coverage

- Concurrent `begin_invitation_operation` calls.
- Same idempotency key reused with a different email.
- Stale completion after a concurrent or retry attempt.
- Duplicate invite after more than 1000 Auth users.
- Direct MFA unenrollment API call from an authenticated browser.
- MFA AAL1/AAL2 transitions and expired challenges.
- Strict boolean/metadata OAuth verification values.
- Unauthorized `service_role` RPC alternatives and direct `app_admins` writes.
- RLS tests for `anon`, `authenticated`, and `service_role`.
- Invalid JWT, expired JWT, and no `app_admins` row.
- Rate-window rollover and multi-instance behavior.
- Oversized, malformed, and chunked JSON input.

## Final determination

**FAIL - security remediation remains necessary.**

The implementation passes local tests and lint/build checks, but the concurrent
idempotency claim can allow duplicate side effects and the MFA unenrollment
boundary remains client-side. Local code must be corrected before this work is
considered safe to proceed to later migration preparation.
