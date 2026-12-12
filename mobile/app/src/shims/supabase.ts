import { createClient as createSupabase, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Stands in for both lib/supabase/server and lib/supabase/client inside the
 * app. There is one Supabase client on the phone, signed in as the customer
 * (session kept on the device), so pages' reads run under the same row
 * rules as on the website.
 */
let client: SupabaseClient<Database> | null = null;

export function initSupabase(url: string, anonKey: string) {
  client = createSupabase<Database>(url, anonKey, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
      storageKey: "igg.auth",
      storage: window.localStorage,
    },
  });
  return client;
}

export function getSupabase(): SupabaseClient<Database> {
  if (!client) throw new Error("Supabase isn't ready yet.");
  return client;
}

/** Same name and shape as the website's helpers (sync and async callers both work). */
export function createClient(): SupabaseClient<Database> {
  return getSupabase();
}
