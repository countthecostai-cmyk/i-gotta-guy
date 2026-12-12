import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { isDeadToken, pushConfigured, sendApns } from "@/lib/push/apns";

export type NotificationType =
  | "job_requested" | "job_matching" | "job_accepted" | "job_declined"
  | "job_scheduled" | "job_en_route" | "job_arrived" | "job_in_progress"
  | "job_completed" | "job_cancelled" | "payment_received" | "payout_sent"
  | "new_message" | "new_review" | "guy_approved" | "guy_rejected"
  | "job_disputed"
  | "support_update";

/**
 * Sends an in-app notification to a user. Server-only: notifications are
 * always authored by trusted server code, never directly by a client
 * (clients cannot INSERT into other users' notification rows — see RLS).
 *
 * This is the single fan-out point for the notification architecture. Email
 * / SMS / push can be added here later per `type` without touching callers.
 */
export async function notify(
  userId: string,
  type: NotificationType,
  title: string,
  body: string = "",
  data: Record<string, unknown> = {},
) {
  const admin = createAdminClient();
  const { error } = await admin.from("notifications").insert({ user_id: userId, type, title, body, data });
  if (error) console.error("notify() failed", { userId, type, error });
  await sendPush(userId, title, body, data);
}

/**
 * The same message as an iPhone push, to each phone the person signed in on
 * and said yes to notifications. Never throws: a push problem must not break
 * the action that triggered it. Does nothing until Apple's key is set.
 */
async function sendPush(userId: string, title: string, body: string, data: Record<string, unknown>) {
  if (!pushConfigured()) return;
  try {
    const admin = createAdminClient();
    const { data: rows } = await admin.from("device_tokens").select("token").eq("user_id", userId);
    const tokens = (rows ?? []).map((r) => r.token);
    if (tokens.length === 0) return;
    const jobId = typeof data.jobId === "string" ? data.jobId : undefined;
    const results = await sendApns(tokens, { title, body, data: jobId ? { jobId } : {} });
    const dead = results.filter(isDeadToken).map((r) => r.token);
    if (dead.length) await admin.from("device_tokens").delete().in("token", dead);
    const failed = results.filter((r) => !r.ok && !isDeadToken(r));
    if (failed.length) console.error("push failed", { userId, failed: failed.map((r) => r.reason ?? r.status) });
  } catch (err) {
    console.error("push error", err);
  }
}
