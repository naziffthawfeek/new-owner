export const MIGRATION_ACCOUNT_EMAILS = Object.freeze([
  "thawfeeknaziff1@gmail.com",
  "nuranaz77@gmail.com",
  "tnaziff2005@gmail.com",
  "naziff2005@gmail.com",
]);

export function normalizeEmail(value) {
  return typeof value === "string" ? value.trim().toLowerCase() : "";
}

export function isMigrationAccountEmail(value) {
  return MIGRATION_ACCOUNT_EMAILS.includes(normalizeEmail(value));
}

export function validateInvitationRequest(body) {
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { ok: false, reason: "invalid_request" };
  }

  const keys = Object.keys(body);
  if (keys.length !== 1 || keys[0] !== "email") {
    return { ok: false, reason: "invalid_request" };
  }

  const email = normalizeEmail(body.email);
  if (!email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, reason: "invalid_email" };
  }
  if (!isMigrationAccountEmail(email)) {
    return { ok: false, reason: "email_not_allowlisted" };
  }
  return { ok: true, email };
}

export function validateGoogleOAuthSession(session) {
  const user = session?.user;
  if (!user) return { ok: false, reason: "no_session" };

  const identities = Array.isArray(user.identities) ? user.identities : [];
  const google = identities.find((identity) => identity.provider === "google");
  if (!google) return { ok: false, reason: "not_google" };

  const email = normalizeEmail(user.email);
  const identityEmail = normalizeEmail(
    google.identity_data?.email || google.identity_data?.email_address,
  );
  if (!email || !identityEmail) {
    return { ok: false, reason: "missing_email" };
  }
  if (!user.email_confirmed_at) {
    return { ok: false, reason: "email_not_confirmed" };
  }
  if (email !== identityEmail) {
    return { ok: false, reason: "oauth_identity_mismatch" };
  }
  if (google.identity_data?.email_verified !== true) {
    return { ok: false, reason: "google_email_not_verified" };
  }
  return { ok: true, email };
}

export function canRemoveMfaFactor({ accountEmail, accountRole, assuranceLevel }) {
  if (!accountEmail) return false;
  if (accountRole === "admin" || isMigrationAccountEmail(accountEmail)) return false;
  return assuranceLevel === "aal2";
}

export function rejectEditableRole(payload) {
  if (payload && Object.prototype.hasOwnProperty.call(payload, "role")) {
    return { ok: false, reason: "client_role_change_forbidden" };
  }
  return { ok: true };
}

export function classifyInvitationAccount(existingUsers, email) {
  const normalized = normalizeEmail(email);
  const existing = Array.isArray(existingUsers)
    && existingUsers.some((user) => normalizeEmail(user?.email) === normalized);
  return existing ? { status: "existing" } : { status: "eligible" };
}

export function validateIdempotencyKey(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{16,128}$/.test(value);
}

export function claimInvitationOperation(operation, nowMs = Date.now()) {
  if (!operation) return { ok: true, state: "started" };
  const expiresMs = operation.expires_at_ms;
  if (typeof expiresMs === "number" && expiresMs <= nowMs) {
    return { ok: true, state: "retry" };
  }
  if (operation.status === "completed") {
    return {
      ok: true,
      state: "completed",
      response_status: operation.response_status,
      response_body: operation.response_body,
    };
  }
  if (operation.status === "failed") return { ok: true, state: "retry" };
  if (operation.status === "in_progress") return { ok: false, state: "conflict" };
  return { ok: true, state: "retry" };
}
