export const isSupabaseConfigured = Boolean(
  process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
);

export const SITE_NAME = "I Gotta Guy";
export const SITE_TAGLINE = "Need something done? We got a guy.";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://igottaguy.com";

/**
 * The services I Gotta Guy actually offers right now. Every customer- and
 * Guy-facing catalog query filters to these slugs, so anything else left
 * active in the database stays hidden until it's added here.
 */
export const OFFERED_SERVICE_SLUGS: string[] = ["lawn-mowing", "tree-trimming"];
