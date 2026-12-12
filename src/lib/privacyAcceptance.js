import { supabase } from "@/lib/supabaseClient";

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
  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData?.session?.user;
  if (!user?.id) return;

  const { data: existing } = await supabase
    .from("policy_acceptances")
    .select("id")
    .eq("user_id", user.id)
    .eq("policy_version", PRIVACY_POLICY_VERSION)
    .limit(1);
  if (existing?.length) return;

  await supabase.from("policy_acceptances").insert({
    id: globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`,
    created_date: new Date().toISOString(),
    updated_date: new Date().toISOString(),
    created_by_id: user.id,
    user_id: user.id,
    user_email: user.email,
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