import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { notify } from "@/lib/actions/notifications";
import type { Database } from "@/types/database";

type Job = Database["public"]["Tables"]["jobs"]["Row"];

/** What just happened on the payment page. */
export type PaymentEvent = "card_saved" | "venmo_saved" | "paid";

const NOTE: Record<PaymentEvent, string> = {
  card_saved: "system: card saved, customer pays after the job",
  venmo_saved: "system: Venmo saved, customer pays after the job",
  paid: "system-payment-confirmed",
};
const TITLE: Record<PaymentEvent, string> = { card_saved: "Card saved", venmo_saved: "Venmo saved", paid: "Payment confirmed" };
const BODY: Record<PaymentEvent, string> = {
  card_saved: "You'll pay after the job is done. We're finding you a Guy now.",
  venmo_saved: "You'll pay with Venmo after the job is done. We're finding you a Guy now.",
  paid: "We're finding you a Guy now.",
};

/**
 * Moves a job forward once the customer finished a hosted payment page
 * (Stripe Checkout or PayPal's Venmo approval): a new request starts
 * matching, and an accepted offer is finalized.
 */
export async function advanceJobAfterPayment(admin: SupabaseClient<Database>, job: Job, kind: PaymentEvent) {
  if (job.status === "REQUESTED") {
    await admin.from("jobs").update({ status: "MATCHING" }).eq("id", job.id);
    await admin.from("job_status_history").insert({
      job_id: job.id,
      status: "MATCHING",
      changed_by: null,
      note: NOTE[kind],
    });
    await notify(
      job.customer_id,
      "job_matching",
      TITLE[kind],
      BODY[kind],
      { jobId: job.id },
    );
  } else if (job.status === "QUOTED") {
    await admin.from("jobs").update({ status: "ACCEPTED" }).eq("id", job.id);
    await admin.from("job_status_history").insert({ job_id: job.id, status: "ACCEPTED", changed_by: null, note: "system-payment-confirmed" });
  } else if (job.status === "ACCEPTED" && job.guy_id) {
    // Multi-offer quote-acceptance path (acceptQuote() in jobs.ts). That
    // action already claims the job ACCEPTED + sets guy_id BEFORE
    // charging (so it stops showing as open the instant it's claimed),
    // but with a live processor it returns early on charge.redirectUrl
    // without finalizing the offer thread — that finalization happens
    // here, once the hosted Checkout actually completes.
    const { data: thread } = await admin
      .from("quotes")
      .select("id")
      .eq("job_id", job.id)
      .eq("guy_id", job.guy_id)
      .eq("status", "pending")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (thread) await admin.from("quotes").update({ status: "accepted" }).eq("id", thread.id);
    await admin.from("job_status_history").insert({ job_id: job.id, status: "ACCEPTED", changed_by: null, note: "system-payment-confirmed" });

    const { data: otherOpenThreads } = await admin
      .from("quotes")
      .select("id, guy_id, created_at")
      .eq("job_id", job.id)
      .eq("status", "pending")
      .neq("guy_id", job.guy_id)
      .order("created_at", { ascending: false });
    const latestByGuy = new Map<string, { id: string }>();
    for (const row of otherOpenThreads ?? []) {
      if (!latestByGuy.has(row.guy_id)) latestByGuy.set(row.guy_id, { id: row.id });
    }
    const idsToDecline = [...latestByGuy.values()].map((r) => r.id);
    if (idsToDecline.length) {
      await admin.from("quotes").update({ status: "declined" }).in("id", idsToDecline);
      for (const otherGuyId of latestByGuy.keys()) {
        await notify(otherGuyId, "job_declined", "Job filled", "The customer went with another Guy for this job.", { jobId: job.id });
      }
    }
    await notify(job.guy_id, "job_accepted", "Offer accepted!", "The customer accepted your offer. Time to get it scheduled.", { jobId: job.id });
  }
}
