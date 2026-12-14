import "server-only";
import { SITE_URL } from "@/lib/config";
import { getPaymentProcessor } from "./index";
import { chargeVenmo, isVenmoRef, refundVenmo, startVenmoSave, VENMO_PREFIX, VENMO_SETUP_PREFIX, venmoAvailable } from "./paypal";
import type { ChargeResult, ChargeSavedCardInput, RefundInput, RefundResult, SaveCardInput, SaveCardResult } from "./types";

/** How the customer chose to pay: card or Apple Pay through Stripe, or Venmo through PayPal. */
export type PayMethod = "card" | "venmo";

/** Which processor name to record on a payments row for this ref. */
export function processorNameFor(ref: string | null | undefined): string {
  return isVenmoRef(ref) ? "paypal" : getPaymentProcessor().name;
}

/** Save the customer's payment method for after the job. Nothing is charged. */
export async function saveForLater(method: PayMethod, input: SaveCardInput): Promise<SaveCardResult & { processorName: string }> {
  if (method === "venmo") {
    if (!venmoAvailable()) {
      return { success: false, cardRef: null, failureReason: "Venmo isn't available yet. Please use a card or Apple Pay.", processorName: "paypal" };
    }
    const r = await startVenmoSave({ jobId: input.jobId, siteUrl: SITE_URL });
    return r.success
      ? { success: true, cardRef: r.cardRef, redirectUrl: r.redirectUrl, processorName: "paypal" }
      : { success: false, cardRef: null, failureReason: r.failureReason, processorName: "paypal" };
  }
  const processor = getPaymentProcessor();
  const r = await processor.saveCardForLater(input);
  return { ...r, processorName: processor.name };
}

/** Is this ref a saved payment method that can still be charged? */
export function isChargeableRef(ref: string | null | undefined): ref is string {
  if (!ref) return false;
  // "venmo-setup:" means the customer hasn't approved Venmo yet: not chargeable.
  return ref.startsWith("setup:") || (ref.startsWith(VENMO_PREFIX) && !ref.startsWith(VENMO_SETUP_PREFIX));
}

/** Charge a saved card or saved Venmo. */
export async function chargeSaved(input: ChargeSavedCardInput): Promise<ChargeResult> {
  if (isVenmoRef(input.cardRef)) {
    return chargeVenmo(input);
  }
  return getPaymentProcessor().chargeSavedCard(input);
}

/** Refund through whichever processor took the payment. */
export async function refundPayment(input: RefundInput): Promise<RefundResult> {
  if (isVenmoRef(input.processorPaymentIntentId)) {
    const r = await refundVenmo({ ref: input.processorPaymentIntentId, amountCents: input.amountCents, jobId: input.jobId });
    return { success: r.success, processorRefundId: r.refundId, failureReason: r.failureReason };
  }
  return getPaymentProcessor().refund(input);
}
