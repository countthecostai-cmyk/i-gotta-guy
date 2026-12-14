/**
 * Marketplace payment boundary.
 *
 * This interface is the ONLY way the rest of the app touches a payment
 * processor. Swapping processors (or going from demo mode to live Stripe
 * Connect) never requires touching business logic elsewhere — only the
 * implementation registered in `./index.ts`.
 */

export interface ChargeCustomerInput {
  jobId: string;
  customerId: string;
  amountCents: number;
  /** Stripe (or equivalent) customer/payment-method reference, once real billing exists. */
  customerPaymentMethodRef?: string | null;
  description: string;
}

export interface ChargeResult {
  success: boolean;
  processorPaymentIntentId: string | null;
  processorFeeCents: number;
  status: "succeeded" | "pending" | "failed";
  failureReason?: string;
  /**
   * Present when the processor requires an external hosted flow (e.g. a
   * Stripe Checkout Session) before the charge can succeed. The caller
   * must redirect the customer here; the job stays in REQUESTED until a
   * webhook confirms payment and advances it to MATCHING.
   */
  redirectUrl?: string;
}

export interface PayoutProviderInput {
  guyId: string;
  jobId: string;
  amountCents: number;
  /** Stripe Connect account id (or equivalent), once real Connect onboarding exists. */
  connectAccountRef?: string | null;
}

export interface PayoutResult {
  success: boolean;
  processorTransferId: string | null;
  status: "paid" | "in_transit" | "failed";
  failureReason?: string;
}

export interface RefundInput {
  jobId: string;
  processorPaymentIntentId: string | null;
  amountCents: number;
  reason: string;
}

export interface RefundResult {
  success: boolean;
  processorRefundId: string | null;
  failureReason?: string;
}

/**
 * Pay after the job: at booking we only save the customer's card, and the
 * card is charged once the customer confirms the job is done.
 *
 * A saved card is referenced by a `cardRef` string stored in
 * payments.processor_payment_intent_id while the payment is still pending.
 * Refs start with SAVED_CARD_PREFIX so the rest of the app can tell "card
 * saved, not charged yet" apart from a real charge id.
 */
export const SAVED_CARD_PREFIX = "setup:";

export function isSavedCardRef(ref: string | null | undefined): ref is string {
  return typeof ref === "string" && ref.startsWith(SAVED_CARD_PREFIX);
}

export interface SaveCardInput {
  jobId: string;
  customerId: string;
  customerEmail?: string | null;
  description: string;
}

export interface SaveCardResult {
  success: boolean;
  /** Reference used later by chargeSavedCard. Starts with SAVED_CARD_PREFIX. */
  cardRef: string | null;
  failureReason?: string;
  /**
   * Present when the customer must enter their card on a hosted page
   * (Stripe Checkout in setup mode). The job stays REQUESTED until the
   * webhook confirms the card was saved.
   */
  redirectUrl?: string;
}

export interface ChargeSavedCardInput {
  jobId: string;
  customerId: string;
  amountCents: number;
  /** A SAVED_CARD_PREFIX ref, or an earlier charge id on the same card (for tips). */
  cardRef: string;
  description: string;
  /** Same key for the same charge, so a retry can never charge twice. */
  idempotencyKey: string;
}

export interface PaymentProcessor {
  readonly name: string;
  /** Whether this processor is fully configured to move real money. */
  readonly isLive: boolean;
  chargeCustomer(input: ChargeCustomerInput): Promise<ChargeResult>;
  /** Saves the customer's card at booking without charging it. */
  saveCardForLater(input: SaveCardInput): Promise<SaveCardResult>;
  /** Charges a card saved earlier, with no customer present (after the job). */
  chargeSavedCard(input: ChargeSavedCardInput): Promise<ChargeResult>;
  payoutProvider(input: PayoutProviderInput): Promise<PayoutResult>;
  refund(input: RefundInput): Promise<RefundResult>;
}
