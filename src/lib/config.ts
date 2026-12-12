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

/**
 * Who runs the service and how to reach them. Shown on /privacy, /terms and
 * /support (App Store Review needs a working support contact). Override per
 * deployment with env vars once the final business name and inbox are set.
 */
export const OPERATOR_NAME = process.env.NEXT_PUBLIC_OPERATOR_NAME || "I Gotta Guy";
export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL || "andre@softwarely.ai";
export const LEGAL_LAST_UPDATED = "December 10, 2026";
