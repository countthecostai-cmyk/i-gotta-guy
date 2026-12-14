"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getPaymentProcessor } from "@/lib/payments";
import { chargeSaved, isChargeableRef, refundPayment, saveForLater, processorNameFor } from "@/lib/payments/router";
import { DIRECT_PAYOUT_REF } from "@/lib/payments/stripe-processor";
import {
  calculatePricing, calculateProviderPayout, calculateReferralSplit, type AddonForPricing, type PlatformFeeRule,
} from "@/lib/domain/pricing";
import { assertTransition, type JobStatus } from "@/lib/domain/job-state-machine";
import { needsPhotoQuoteFallback, inferQuantity } from "@/lib/domain/request-fields";
import { notify } from "./notifications";
import type { Database, RequestField } from "@/types/database";
import { ActionError } from "./errors";
import { OFFERED_SERVICE_SLUGS } from "@/lib/config";

export type Job = Database["public"]["Tables"]["jobs"]["Row"];

async function requireUser() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new ActionError("You must be signed in.");
  return { supabase, user };
}

async function getFeeRule(admin: ReturnType<typeof createAdminClient>, serviceId: string): Promise<PlatformFeeRule> {
  const { data } = await admin
    .from("platform_fee_rules")
    .select("fee_type, fee_value, min_fee_cents, service_id")
    .eq("active", true)
    .or(`service_id.eq.${serviceId},service_id.is.null`)
    .order("service_id", { ascending: false, nullsFirst: false }) // service-specific rule wins over global
    .limit(1)
    .maybeSingle();

  return data
    ? { fee_type: data.fee_type as "percent" | "flat", fee_value: data.fee_value, min_fee_cents: data.min_fee_cents }
    : { fee_type: "percent", fee_value: 15, min_fee_cents: 300 };
}

async function recordLedger(
  admin: ReturnType<typeof createAdminClient>,
  jobId: string,
  paymentId: string | null,
  entries: Array<{ type: Database["public"]["Tables"]["transactions"]["Row"]["type"]; account: "customer" | "platform" | "provider"; amount_cents: number; description?: string }>,
) {
  const rows = entries.filter((e) => e.amount_cents > 0).map((e) => ({ job_id: jobId, payment_id: paymentId, ...e }));
  if (rows.length) await admin.from("transactions").insert(rows);
}

// `changed_by` is a uuid FK to profiles — pass a real user id, or null for
// system-initiated transitions (never a placeholder string like "system";
// that silently fails the insert since it isn't a valid uuid). Attribute
// system actions via `note` instead, e.g. logStatus(admin, id, "MATCHING",
// null, "system: payment confirmed").
async function logStatus(admin: ReturnType<typeof createAdminClient>, jobId: string, status: JobStatus, changedBy: string | null, note?: string) {
  const { error } = await admin.from("job_status_history").insert({ job_id: jobId, status, changed_by: changedBy, note: note ?? null });
  if (error) console.error(`[logStatus] failed to log ${status} for job ${jobId}:`, error.message);
}

const requestJobSchema = z.object({
  serviceId: z.string().uuid(),
  addressId: z.string().uuid(),
  details: z.record(z.string(), z.unknown()).refine((d) => JSON.stringify(d).length <= 20_000, "Too much detail submitted.").default({}),
  addonIds: z.array(z.string().uuid()).max(50).default([]),
  quantity: z.number().positive().nullable().optional(),
  description: z.string().max(2000).default(""),
  isAsap: z.boolean().default(false),
  scheduledStart: z.string().datetime().nullable().optional(),
  preferredGuyId: z.string().uuid().nullable().optional(),
  promotionCode: z.string().nullable().optional(),
  payMethod: z.enum(["card", "venmo"]).default("card"),
});

export type RequestJobInput = z.input<typeof requestJobSchema>;

/**
 * The core "Request Service" action. Computes pricing server-side (never
 * trust a client-supplied price), charges the customer for fixed-price
 * services, and opens the job for matching. Quote-priced services skip
 * payment until a Guy quotes and the customer accepts.
 */
