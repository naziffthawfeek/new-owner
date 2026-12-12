import { createClient } from "@supabase/supabase-js";
import publicConfig from "../../supabase/public-config.json";

// Build-time env vars win (self-hosted / Vercel deployments). Otherwise the
// project's public settings bundled with the app are used.
const url = import.meta.env.VITE_SUPABASE_URL || publicConfig.url;
const anonKey =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  publicConfig.anonKey;

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: "new-owner-auth",
  },
});