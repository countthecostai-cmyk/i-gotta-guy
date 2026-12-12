import { NextResponse } from "next/server";
import { corsHeaders, preflight } from "../cors";

export const dynamic = "force-dynamic";

/**
 * Public settings the iPhone app needs to talk to Supabase directly (the same
 * public URL and anon key the website already ships to every browser). The
 * app fetches them at start and keeps a copy, so no key lives in the app's
 * source or its build.
 */
export function GET(request: Request) {
  return NextResponse.json(
    {
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? null,
      supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? null,
    },
    { headers: { ...corsHeaders(request.headers.get("origin")), "Cache-Control": "no-store" } },
  );
}

export const OPTIONS = preflight;