export async function createJobRequest(input: RequestJobInput) {
  const parsed = requestJobSchema.parse(input);
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: service, error: serviceErr } = await supabase
    .from("services")
    .select("*")
    .eq("id", parsed.serviceId)
    .eq("active", true)
    .in("slug", OFFERED_SERVICE_SLUGS)
    .single();
  if (serviceErr || !service) throw new ActionError("This service is not available.");

  const { data: address, error: addrErr } = await supabase
    .from("addresses")
    .select("*")
    .eq("id", parsed.addressId)
    .eq("user_id", user.id)
    .single();
  if (addrErr || !address) throw new ActionError("Address not found.");

  let addons: AddonForPricing[] = [];
  if (parsed.addonIds.length) {
    const { data: addonRows } = await supabase
      .from("service_addons")
      .select("id, price_cents")
      .in("id", parsed.addonIds)
      .eq("service_id", parsed.serviceId)
      .eq("active", true);
    addons = addonRows ?? [];
  }

  let preferredGuy: { id: string; custom_base_price_cents: number | null } | null = null;
  if (parsed.preferredGuyId) {
    const { data: gs } = await supabase
      .from("guy_services")
      .select("guy_id, custom_base_price_cents, active")
      .eq("guy_id", parsed.preferredGuyId)
      .eq("service_id", parsed.serviceId)
      .maybeSingle();
    if (gs?.active) preferredGuy = { id: gs.guy_id, custom_base_price_cents: gs.custom_base_price_cents };
  }

  const feeRule = await getFeeRule(admin, parsed.serviceId);

  let promotion = null;
  let promotionId: string | null = null;
  if (parsed.promotionCode) {
    const { data: promo } = await supabase
      .from("promotions")
      .select("*")
      .eq("code", parsed.promotionCode.toUpperCase())
      .eq("active", true)
      .maybeSingle();
    if (promo && (!promo.max_uses || promo.used_count < promo.max_uses) && (!promo.expires_at || new Date(promo.expires_at) > new Date())) {
      promotion = { discount_type: promo.discount_type as "percent" | "flat", discount_value: promo.discount_value };
      promotionId = promo.id;
    }
  }

  // Idempotency guard: if this same customer already has a very recent,
  // still-open job for this exact service+address, return it instead of
  // creating (and charging) a second one. Covers double-submits from a
  // slow network retry or a duplicate client call slipping past the UI's
  // own disabled-while-submitting guard.
  const dedupeWindow = new Date(Date.now() - 30_000).toISOString();
  const { data: recentDupe } = await admin
    .from("jobs")
    .select("id, status")
    .eq("customer_id", user.id)
    .eq("service_id", parsed.serviceId)
    .eq("address_id", parsed.addressId)
    .in("status", ["REQUESTED", "MATCHING", "ACCEPTED", "SCHEDULED"])
    .gte("created_at", dedupeWindow)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (recentDupe) {
    return { jobId: recentDupe.id, redirectUrl: null as string | null, needsQuote: false };
  }

  // A requiredUnlessPhotos field (e.g. lawn size) left blank means there's
  // no real quantity to price this job from — never trust a client-supplied
  // price, and never charge based on a missing-quantity placeholder either.
  // Treat it exactly like a quote-priced service: the Guy quotes a real
  // price after seeing the photos/description, same as needsPhotoQuoteFallback()
  // already made the client-side preview show. Recomputed independently
  // here from `parsed.details` (not a client-supplied flag) so the server
  // can't be told "charge me now" while skipping the field.
  const needsPhotoQuote =
    service.pricing_model !== "quote" &&
    needsPhotoQuoteFallback((service.request_fields ?? []) as RequestField[], parsed.details);
  const isQuoteFlow = service.pricing_model === "quote" || needsPhotoQuote;

  // Never trust a client-supplied quantity for a money computation any more
  // than a client-supplied price — recompute it independently from
  // parsed.details using the same heuristic the request form's pricing
  // preview already uses. This also closes a billing-accuracy bug: without
  // an explicit reject here, a missing/zero/invalid quantity would silently
  // fall through to calculateServiceAmount()'s `qty ?? 1` default and charge
  // as if the customer had entered exactly 1 unit.
  const QUANTITY_PRICING_MODELS: Array<typeof service.pricing_model> = ["hourly", "quantity", "sqft"];
  const serverQuantity = isQuoteFlow
    ? undefined
    : inferQuantity(service.pricing_model, (service.request_fields ?? []) as RequestField[], parsed.details);
  if (!isQuoteFlow && QUANTITY_PRICING_MODELS.includes(service.pricing_model) && serverQuantity === undefined) {
    throw new ActionError("Please enter a valid amount for this service's job details before submitting.");
  }

  const pricing = calculatePricing({
    service: {
      pricing_model: isQuoteFlow ? "quote" : service.pricing_model,
      base_price_cents: service.base_price_cents,
      min_price_cents: service.min_price_cents,
    },
    customBasePriceCents: preferredGuy?.custom_base_price_cents ?? null,
    quantity: serverQuantity,
    selectedAddons: addons,
    feeRule,
    promotion,
  });

  const initialStatus: JobStatus = isQuoteFlow ? "MATCHING" : "REQUESTED";

  const { data: job, error: jobErr } = await admin
    .from("jobs")
    .insert({
      customer_id: user.id,
      service_id: service.id,
      guy_id: null,
      address_id: address.id,
      city: address.city,
      state: address.state,
      postal_code: address.postal_code,
      status: initialStatus,
      description: parsed.description,
      details: parsed.details,
      addon_ids: parsed.addonIds,
      quantity: serverQuantity ?? null,
      is_asap: parsed.isAsap,
      scheduled_start: parsed.scheduledStart ?? null,
      service_amount_cents: pricing.serviceAmountCents,
      addon_amount_cents: pricing.addonAmountCents,
      discount_cents: pricing.discountCents,
      tax_cents: pricing.taxCents,
      platform_fee_cents: pricing.platformFeeCents,
      total_cents: pricing.totalCents,
      promotion_id: promotionId,
    })
    .select()
    .single();
  if (jobErr || !job) throw new ActionError(jobErr?.message ?? "Could not create job request.");
  await logStatus(admin, job.id, initialStatus, user.id);

  if (isQuoteFlow) {
    revalidatePath("/app/jobs");
    return { jobId: job.id, redirectUrl: null as string | null, needsQuote: true };
  }

  // Fixed-price service: pay after the job. Save the card now; it is
  // charged in settleCompletedJob once the customer confirms the job is done.
  const saved = await saveForLater(parsed.payMethod, {
    jobId: job.id,
    customerId: user.id,
    customerEmail: user.email ?? null,
    description: `${service.name} — I Gotta Guy`,
  });

  await admin.from("payments").insert({
    job_id: job.id,
    customer_id: user.id,
    amount_cents: pricing.totalCents,
    kind: "charge",
    status: saved.success ? "pending" : "failed",
    processor: saved.processorName,
    processor_payment_intent_id: saved.cardRef,
    processor_fee_cents: 0,
  });

  if (!saved.success) {
    await admin.from("jobs").update({ status: "CANCELLED", cancellation_reason: "Card not saved" }).eq("id", job.id);
    await logStatus(admin, job.id, "CANCELLED", null, `system: card not saved${saved.failureReason ? ` — ${saved.failureReason}` : ""}`);
    throw new ActionError(saved.failureReason ?? "We couldn't save your card. Please try again.");
  }

  if (saved.redirectUrl) {
    // Live processor: the customer enters their card on Stripe's page. Job
    // stays REQUESTED; the webhook moves it to MATCHING once the card is saved.
    return { jobId: job.id, redirectUrl: saved.redirectUrl, needsQuote: false };
  }

  if (promotionId && pricing.discountCents > 0) {
    // Atomic, race-safe increment — only succeeds while still under the
    // cap, so two concurrent redemptions of the last available use can't
    // both succeed.
    const { data: redeemed } = await admin.rpc("redeem_promotion", { promo_id: promotionId });
    if (!redeemed) console.error(`[promotion] ${promotionId} hit its usage cap mid-redemption for job ${job.id}`);
  }

  const nextStatus: JobStatus = preferredGuy ? "ACCEPTED" : "MATCHING";
  await admin
    .from("jobs")
    .update({ status: nextStatus, guy_id: preferredGuy?.id ?? null })
    .eq("id", job.id);
  await logStatus(admin, job.id, nextStatus, null, "system: card saved, customer pays after the job");

  if (preferredGuy) {
    await notify(preferredGuy.id, "job_accepted", "New job booked", `You've been requested directly for a ${service.name} job.`, { jobId: job.id });
  }

  revalidatePath("/app/jobs");
  return { jobId: job.id, redirectUrl: null as string | null, needsQuote: false };
}

