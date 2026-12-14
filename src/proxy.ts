import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/types/database";

const PROTECTED_PREFIXES = ["/app", "/guy", "/admin"];

// The iPhone app loads this site with "IGottaGuyApp" added to its user agent
// (see capacitor.config.ts). Inside the app we skip the marketing home page
// and the sample-data tour and go straight to the person's home, or to the
// customer home in browse mode for someone not signed in yet.
const NATIVE_APP_UA = "IGottaGuyApp";

function isNativeApp(request: NextRequest): boolean {
  return (request.headers.get("user-agent") ?? "").includes(NATIVE_APP_UA);
}

function isNativeEntryPath(path: string): boolean {
  return path === "/" || path === "/demo" || path.startsWith("/demo/");
}

// Plain `path.startsWith(p)` would also match "/apple-icon" against "/app"
// (it's a literal character prefix) and incorrectly gate it behind login —
// require an exact segment match instead.
function isProtectedPath(path: string): boolean {
  if (isGuestBrowsePath(path)) return false;
  return PROTECTED_PREFIXES.some((p) => path === p || path.startsWith(`${p}/`));
}

// Customers can look around before making an account (App Store Review
// 5.1.1: don't force sign-in for features that aren't account based). The
// customer home (services and prices) and each service's request form are
// open to guests, and so are the Bookings, Addresses and Profile tabs,
// which show a guest view instead of a sign-in wall.
function isGuestBrowsePath(path: string): boolean {
  return (
    path === "/app" ||
    path === "/app/jobs" ||
    path === "/app/addresses" ||
    path === "/app/profile" ||
    /^\/app\/request\/[a-z0-9-]+$/.test(path)
  );
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // Supabase not configured yet. Public/marketing pages still render fine
  // (they guard their own data fetches), but anything behind auth would
  // crash calling supabase.auth.getUser() with no project configured — send
  // those requests to a friendly explainer instead of a 500.
  if (!supabaseUrl || !supabaseAnonKey) {
    const path = request.nextUrl.pathname;
    if (isProtectedPath(path)) {
      return NextResponse.rewrite(new URL("/setup-required", request.url));
    }
    return response;
  }

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const path = request.nextUrl.pathname;

  if (isNativeApp(request) && isNativeEntryPath(path)) {
    if (!user) return NextResponse.redirect(new URL("/app", request.url));
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    const home = profile?.role === "admin" ? "/admin" : profile?.role === "guy" ? "/guy" : "/app";
    return NextResponse.redirect(new URL(home, request.url));
  }

  if (isProtectedPath(path) && !user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", path);
    return NextResponse.redirect(loginUrl);
  }

  if ((path === "/admin" || path.startsWith("/admin/")) && user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();
    if (profile?.role !== "admin") {
      return NextResponse.redirect(new URL("/app", request.url));
    }
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)"],
};
