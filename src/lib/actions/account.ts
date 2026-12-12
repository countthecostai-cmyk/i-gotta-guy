"use server";

import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Self-service account deletion (App Store Review guideline 5.1.1(v)).
 *
 * Deletes the login and the profile. Cascades remove addresses, messages,
 * reviews, notifications, support tickets and the Guy profile. Job, payment
 * and payout rows are kept for bookkeeping but no longer point at the person
 * (see migration 0025). Returns a plain result so the message survives
 * production builds.
 */
type Result = { ok: true } | { ok: false; error: string };

// Work that is under way or holding money: finish or cancel it first.
const IN_FLIGHT = ["ACCEPTED", "SCHEDULED", "EN_ROUTE", "ARRIVED", "IN_PROGRESS", "DISPUTED", "PAYOUT_PENDING"];
// Open requests a customer can still cancel from the job page (with any refund).
const OPEN_REQUESTS = ["REQUESTED", "MATCHING", "QUOTED"];

function storagePathFromPublicUrl(url: string) {
  const marker = "/object/public/job-photos/";
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length).split("?")[0]);
}

export async function deleteMyAccount(input: { confirm: string }): Promise<Result> {
  if (input?.confirm?.trim().toUpperCase() !== "DELETE") return { ok: false, error: 'Type DELETE to confirm.' };

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };

  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role === "admin") return { ok: false, error: "Admin accounts can't be deleted from the app." };

  const { data: jobs, error: jobsErr } = await admin
    .from("jobs")
    .select("id, status, customer_id, guy_id")
    .or(`customer_id.eq.${user.id},guy_id.eq.${user.id}`);
  if (jobsErr) return { ok: false, error: "We couldn't check your jobs. Please try again." };

  const inFlight = (jobs ?? []).filter((j) => IN_FLIGHT.includes(j.status));
  if (inFlight.length > 0) {
    return {
      ok: false,
      error: `You have ${inFlight.length} job${inFlight.length === 1 ? "" : "s"} in progress. Finish or cancel ${inFlight.length === 1 ? "it" : "them"} first, or contact support and we'll help.`,
    };
  }
  const openRequests = (jobs ?? []).filter((j) => j.customer_id === user.id && OPEN_REQUESTS.includes(j.status));
  if (openRequests.length > 0) {
    return {
      ok: false,
      error: `You have ${openRequests.length} open request${openRequests.length === 1 ? "" : "s"}. Cancel ${openRequests.length === 1 ? "it" : "them"} from My jobs first so any payment is refunded.`,
    };
  }

  // Remove photos this person uploaded (their yard, their work).
  const { data: photos } = await admin.from("job_photos").select("id, url").eq("uploaded_by", user.id);
  const paths = (photos ?? []).map((p) => storagePathFromPublicUrl(p.url)).filter((p): p is string => Boolean(p));
  if (paths.length > 0) await admin.storage.from("job-photos").remove(paths);
  if (photos && photos.length > 0) await admin.from("job_photos").delete().in("id", photos.map((p) => p.id));

  const { error: deleteErr } = await admin.auth.admin.deleteUser(user.id);
  if (deleteErr) {
    console.error("deleteMyAccount failed", { userId: user.id, deleteErr });
    return { ok: false, error: "We couldn't delete your account just now. Please try again or contact support." };
  }

  await supabase.auth.signOut();
  return { ok: true };
}