/** A Guy claims an open job from the matching pool (non-quote services). */
export async function acceptOpenJob(jobId: string) {
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: guy } = await supabase.from("guy_profiles").select("id, status").eq("id", user.id).single();
  if (!guy || guy.status !== "approved") throw new ActionError("Only approved Guys can accept jobs.");

  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).single();
  if (!job) throw new ActionError("Job not found.");
  assertTransition(job.status as JobStatus, "ACCEPTED", "guy");

  // Any approved Guy can accept any open job, regardless of which services
  // they've toggled on in their profile — toggling a service is a sorting
  // preference (see guy/jobs/page.tsx), not an eligibility gate. See
  // migration 0023_open_jobs_visible_to_all_approved_guys.sql for the
  // matching RLS-side change.

  // Atomic claim: only succeeds if still unassigned, preventing two Guys
  // from accepting the same job in a race.
  const { data: claimed, error } = await admin
    .from("jobs")
    .update({ status: "ACCEPTED", guy_id: user.id })
    .eq("id", jobId)
    .eq("status", "MATCHING")
    .is("guy_id", null)
    .select()
    .maybeSingle();

  if (error || !claimed) throw new ActionError("This job was just claimed by another Guy.");

  await logStatus(admin, jobId, "ACCEPTED", user.id);
  await notify(job.customer_id, "job_accepted", "A Guy accepted your job!", "Your job has been assigned and is on the schedule.", { jobId });
  revalidatePath("/guy/jobs");
  revalidatePath(`/app/jobs/${jobId}`);
  return { success: true };
}

const submitQuoteSchema = z.object({ jobId: z.string().uuid(), amountCents: z.number().int().positive(), note: z.string().max(1000).default("") });

/**
 * Fetches the current state of one Guy's offer thread on a job — the most
 * recent `quotes` row for that (job, guy) pair. `quotes` is an append-only
 * event log: every new offer or counter-offer is a new row, so the latest
 * row's `status`/`amount_cents`/`proposed_by` is the thread's live state.
 */
async function getLatestThread(admin: ReturnType<typeof createAdminClient>, jobId: string, guyId: string) {
  const { data } = await admin
    .from("quotes")
    .select("*")
    .eq("job_id", jobId)
    .eq("guy_id", guyId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

/**
 * A Guy submits a price for a 'quote' pricing-model job — either their
 * first offer, or a counter-offer after the customer countered them.
 * Multiple Guys can each have their own live offer thread on the same job
 * at once: unlike the old single-shot flow, this does NOT claim the job or
 * move its status — the job stays MATCHING (visible to other eligible
 * Guys, and to the customer as one of several comparable offers) until the
 * customer accepts one via `acceptQuote`.
 */
export async function submitQuote(input: z.infer<typeof submitQuoteSchema>) {
  const parsed = submitQuoteSchema.parse(input);
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: guy } = await supabase.from("guy_profiles").select("id, status").eq("id", user.id).single();
  if (!guy || guy.status !== "approved") throw new ActionError("Only approved Guys can submit offers.");

  const { data: job } = await supabase.from("jobs").select("*").eq("id", parsed.jobId).single();
  if (!job) throw new ActionError("Job not found.");
  if (job.status !== "MATCHING" || job.guy_id !== null) {
    throw new ActionError("This job is no longer open for offers.");
  }

  // Any approved Guy can offer on any open job — see acceptOpenJob above.

  const thread = await getLatestThread(admin, parsed.jobId, user.id);
  const isCounter = Boolean(thread && thread.status === "pending");

  const { error } = await admin
    .from("quotes")
    .insert({ job_id: parsed.jobId, guy_id: user.id, amount_cents: parsed.amountCents, note: parsed.note, status: "pending", proposed_by: "guy" });
  if (error) throw new ActionError("Could not send your offer. Please try again.");

  await notify(
    job.customer_id,
    "job_matching",
    isCounter ? "Updated offer" : "You got a new offer!",
    isCounter ? "A Guy sent a revised price for your job." : "A Guy sent you a price for your job.",
    { jobId: parsed.jobId },
  );
  revalidatePath(`/app/jobs/${parsed.jobId}`);
  revalidatePath(`/guy/jobs/${parsed.jobId}`);
  revalidatePath("/guy/jobs");
  return { success: true };
}

const customerCounterSchema = z.object({ jobId: z.string().uuid(), guyId: z.string().uuid(), amountCents: z.number().int().positive(), note: z.string().max(1000).default("") });

/** Customer proposes a different price on a specific Guy's open offer thread. */
export async function customerCounterOffer(input: z.infer<typeof customerCounterSchema>) {
  const parsed = customerCounterSchema.parse(input);
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: job } = await supabase.from("jobs").select("*").eq("id", parsed.jobId).eq("customer_id", user.id).single();
  if (!job) throw new ActionError("Job not found.");
  if (job.status !== "MATCHING" || job.guy_id !== null) throw new ActionError("This job is no longer open for negotiation.");

  const thread = await getLatestThread(admin, parsed.jobId, parsed.guyId);
  if (!thread || thread.status !== "pending") throw new ActionError("This offer is no longer open — it may have been withdrawn or declined.");

  const { error } = await admin
    .from("quotes")
    .insert({ job_id: parsed.jobId, guy_id: parsed.guyId, amount_cents: parsed.amountCents, note: parsed.note, status: "pending", proposed_by: "customer" });
  if (error) throw new ActionError("Could not send your counter-offer. Please try again.");

  await notify(parsed.guyId, "job_matching", "Customer countered your offer", "Take a look at their proposed price.", { jobId: parsed.jobId });
  revalidatePath(`/app/jobs/${parsed.jobId}`);
  revalidatePath(`/guy/jobs/${parsed.jobId}`);
  return { success: true };
}

