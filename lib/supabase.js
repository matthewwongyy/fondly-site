import { createClient } from "@supabase/supabase-js";

// Server-side only — uses the service role key, which bypasses row-level
// security. Never import this file into a "use client" component, and
// never expose SUPABASE_SERVICE_ROLE_KEY to the browser.
export function supabaseAdmin() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { persistSession: false } }
  );
}
