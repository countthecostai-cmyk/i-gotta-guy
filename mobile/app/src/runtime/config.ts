/** The live site. The app's server actions and settings come from here. */
export const APP_URL: string =
  // "same-origin" is only for checking a build in a desktop browser on a preview of the site.
  import.meta.env.VITE_APP_URL === "same-origin" ? window.location.origin : import.meta.env.VITE_APP_URL;

type PublicConfig = { supabaseUrl: string; supabaseAnonKey: string };
const CACHE_KEY = "igg.config.v1";

/**
 * Loads the public Supabase settings from the site (the same values every
 * browser gets). A copy is kept so the app still opens without a connection.
 */
export async function loadPublicConfig(): Promise<PublicConfig | null> {
  const cached = readCache();
  try {
    const res = await fetch(`${APP_URL}/api/mobile/config`, { cache: "no-store" });
    if (res.ok) {
      const json = (await res.json()) as Partial<PublicConfig>;
      if (json.supabaseUrl && json.supabaseAnonKey) {
        const fresh = { supabaseUrl: json.supabaseUrl, supabaseAnonKey: json.supabaseAnonKey };
        localStorage.setItem(CACHE_KEY, JSON.stringify(fresh));
        return fresh;
      }
    }
  } catch {
    // Offline: fall back to the saved copy below.
  }
  return cached;
}

function readCache(): PublicConfig | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<PublicConfig>;
    return v.supabaseUrl && v.supabaseAnonKey ? { supabaseUrl: v.supabaseUrl, supabaseAnonKey: v.supabaseAnonKey } : null;
  } catch {
    return null;
  }
}