const guyThreadSchema = z.object({ jobId: z.string().uuid() });
const declineOfferSchema = z.object({ jobId: z.string().uuid(), guyId: z.string().uuid() });

/** Customer declines one specific Guy's offer — ends that thread only; the job and other Guys' offers are untouched. */
export async function declineOffer(input: z.infer<typeof declineOfferSchema>) {
  const parsed = declineOfferSchema.parse(input);
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: job } = await supabase.from("jobs").select("*").eq("id", parsed.jobId).eq("customer_id", user.id).single();
  if (!job) throw new ActionError("Job not found.");
  if (job.status !== "MATCHING") throw new ActionError("This job is no longer open for negotiation.");

  const thread = await getLatestThread(admin, parsed.jobId, parsed.guyId);
  if (!thread || thread.status !== "pending") throw new ActionError("This offer is no longer open.");

  const { error } = await admin.from("quotes").update({ status: "declined" }).eq("id", thread.id);
  if (error) throw new ActionError("Could not decline this offer. Please try again.");

  await notify(parsed.guyId, "job_declined", "Offer declined", "The customer declined your offer on this job.", { jobId: parsed.jobId });
  revalidatePath(`/app/jobs/${parsed.jobId}`);
  revalidatePath(`/guy/jobs/${parsed.jobId}`);
  return { success: true };
}

/** Guy declines the customer's current counter-offer — ends this thread; the Guy can still send a fresh offer later via submitQuote. */
export async function guyDeclineOffer(input: z.infer<typeof guyThreadSchema>) {
  const parsed = guyThreadSchema.parse(input);
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: job } = await supabase.from("jobs").select("*").eq("id", parsed.jobId).single();
  if (!job) throw new ActionError("Job not found.");

  const thread = await getLatestThread(admin, parsed.jobId, user.id);
  if (!thread || thread.status !== "pending") throw new ActionError("There's no open offer to decline on this job.");

  const { error } = await admin.from("quotes").update({ status: "declined" }).eq("id", thread.id);
  if (error) throw new ActionError("Could not decline the customer's offer. Please try again.");

  await notify(job.customer_id, "job_declined", "Offer declined", "A Guy declined your counter-offer.", { jobId: parsed.jobId });
  revalidatePath(`/app/jobs/${parsed.jobId}`);
  revalidatePath(`/guy/jobs/${parsed.jobId}`);
  return { success: true };
}

/** Guy withdraws their own currently-outstanding offer (before the customer has responded to it). */
export async function withdrawOffer(input: z.infer<typeof guyThreadSchema>) {
  const parsed = guyThreadSchema.parse(input);
  const { user } = await requireUser();
  const admin = createAdminClient();

  const thread = await getLatestThread(admin, parsed.jobId, user.id);
  if (!thread || thread.status !== "pending" || thread.proposed_by !== "guy") {
    throw new ActionError("You don't have an outstanding offer to withdraw on this job.");
  }

  const { error } = await admin.from("quotes").update({ status: "withdrawn" }).eq("id", thread.id);
  if (error) throw new ActionError("Could not withdraw your offer. Please try again.");

  revalidatePath(`/guy/jobs/${parsed.jobId}`);
  revalidatePath("/guy/jobs");
  return { success: true };
}

const acceptQuoteSchema = z.object({ jobId: z.string().uuid(), guyId: z.string().uuid(), payMethod: z.enum(["card", "venmo"]).default("card") });

/**
 * Customer accepts one Guy's current offer and pays. Atomically claims the
 * job for that Guy (guarding against a race with another accept or another
 * Guy's concurrent claim), then declines every other Guy's still-open
 * offer thread on this job so nothing is left stale.
 */
