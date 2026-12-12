import { ActionError } from "@/lib/actions/errors";
import { getSupabase } from "../shims/supabase";
import { APP_URL } from "./config";
import { navigate, refreshScreens } from "./nav";

/**
 * Runs one of the website's server actions for the app: posts it to
 * /api/mobile/action with the customer's session in headers, and handles
 * the answer the way Next would (returned value, ActionError, redirect).
 */
export async function callAction(module: string, name: string, args: unknown[]): Promise<unknown> {
  const supabase = getSupabase();

  // Signing out happens on the phone: there's no website cookie to clear.
  if (module === "auth" && name === "signOut") {
    const { forgetPushToken } = await import("./push");
    await forgetPushToken();
    await supabase.auth.signOut({ scope: "local" });
    navigate("/app", { replace: true });
    return new Promise(() => {});
  }

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const headers: Record<string, string> = { "content-type": "application/json" };
  if (session) {
    headers["x-igg-access-token"] = session.access_token;
    headers["x-igg-refresh-token"] = session.refresh_token;
  }

  let res: Response;
  try {
    res = await fetch(`${APP_URL}/api/mobile/action`, {
      method: "POST",
      headers,
      body: JSON.stringify({ module, name, args }),
    });
  } catch {
    throw new ActionError("No connection. Check your internet and try again.");
  }

  let body: { result?: unknown; redirect?: string; actionError?: string; error?: string } = {};
  try {
    body = await res.json();
  } catch {
    // fall through to the generic error
  }

  if (body.actionError) throw new ActionError(body.actionError);
  if (!res.ok) throw new Error(body.error || "Something went wrong. Please try again.");

  // A guest booking hands back the new customer's session: keep it on the phone.
  const result = body.result as { ok?: boolean; session?: { access_token: string; refresh_token: string } } | null;
  if (module === "guest" && name === "startGuestBooking" && result?.ok && result.session) {
    await supabase.auth.setSession(result.session);
    delete result.session;
  }

  if (module === "account" && name === "deleteMyAccount" && result?.ok) {
    await supabase.auth.signOut({ scope: "local" });
  }

  // Right after a booking is the moment to offer job updates.
  const booked =
    (module === "jobs" && name === "createJobRequest") || (module === "guest" && name === "startGuestBooking" && result?.ok);
  if (booked && (body.redirect || result)) {
    void import("./push").then((p) => p.askForPushAfterBooking());
  }

  if (body.redirect) {
    navigate(body.redirect);
    refreshScreens();
    return new Promise(() => {});
  }

  return body.result ?? undefined;
}
