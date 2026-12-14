import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SITE_URL } from "@/lib/config";
import { advanceJobAfterPayment } from "@/lib/payments/advance-job";
import { finishVenmoSave, VENMO_SETUP_PREFIX } from "@/lib/payments/paypal";

/**
 * PayPal sends the customer here after they approve Venmo for a booking.
 * Turning the approved setup token into a vaulted payment token is the
 * proof of approval: PayPal refuses it for a token nobody approved.
 * Nothing is charged here; the job is charged once it's done.
 */
export async function GET(req: NextRequest) {
  const jobId = req.nextUrl.searchParams.get("job");
  const back = (q: string) => NextResponse.redirect(`${SITE_URL}/app/jobs/${jobId ?? ""}?card=${q}`);
  if (!jobId || !/^[0-9a-f-]{36}$/i.test(jobId)) return NextResponse.redirect(`${SITE_URL}/app`);

  const admin = createAdminClient();
  const { data: payment } = await admin
    .from("payments")
    .select("id, processor_payment_intent_id")
    .eq("job_id", jobId)
    .eq("kind", "charge")
    .eq("status", "pending")
    .like("processor_payment_intent_id", `${VENMO_SETUP_PREFIX}%`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  // Already finished (a refresh or a second tap): just go back to the job.
  if (!payment?.processor_payment_intent_id) return back("saved");

  let vaultRef: string;
  try {
    vaultRef = await finishVenmoSave(payment.processor_payment_intent_id);
  } catch {
    return back("cancelled");
  }

  const { data: updated } = await admin
    .from("payments")
    .update({ processor_payment_intent_id: vaultRef })
    .eq("id", payment.id)
    .eq("processor_payment_intent_id", payment.processor_payment_intent_id)
    .select("id");
  if (!updated?.length) return back("saved");

  const { data: job } = await admin.from("jobs").select("*").eq("id", jobId).single();
  if (job) await advanceJobAfterPayment(admin, job, "venmo_saved");
  return back("saved");
}