export async function acceptQuote(input: z.input<typeof acceptQuoteSchema>) {
  const parsed = acceptQuoteSchema.parse(input);
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: job } = await supabase.from("jobs").select("*").eq("id", parsed.jobId).eq("customer_id", user.id).single();
  if (!job) throw new ActionError("Job not found.");
  assertTransition(job.status as JobStatus, "ACCEPTED", "customer");

  const thread = await getLatestThread(admin, parsed.jobId, parsed.guyId);
  if (!thread || thread.status !== "pending") throw new ActionError("This offer is no longer available — it may have just been withdrawn, declined, or changed.");
  const acceptedAmountCents = thread.amount_cents;

  const { data: service } = await supabase.from("services").select("name").eq("id", job.service_id).maybeSingle();

  const feeRule = await getFeeRule(admin, job.service_id);
  const pricing = calculatePricing({
    service: { pricing_model: "quote", base_price_cents: 0, min_price_cents: 0 },
    quotedAmountCents: acceptedAmountCents,
    feeRule,
  });

  // Atomic claim BEFORE charging: only succeeds if the job is still
  // unassigned, preventing two accepted offers (a double-click, or a race
  // between two accepts on two different Guys) from both winning the job —
  // and ensuring we never charge the customer for a job that turns out to
  // already be claimed.
  const { data: claimed, error: claimErr } = await admin
    .from("jobs")
    .update({ status: "ACCEPTED", guy_id: parsed.guyId, service_amount_cents: acceptedAmountCents, platform_fee_cents: pricing.platformFeeCents, total_cents: pricing.totalCents })
    .eq("id", parsed.jobId)
    .eq("status", "MATCHING")
    .is("guy_id", null)
    .select()
    .maybeSingle();
  if (claimErr || !claimed) throw new ActionError("This job was just accepted for another Guy — please refresh.");

  // Pay after the job: save the card now, charge it once the job is done.
  const saved = await saveForLater(parsed.payMethod, {
    jobId: parsed.jobId,
    customerId: user.id,
    customerEmail: user.email ?? null,
    description: `${service?.name ?? "Service"} — I Gotta Guy`,
  });

  await admin.from("payments").insert({
    job_id: parsed.jobId,
    customer_id: user.id,
    amount_cents: pricing.totalCents,
    kind: "charge",
    status: saved.success ? "pending" : "failed",
    processor: saved.processorName,
    processor_payment_intent_id: saved.cardRef,
    processor_fee_cents: 0,
  });

  if (!saved.success) {
    // Card couldn't be saved after we'd already claimed the job — release
    // the claim so the job reopens instead of sitting ACCEPTED with no card.
    await admin.from("jobs").update({ status: "MATCHING", guy_id: null }).eq("id", parsed.jobId).eq("status", "ACCEPTED");
    await logStatus(admin, parsed.jobId, "MATCHING", null, `system: card not saved, reopened${saved.failureReason ? ` — ${saved.failureReason}` : ""}`);
    throw new ActionError(saved.failureReason ?? "We couldn't save your card.");
  }
  if (saved.redirectUrl) {
    // Live processor: card entry on Stripe's page. The Stripe webhook
    // finalizes the offer threads once the card is saved.
    return { redirectUrl: saved.redirectUrl };
  }

  await admin.from("quotes").update({ status: "accepted" }).eq("id", thread.id);
  await logStatus(admin, parsed.jobId, "ACCEPTED", user.id);

  // Close out every other Guy's still-open offer thread on this job.
  const { data: otherOpenThreads } = await admin
    .from("quotes")
    .select("id, guy_id, created_at")
    .eq("job_id", parsed.jobId)
    .eq("status", "pending")
    .neq("guy_id", parsed.guyId)
    .order("created_at", { ascending: false });
  const latestByGuy = new Map<string, { id: string }>();
  for (const row of otherOpenThreads ?? []) {
    if (!latestByGuy.has(row.guy_id)) latestByGuy.set(row.guy_id, { id: row.id });
  }
  const idsToDecline = [...latestByGuy.values()].map((r) => r.id);
  if (idsToDecline.length) {
    await admin.from("quotes").update({ status: "declined" }).in("id", idsToDecline);
    for (const otherGuyId of latestByGuy.keys()) {
      await notify(otherGuyId, "job_declined", "Job filled", "The customer went with another Guy for this job.", { jobId: parsed.jobId });
    }
  }

  await notify(parsed.guyId, "job_accepted", "Offer accepted!", "The customer accepted your offer. Time to get it scheduled.", { jobId: parsed.jobId });

  revalidatePath(`/app/jobs/${parsed.jobId}`);
  revalidatePath(`/guy/jobs/${parsed.jobId}`);
  revalidatePath("/guy/jobs");
  return { redirectUrl: null };
}

const STATUS_UPDATE_ACTOR_STATUSES: JobStatus[] = ["SCHEDULED", "EN_ROUTE", "ARRIVED", "IN_PROGRESS", "COMPLETED"];

/** Guy-driven job status progression (en route, arrived, in progress, completed). */
export async function updateJobStatus(jobId: string, nextStatus: JobStatus, note?: string) {
  if (!STATUS_UPDATE_ACTOR_STATUSES.includes(nextStatus)) throw new ActionError("Invalid status update.");
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).eq("guy_id", user.id).single();
  if (!job) throw new ActionError("Job not found or not assigned to you.");
  assertTransition(job.status as JobStatus, nextStatus, "guy");

  // Marking a job COMPLETED requires proof of the finished work: at least
  // one "after" photo. This is what the customer is asked to confirm
  // against before the Guy gets paid — see confirmJobCompletion below.
  if (nextStatus === "COMPLETED") {
    const { data: afterPhoto } = await admin
      .from("job_photos")
      .select("id")
      .eq("job_id", jobId)
      .eq("stage", "after")
      .limit(1)
      .maybeSingle();
    if (!afterPhoto) throw new ActionError("Add a photo of the finished job before marking it complete.");
  }

  // Atomic, conditional on the status we just read — if a concurrent
  // request (double-tap, two tabs) already advanced this job, this update
  // matches zero rows and we bail out instead of re-running side effects
  // (notifications, and — critically for COMPLETED — a second payout).
  const { data: updated, error: updateErr } = await admin
    .from("jobs")
    .update({ status: nextStatus })
    .eq("id", jobId)
    .eq("status", job.status)
    .select()
    .maybeSingle();
  if (updateErr || !updated) throw new ActionError("This job's status just changed — refresh and try again.");
  await logStatus(admin, jobId, nextStatus, user.id, note);

  const eventMap: Partial<Record<JobStatus, { type: Parameters<typeof notify>[1]; title: string; body: string }>> = {
    SCHEDULED: { type: "job_scheduled", title: "Job scheduled", body: "Your job has a scheduled time." },
    EN_ROUTE: { type: "job_en_route", title: "Your Guy is on the way", body: "" },
    ARRIVED: { type: "job_arrived", title: "Your Guy has arrived", body: "" },
    IN_PROGRESS: { type: "job_in_progress", title: "Job started", body: "Work is underway." },
    COMPLETED: {
      type: "job_completed",
      title: "Job marked complete",
      body: "Take a look at the photos and confirm the job is done so your Guy can get paid.",
    },
  };
  const event = eventMap[nextStatus];
  if (event) await notify(job.customer_id, event.type, event.title, event.body, { jobId });

  // Payout no longer fires automatically here — a Guy marking COMPLETED is
  // no longer sufficient on its own. The customer must confirm the job is
  // actually done (confirmJobCompletion) before settleCompletedJob runs.

  revalidatePath(`/guy/jobs/${jobId}`);
  revalidatePath(`/app/jobs/${jobId}`);
  return { success: true };
}

/**
 * Customer confirms a COMPLETED job is actually done, which is what
 * triggers the Guy's payout. Requiring an explicit confirmation (on top of
 * the Guy's own "after" photo, enforced in updateJobStatus) means payout
 * never depends solely on the Guy's own say-so.
 */
