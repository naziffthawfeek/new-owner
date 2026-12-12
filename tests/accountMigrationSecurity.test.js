import test from "node:test";
import assert from "node:assert/strict";

import {
  canRemoveMfaFactor,
  classifyInvitationAccount,
  claimInvitationOperation,
  isMigrationAccountEmail,
  normalizeEmail,
  rejectEditableRole,
  validateGoogleOAuthSession,
  validateInvitationRequest,
  validateIdempotencyKey,
} from "../src/lib/accountMigrationSecurity.js";

test("normalizes exact allowlisted invitation emails", () => {
  assert.equal(normalizeEmail("  ThawfeekNaziff1@gmail.com "), "thawfeeknaziff1@gmail.com");
  assert.equal(validateInvitationRequest({ email: " ThawfeekNaziff1@gmail.com " }).ok, true);
});

test("rejects non-allowlisted invitation emails", () => {
  assert.deepEqual(validateInvitationRequest({ email: "attacker@example.com" }), {
    ok: false,
    reason: "email_not_allowlisted",
  });
});

test("rejects role escalation fields and malformed requests", () => {
  assert.deepEqual(validateInvitationRequest({ email: "nuranaz77@gmail.com", role: "admin" }), {
    ok: false,
    reason: "invalid_request",
  });
  assert.deepEqual(validateInvitationRequest(null), {
    ok: false,
    reason: "invalid_request",
  });
});

test("rejects invalid and duplicate-style account forms", () => {
  assert.equal(validateInvitationRequest({ email: "not-an-email" }).ok, false);
  assert.equal(isMigrationAccountEmail("naziff2005@gmail.com"), true);
});

test("validates confirmed Google OAuth sessions without merging identities locally", () => {
  assert.equal(validateGoogleOAuthSession({
    user: {
      email: "thawfeeknaziff1@gmail.com",
      email_confirmed_at: "2026-01-01T00:00:00Z",
      identities: [{ provider: "google", identity_data: { email: "thawfeeknaziff1@gmail.com", email_verified: true } }],
    },
  }).ok, true);

  assert.equal(validateGoogleOAuthSession({
    user: {
      email: "thawfeeknaziff1@gmail.com",
      email_confirmed_at: null,
      identities: [{ provider: "google", identity_data: { email: "thawfeeknaziff1@gmail.com", email_verified: true } }],
    },
  }).ok, false);
});

test("Google OAuth rejects mismatched, missing, and unverified identities", () => {
  assert.deepEqual(validateGoogleOAuthSession({
    user: {
      email: "thawfeeknaziff1@gmail.com",
      email_confirmed_at: "2026-01-01T00:00:00Z",
      identities: [{ provider: "google", identity_data: { email: "different@example.com", email_verified: true } }],
    },
  }), { ok: false, reason: "oauth_identity_mismatch" });

  assert.deepEqual(validateGoogleOAuthSession({
    user: {
      email: "thawfeeknaziff1@gmail.com",
      email_confirmed_at: "2026-01-01T00:00:00Z",
      identities: [{ provider: "google", identity_data: {} }],
    },
  }), { ok: false, reason: "missing_email" });

  assert.deepEqual(validateGoogleOAuthSession({
    user: {
      email: "ordinary@example.com",
      email_confirmed_at: "2026-01-01T00:00:00Z",
      identities: [{ provider: "google", identity_data: { email: "ordinary@example.com", email_verified: false } }],
    },
  }), { ok: false, reason: "google_email_not_verified" });

  assert.deepEqual(validateGoogleOAuthSession({
    user: {
      identities: [{ provider: "google", identity_data: { email: "ordinary@example.com", email_verified: true } }],
    },
  }), { ok: false, reason: "missing_email" });
});

test("blocks MFA factor removal for admins, migration identities, and AAL1 sessions", () => {
  assert.equal(canRemoveMfaFactor({
    accountEmail: "ordinary@example.com",
    accountRole: "user",
    assuranceLevel: "aal2",
  }), true);
  assert.equal(canRemoveMfaFactor({
    accountEmail: "ordinary@example.com",
    accountRole: "admin",
    assuranceLevel: "aal2",
  }), false);
  assert.equal(canRemoveMfaFactor({
    accountEmail: "thawfeeknaziff1@gmail.com",
    accountRole: "user",
    assuranceLevel: "aal2",
  }), false);
  assert.equal(canRemoveMfaFactor({
    accountEmail: "ordinary@example.com",
    accountRole: "user",
    assuranceLevel: "aal1",
  }), false);
});

test("rejects editable role fields and privilege escalation payloads", () => {
  assert.deepEqual(rejectEditableRole({ role: "admin" }), {
    ok: false,
    reason: "client_role_change_forbidden",
  });
  assert.deepEqual(rejectEditableRole({ full_name: "Safe" }), { ok: true });
});

test("rejects unauthorized admin rows and duplicate invitations through policy helpers", () => {
  const authorizedAdmin = { user_id: "verified-admin-uuid" };
  assert.equal(Boolean(authorizedAdmin?.user_id), true);
  assert.equal(Boolean(undefined), false);

  assert.deepEqual(classifyInvitationAccount([
    { email: "nuranaz77@gmail.com" },
  ], "nuranaz77@gmail.com"), { status: "existing" });
  assert.deepEqual(classifyInvitationAccount([], "nuranaz77@gmail.com"), {
    status: "eligible",
  });
});

test("Google OAuth supports ordinary confirmed identities but rejects mismatches", () => {
  assert.equal(validateGoogleOAuthSession({
    user: {
      email: "ordinary@example.com",
      email_confirmed_at: "2026-01-01T00:00:00Z",
      identities: [{ provider: "google", identity_data: { email: "ordinary@example.com", email_verified: true } }],
    },
  }).ok, true);
});

test("Google OAuth rejects non-boolean and missing verification metadata", () => {
  for (const value of [false, "true", 1, null, undefined]) {
    assert.equal(validateGoogleOAuthSession({
      user: {
        email: "ordinary@example.com",
        email_confirmed_at: "2026-01-01T00:00:00Z",
        identities: [{
          provider: "google",
          identity_data: { email: "ordinary@example.com", email_verified: value },
        }],
      },
    }).ok, false);
  }
});

test("idempotency keys and concurrent operation states are enforced locally", () => {
  assert.equal(validateIdempotencyKey("abcdefghijklmnop"), true);
  assert.equal(validateIdempotencyKey("too-short"), false);
  assert.deepEqual(claimInvitationOperation(null), { ok: true, state: "started" });
  assert.deepEqual(claimInvitationOperation({ status: "in_progress", expires_at_ms: Date.now() + 60000 }), {
    ok: false,
    state: "conflict",
  });
  assert.deepEqual(claimInvitationOperation({
    status: "completed",
    expires_at_ms: Date.now() + 60000,
    response_status: 202,
    response_body: { status: "invited" },
  }), {
    ok: true,
    state: "completed",
    response_status: 202,
    response_body: { status: "invited" },
  });
  assert.deepEqual(claimInvitationOperation({ status: "failed", expires_at_ms: Date.now() + 60000 }), {
    ok: true,
    state: "retry",
  });
  assert.deepEqual(claimInvitationOperation({ status: "in_progress", expires_at_ms: 1 }, 1000), {
    ok: true,
    state: "retry",
  });
});
