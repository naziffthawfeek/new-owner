import { createClient } from "@supabase/supabase-js";

// Configuration is resolved in this order:
// 1. build-time env vars (self-hosted / Vercel deployments)
// 2. runtime config loaded by main.jsx from /supabase-config.json
const runtime =
  typeof window !== "undefined" ? window.__SUPABASE_CONFIG__ : null;

const url = import.meta.env.VITE_SUPABASE_URL || runtime?.url;
const anonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  runtime?.anonKey;

if (!url || !anonKey) {
  throw new Error(
    "Missing Supabase configuration. Could not load /supabase-config.json, and VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set."
  );
}

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: "new-owner-auth",
  },
});