import { supabase } from "@/lib/supabaseClient";

export class MfaError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.status = status;
  }

  get mustSignInAgain() {
    return this.status === 401;
  }
}

export function normalizeMfaError(error) {
  return new MfaError(error?.message || "MFA verification failed", error?.status);
}

export async function signInToManageMfa(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw normalizeMfaError(error);
  return data;
}

export async function signInWithProvider(provider, returnTo) {
  if (provider !== "google") throw new MfaError("Only Google OAuth is supported.");
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/mfa?returnTo=${encodeURIComponent(returnTo || "/")}`,
    },
  });
  if (error) throw normalizeMfaError(error);
}

export async function resumeMfa() {
  const { data } = await supabase.auth.getSession();
  return data?.session ? { access_token: data.session.access_token } : null;
}

export function finishSignIn(accessToken, returnTo) {
  if (accessToken) window.location.href = returnTo || "/";
}
