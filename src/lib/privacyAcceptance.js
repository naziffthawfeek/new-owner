import { base44 } from "@/api/base44Client";

export const PRIVACY_POLICY_VERSION = "October 2026";

const PENDING_KEY = "newowner_privacy_pending";

/**
 * Remembers that the visitor accepted the Privacy Policy before being sent to
 * an OAuth provider, so the acceptance can be recorded once they come back.
 */
export function markPrivacyAcceptedForNextLogin() {
  try {
    localStorage.setItem(
      PENDING_KEY,
      JSON.stringify({ at: new Date().toISOString(), version: PRIVACY_POLICY_VERSION })
    );
  } catch (error) {
    console.error(error);
  }
}

async function saveAcceptance(source, acceptedAt) {
  const me = await base44.auth.me();
  if (!me?.id) return;

  const page = await base44.entities.PolicyAcceptance.filter(
    { user_id: me.id, policy_version: PRIVACY_POLICY_VERSION },
    { limit: 1 }
  );
  const existing = page?.items || [];
  if (existing.length) return;

  await base44.entities.PolicyAcceptance.create({
    user_id: me.id,
    user_email: me.email,
    accepted_at: acceptedAt || new Date().toISOString(),
    policy_version: PRIVACY_POLICY_VERSION,
    source,
  });
}

export async function recordPrivacyAcceptance(source) {
  try {
    await saveAcceptance(source);
  } catch (error) {
    console.error(error);
  }
}

export async function flushPendingPrivacyAcceptance() {
  let pending = null;
  try {
    pending = JSON.parse(localStorage.getItem(PENDING_KEY) || "null");
  } catch (error) {
    pending = null;
  }
  if (!pending) return;
  try {
    localStorage.removeItem(PENDING_KEY);
  } catch (error) {
    console.error(error);
  }
  try {
    await saveAcceptance("google", pending.at);
  } catch (error) {
    console.error(error);
  }
}