// The only referral code in use today. Andre gives this out personally when
// he's the one who connected a customer to a Guy; the customer types it in
// themselves at confirmation time. A literal allowlist (not a lookup table)
// on purpose — this is a single-operator referral flag, not a general promo
// code system (that's what `promotions` is for).
const VALID_REFERRAL_CODES = new Set(["CTC"]);

export async function confirmJobCompletion(jobId: string, referralCode?: string) {
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).eq("customer_id", user.id).single();
  if (!job) throw new ActionError("Job not found.");
  assertTransition(job.status as JobStatus, "PAYOUT_PENDING", "customer");

  const normalizedCode = referralCode?.trim().toUpperCase() || null;
  if (normalizedCode && !VALID_REFERRAL_CODES.has(normalizedCode)) {
    throw new ActionError("That code isn't valid.");
  }

  // Same atomic conditional-update guard as updateJobStatus — a double-tap
  // or two open tabs must not trigger settleCompletedJob twice.
  const { data: updated, error: updateErr } = await admin
    .from("jobs")
    .update({ status: "PAYOUT_PENDING", referral_code: normalizedCode })
    .eq("id", jobId)
    .eq("status", job.status)
    .select()
    .maybeSingle();
  if (updateErr || !updated) throw new ActionError("This job's status just changed — refresh and try again.");
  await logStatus(admin, jobId, "PAYOUT_PENDING", user.id, "customer confirmed the job is done");

  await settleCompletedJob(admin, { ...job, status: "COMPLETED", referral_code: normalizedCode } as Job);

  revalidatePath(`/app/jobs/${jobId}`);
  revalidatePath(`/guy/jobs/${jobId}`);
  return { success: true };
}

/**
 * Customer disputes a COMPLETED job instead of confirming it — sends it to
 * DISPUTED so it reaches the existing admin dispute-resolution tooling
 * (resolveDispute) rather than getting stuck unpaid-and-unresolved forever.
 */
export async function reportCompletionProblem(jobId: string, reason: string) {
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();
  if (!reason.trim()) throw new ActionError("Let us know what went wrong.");

  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).eq("customer_id", user.id).single();
  if (!job) throw new ActionError("Job not found.");
  assertTransition(job.status as JobStatus, "DISPUTED", "customer");

  const { data: updated, error: updateErr } = await admin
    .from("jobs")
    .update({ status: "DISPUTED" })
    .eq("id", jobId)
    .eq("status", job.status)
    .select()
    .maybeSingle();
  if (updateErr || !updated) throw new ActionError("This job's status just changed — refresh and try again.");
  await logStatus(admin, jobId, "DISPUTED", user.id, reason);

  if (job.guy_id) {
    await notify(
      job.guy_id,
      "job_disputed",
      "A job you completed is under review",
      "The customer flagged an issue with this job. Our team will take a look.",
      { jobId },
    );
  }

  revalidatePath(`/app/jobs/${jobId}`);
  revalidatePath(`/guy/jobs/${jobId}`);
  return { success: true };
}

/**
 * Runs the payout ledger once a job is marked COMPLETED. Exported so admin
 * actions (e.g. resolving a dispute in the Guy's favor) can settle a job
 * the same way the normal guy-driven completion flow does — the Guy must
 * actually get paid, not just have the job's status flipped.
 */
/**
 * Pay after the job: charges the card saved at booking for the job's total.
 * Returns true once the job is paid (now or already, e.g. older jobs paid
 * upfront), false if the charge failed, in which case the Guy's payout waits.
 */
async function chargeForCompletedJob(admin: ReturnType<typeof createAdminClient>, job: Job): Promise<boolean> {
  const { data: payment } = await admin
    .from("payments")
    .select("*")
    .eq("job_id", job.id)
    .eq("kind", "charge")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!payment) {
    console.error(`[chargeForCompletedJob] job ${job.id} has no charge payment row.`);
    return false;
  }
  if (payment.status === "succeeded") return true;
  if (!isChargeableRef(payment.processor_payment_intent_id) || !["pending", "failed"].includes(payment.status)) {
    console.error(`[chargeForCompletedJob] job ${job.id} payment ${payment.id} is ${payment.status}, not chargeable.`);
    return false;
  }

  const result = await chargeSaved({
    jobId: job.id,
    customerId: job.customer_id,
    amountCents: job.total_cents,
    cardRef: payment.processor_payment_intent_id,
    description: "I Gotta Guy — job payment",
    // Same key every attempt for this job + amount, so Stripe never charges twice.
    idempotencyKey: `igg-job-${job.id}-${job.total_cents}`,
  });

  if (!result.success) {
    await admin.from("payments").update({ status: "failed" }).eq("id", payment.id);
    await logStatus(admin, job.id, job.status as JobStatus, null, `system: card charge failed${result.failureReason ? ` — ${result.failureReason}` : ""}`);
    await notify(
      job.customer_id,
      "support_update",
      "We couldn't complete your payment",
      "Your job is done, but the payment on file didn't go through. We'll reach out to sort it out.",
      { jobId: job.id },
    );
    return false;
  }

  await admin
    .from("payments")
    .update({
      status: "succeeded",
      amount_cents: job.total_cents,
      processor_payment_intent_id: result.processorPaymentIntentId,
      processor_fee_cents: result.processorFeeCents,
    })
    .eq("id", payment.id);
  await recordLedger(admin, job.id, payment.id, [
    { type: "charge", account: "customer", amount_cents: job.total_cents, description: "Customer payment (after the job)" },
    { type: "platform_fee", account: "platform", amount_cents: job.platform_fee_cents, description: "Platform fee" },
    { type: "processor_fee", account: "platform", amount_cents: result.processorFeeCents, description: "Payment processor fee" },
    { type: "discount", account: "platform", amount_cents: job.discount_cents, description: "Promotion discount" },
  ]);
  await logStatus(admin, job.id, job.status as JobStatus, null, "system: customer charged after the job");
  await notify(job.customer_id, "payment_received", "Payment complete", "Thanks! Your card was charged for the finished job.", { jobId: job.id });
  return true;
}

