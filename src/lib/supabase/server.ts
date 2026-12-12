import { createServerClient } from "@supabase/ssr";
import { createClient as createPlainClient, type SupabaseClient } from "@supabase/supabase-js";
import { cookies, headers } from "next/headers";
import type { Database } from "@/types/database";

/** Headers the iPhone app sends with its own session (see /api/mobile/action). */
export const MOBILE_ACCESS_HEADER = "x-igg-access-token";
export const MOBILE_REFRESH_HEADER = "x-igg-refresh-token";

/**
 * Supabase client for use in Server Components, Route Handlers, and Server
 * Actions. Reads the caller's session from cookies — respects RLS as that
 * user. This is the client you want for almost everything.
 *
 * The iPhone app has no cookies on this domain (its screens are bundled in
 * the app), so its calls to /api/mobile/action carry the session in two
 * headers instead. When those are present the client is signed in with them,
 * so every server action still runs as that user under RLS.
 */
export async function createClient(): Promise<SupabaseClient<Database>> {
  const headerStore = await headers();
  const accessToken = headerStore.get(MOBILE_ACCESS_HEADER);
  const refreshToken = headerStore.get(MOBILE_REFRESH_HEADER);

  if (accessToken && refreshToken) {
    const client = createPlainClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } },
    );
    const { error } = await client.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
    if (error) console.error("[supabase/server] mobile session rejected:", error.message);
    return client;
  }

  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // setAll called from a Server Component — middleware handles refresh instead.
          }
        },
      },
    },
  ) as unknown as SupabaseClient<Database>;
}
