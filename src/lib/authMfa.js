import { supabase } from "@/lib/supabaseClient";

export async function loginWithMfa(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export function loginWithGoogle(returnTo) {
  return supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/mfa?returnTo=${encodeURIComponent(returnTo || "/")}`,
    },
  });
}