export async function settleCompletedJob(admin: ReturnType<typeof createAdminClient>, job: Job) {
  // Idempotency backstop: updateJobStatus's atomic status guard already
  // ensures this runs at most once per COMPLETED transition, but a payout
  // is real money — check for an existing *completion* payout too rather
  // than trusting a single call site (filtered to type='completion' since
  // a job can separately and legitimately have tip payout rows). A
  // partial unique index on provider_payouts(job_id) where
  // type='completion' backs this up at the DB level.
  const { data: existingPayout } = await admin.from("provider_payouts").select("id").eq("job_id", job.id).eq("type", "completion").maybeSingle();
  if (existingPayout) {
    console.error(`[settleCompletedJob] job ${job.id} already has a payout — skipping duplicate settlement.`);
    return;
  }

  // Pay after the job: charge the customer's saved card before paying the Guy.
  const paid = await chargeForCompletedJob(admin, job);
  if (!paid) return;

  const breakdown = {
    serviceAmountCents: job.service_amount_cents,
    addonAmountCents: job.addon_amount_cents,
    discountCents: job.discount_cents,
    taxCents: job.tax_cents,
    platformFeeCents: job.platform_fee_cents,
    tipCents: job.tip_cents,
    totalCents: job.total_cents,
    isEstimate: false,
  };

  // CTC referral jobs split the job amount 90/10 instead of the standard
  // fee model — see calculateReferralSplit() for why this is deliberately
  // a separate code path from calculateProviderPayout().
  const isReferral = job.referral_code === "CTC";
  const referralCommissionCents = isReferral ? calculateReferralSplit(breakdown).referralCommissionCents : 0;
  const payoutCents = isReferral ? calculateReferralSplit(breakdown).providerPayoutCents : calculateProviderPayout(breakdown);

  await admin.from("jobs").update({ status: "PAYOUT_PENDING", referral_commission_cents: referralCommissionCents }).eq("id", job.id);
  await logStatus(admin, job.id, "PAYOUT_PENDING", null, "system: settlement started");

  const { data: guy } = await admin.from("guy_profiles").select("stripe_connect_account_id, completed_jobs_count").eq("id", job.guy_id!).single();

  const processor = getPaymentProcessor();
  const payout = await processor.payoutProvider({
    guyId: job.guy_id!, jobId: job.id, amountCents: payoutCents, connectAccountRef: guy?.stripe_connect_account_id ?? null,
  });

  await admin.from("provider_payouts").insert({
    guy_id: job.guy_id!, job_id: job.id, amount_cents: payoutCents, type: "completion",
    status: payout.success ? "paid" : "failed", processor_transfer_id: payout.processorTransferId,
    paid_at: payout.success ? new Date().toISOString() : null,
  });

  if (payout.success) {
    await recordLedger(admin, job.id, null, [
      { type: "provider_payout", account: "provider", amount_cents: payoutCents, description: "Provider earnings" },
      { type: "referral_commission", account: "platform", amount_cents: referralCommissionCents, description: "CTC referral commission (10%)" },
    ]);
    await admin.from("jobs").update({ status: "PAYOUT_COMPLETED" }).eq("id", job.id);
    await logStatus(admin, job.id, "PAYOUT_COMPLETED", null, "system: payout sent");
    await admin
      .from("guy_profiles")
      .update({ completed_jobs_count: (guy?.completed_jobs_count ?? 0) + 1 })
      .eq("id", job.guy_id!);
    if (payout.processorTransferId === DIRECT_PAYOUT_REF) {
      await notify(job.guy_id!, "payout_sent", "Job paid", "The customer's payment for this job is in your Stripe account.", { jobId: job.id });
    } else {
      await notify(job.guy_id!, "payout_sent", "You got paid!", `Your payout for this job has been sent.`, { jobId: job.id });
    }
  }
}

export async function cancelJob(jobId: string, reason: string) {
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const { data: job } = await supabase.from("jobs").select("*").eq("id", jobId).single();
  if (!job) throw new ActionError("Job not found.");

  const isOwner = job.customer_id === user.id || job.guy_id === user.id;
  if (!isOwner && profile?.role !== "admin") throw new ActionError("You cannot cancel this job.");

  const actor = profile?.role === "admin" ? "admin" : job.customer_id === user.id ? "customer" : "guy";
  assertTransition(job.status as JobStatus, "CANCELLED", actor);

  // Atomic, conditional on the status we just read — prevents two
  // concurrent cancel calls (e.g. double-tap) from both proceeding to the
  // refund step below and issuing two refunds for the same payment.
  const { data: cancelled, error: cancelErr } = await admin
    .from("jobs")
    .update({ status: "CANCELLED", cancelled_by: user.id, cancellation_reason: reason })
    .eq("id", jobId)
    .eq("status", job.status)
    .select()
    .maybeSingle();
  if (cancelErr || !cancelled) throw new ActionError("This job's status just changed — refresh and try again.");
  await logStatus(admin, jobId, "CANCELLED", user.id, reason);

  // Conditional on status = 'succeeded' so a concurrent/duplicate call
  // that already flipped this payment to 'refunded' can't refund twice.
  // Scoped to kind='charge' — a job can also have a separate tip payment
  // row (see addTip), and cancellation should only ever touch the
  // primary service charge. (In practice a tip can't exist yet at this
  // point in the job lifecycle, but this keeps the query correct even if
  // that ever changes, and .maybeSingle() would otherwise error on >1 row.)
  const { data: payment } = await admin
    .from("payments")
    .update({ status: "refund_pending" })
    .eq("job_id", jobId)
    .eq("kind", "charge")
    .eq("status", "succeeded")
    .select()
    .maybeSingle();
  if (payment) {
    const processor = getPaymentProcessor();
    const refund = await refundPayment({ jobId, processorPaymentIntentId: payment.processor_payment_intent_id, amountCents: payment.amount_cents, reason });
    if (refund.success) {
      await admin.from("payments").update({ status: "refunded", refunded_cents: payment.amount_cents }).eq("id", payment.id);
      await recordLedger(admin, jobId, payment.id, [{ type: "refund", account: "customer", amount_cents: payment.amount_cents, description: "Cancellation refund" }]);
      await admin.from("jobs").update({ status: "REFUNDED" }).eq("id", jobId);
      await logStatus(admin, jobId, "REFUNDED", null, "system: refund issued");
    } else {
      // Refund failed at the processor — put the payment back so it isn't
      // stuck in limbo and support/retry logic can find it again.
      await admin.from("payments").update({ status: "succeeded" }).eq("id", payment.id);
    }
  }

  // Pay after the job: a saved card that was never charged needs no
  // refund. Mark it failed (= never charged) so it can't be charged later.
  await admin
    .from("payments")
    .update({ status: "failed" })
    .eq("job_id", jobId)
    .eq("kind", "charge")
    .eq("status", "pending")
    .or("processor_payment_intent_id.like.setup:%,processor_payment_intent_id.like.venmo%");

  const otherParty = job.customer_id === user.id ? job.guy_id : job.customer_id;
  if (otherParty) await notify(otherParty, "job_cancelled", "Job cancelled", reason || "The job was cancelled.", { jobId });

  revalidatePath(`/app/jobs/${jobId}`);
  revalidatePath(`/guy/jobs/${jobId}`);
  return { success: true };
}

