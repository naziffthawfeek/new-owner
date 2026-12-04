// Supabase client for the self-hosted app.
// Copy to src/lib/supabaseClient.js after moving the app off Base44.
//
// Only the anon (publishable) key belongs in the browser. The service_role key
// must never be shipped to the frontend: use it only inside Edge Functions.
import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error("Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in .env");
}

export const supabase = createClient(url, anonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    storageKey: "new-owner-auth",
  },
});