const tipSchema = z.object({ jobId: z.string().uuid(), amountCents: z.number().int().positive().max(50000) });

export async function addTip(input: z.infer<typeof tipSchema>) {
  const parsed = tipSchema.parse(input);
  const { supabase, user } = await requireUser();
  const admin = createAdminClient();

  const { data: job } = await supabase.from("jobs").select("*").eq("id", parsed.jobId).eq("customer_id", user.id).single();
  if (!job) throw new ActionError("Job not found.");
  if (!["COMPLETED", "PAYOUT_PENDING", "PAYOUT_COMPLETED"].includes(job.status)) {
    throw new ActionError("You can tip once the job is complete.");
  }
  if (!job.guy_id) throw new ActionError("No Guy on this job to tip.");

  // Idempotency guard against a double-submit charging the same tip twice.
  const dedupeWindow = new Date(Date.now() - 15_000).toISOString();
  const { count: recentTipCount } = await admin
    .from("transactions")
    .select("id", { count: "exact", head: true })
    .eq("job_id", job.id)
    .eq("type", "tip")
    .eq("account", "customer")
    .eq("amount_cents", parsed.amountCents)
    .gte("created_at", dedupeWindow);
  if (recentTipCount && recentTipCount > 0) {
    return { redirectUrl: null, success: true };
  }

  const processor = getPaymentProcessor();
  // Use the card the customer already paid for the job with, when there is one.
  const { data: jobPayment } = await admin
    .from("payments")
    .select("processor_payment_intent_id, status")
    .eq("job_id", job.id)
    .eq("kind", "charge")
    .eq("status", "succeeded")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const savedCardRef = jobPayment?.processor_payment_intent_id ?? null;
  const charge = savedCardRef && (processor.name === "demo" || savedCardRef.startsWith("pi_") || savedCardRef.startsWith("venmo:"))
    ? await chargeSaved({
        jobId: job.id,
        customerId: user.id,
        amountCents: parsed.amountCents,
        cardRef: savedCardRef,
        description: "Tip — I Gotta Guy",
        idempotencyKey: `igg-tip-${job.id}-${parsed.amountCents}-${Math.floor(Date.now() / 15_000)}`,
      })
    : await processor.chargeCustomer({ jobId: job.id, customerId: user.id, amountCents: parsed.amountCents, description: "Tip — I Gotta Guy" });
  if (!charge.success) throw new ActionError(charge.failureReason ?? "Tip payment failed.");
  if (charge.redirectUrl) return { redirectUrl: charge.redirectUrl };

  const { data: payment } = await admin
    .from("payments")
    .insert({ job_id: job.id, customer_id: user.id, amount_cents: parsed.amountCents, kind: "tip", status: "succeeded", processor: processorNameFor(charge.processorPaymentIntentId), processor_payment_intent_id: charge.processorPaymentIntentId, processor_fee_cents: charge.processorFeeCents })
    .select()
    .single();

  await recordLedger(admin, job.id, payment?.id ?? null, [
    { type: "tip", account: "customer", amount_cents: parsed.amountCents, description: "Tip charge" },
    { type: "processor_fee", account: "platform", amount_cents: charge.processorFeeCents, description: "Payment processor fee" },
  ]);

  // Atomic increment (not job.tip_cents + amount from the stale read at the
  // top of this action) — two tips landing close together must both be
  // reflected, not have the second overwrite the first's contribution.
  await admin.rpc("increment_job_tip", { p_job_id: job.id, p_amount_cents: parsed.amountCents });

  const { data: guy } = await admin.from("guy_profiles").select("stripe_connect_account_id").eq("id", job.guy_id).single();
  const payout = await processor.payoutProvider({ guyId: job.guy_id, jobId: job.id, amountCents: parsed.amountCents, connectAccountRef: guy?.stripe_connect_account_id ?? null });
  if (payout.success) {
    await admin.from("provider_payouts").insert({ guy_id: job.guy_id, job_id: job.id, amount_cents: parsed.amountCents, type: "tip", status: "paid", processor_transfer_id: payout.processorTransferId, paid_at: new Date().toISOString() });
    await recordLedger(admin, job.id, null, [{ type: "tip", account: "provider", amount_cents: parsed.amountCents, description: "Tip payout" }]);
    await notify(job.guy_id, "payout_sent", "You got tipped!", "A customer left you a tip.", { jobId: job.id });
  }

  revalidatePath(`/app/jobs/${job.id}`);
  return { redirectUrl: null, success: true };
}

/** Which ways to pay the booking screens should offer. Venmo shows only once PayPal is set up. */
export async function getPaymentOptions(): Promise<{ venmo: boolean }> {
  const { venmoAvailable } = await import("@/lib/payments/paypal");
  return { venmo: venmoAvailable() };
}
