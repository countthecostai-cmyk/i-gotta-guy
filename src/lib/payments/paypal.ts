import "server-only";

/**
 * Venmo through PayPal (Stripe has no Venmo). Pay after the job, like cards:
 *
 *  1. At booking, a PayPal vault setup token is created and the customer
 *     approves Venmo on PayPal's page. Nothing is charged.
 *  2. On return, the setup token becomes a payment token (the saved Venmo).
 *  3. When the customer confirms the job is done, an order is created with
 *     that saved Venmo and captured.
 *
 * Money lands in the business's own PayPal business account, whose app
 * credentials go in PAYPAL_CLIENT_ID / PAYPAL_CLIENT_SECRET (pasted by the
 * owner, never committed). PAYPAL_ENV=sandbox for testing, live otherwise.
 * Venmo stays hidden unless both credentials are set and VENMO_ENABLED is
 * not "false". Set sandbox credentials on Preview only, never Production.
 *
 * Refs kept in payments.processor_payment_intent_id:
 *   venmo-setup:<setupTokenId>          customer hasn't approved yet
 *   venmo:<paymentTokenId>              Venmo saved, not charged
 *   venmo:<paymentTokenId>:<captureId>  charged
 */

export const VENMO_SETUP_PREFIX = "venmo-setup:";
export const VENMO_PREFIX = "venmo:";

export function isVenmoRef(ref: string | null | undefined): ref is string {
  return Boolean(ref && (ref.startsWith(VENMO_PREFIX) || ref.startsWith(VENMO_SETUP_PREFIX)));
}

export function parseVenmoRef(ref: string): { vaultId: string; captureId: string | null } | null {
  if (!ref.startsWith(VENMO_PREFIX)) return null;
  const [vaultId, captureId] = ref.slice(VENMO_PREFIX.length).split(":");
  return vaultId ? { vaultId, captureId: captureId ?? null } : null;
}

export function venmoAvailable(): boolean {
  return Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET && process.env.VENMO_ENABLED !== "false");
}

function baseUrl() {
  return process.env.PAYPAL_ENV === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com";
}

async function accessToken(): Promise<string> {
  const id = process.env.PAYPAL_CLIENT_ID;
  const secret = process.env.PAYPAL_CLIENT_SECRET;
  if (!id || !secret) throw new Error("Venmo isn't set up yet.");
  const res = await fetch(`${baseUrl()}/v1/oauth2/token`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`PayPal sign-in failed (${res.status})`);
  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) throw new Error("PayPal sign-in failed");
  return json.access_token;
}

type PayPalLink = { href: string; rel: string };

async function call<T>(path: string, body: unknown, requestId?: string): Promise<T> {
  const token = await accessToken();
  const res = await fetch(`${baseUrl()}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(requestId ? { "PayPal-Request-Id": requestId } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as T & { message?: string; details?: { issue?: string }[] };
  if (!res.ok) {
    const issue = json.details?.[0]?.issue;
    throw new Error(`PayPal ${res.status}${issue ? ` ${issue}` : ""}${json.message ? `: ${json.message}` : ""}`);
  }
  return json;
}

export type VenmoSaveResult =
  | { success: true; cardRef: string; redirectUrl: string }
  | { success: false; cardRef: null; failureReason: string };

/** Step 1: ask PayPal for a Venmo approval page. */
export async function startVenmoSave(input: { jobId: string; siteUrl: string }): Promise<VenmoSaveResult> {
  try {
    const returnUrl = `${input.siteUrl}/api/paypal/venmo-return?job=${input.jobId}`;
    const cancelUrl = `${input.siteUrl}/app/jobs/${input.jobId}?card=cancelled`;
    const setup = await call<{ id: string; links?: PayPalLink[] }>(
      "/v3/vault/setup-tokens",
      {
        payment_source: {
          venmo: {
            usage_type: "MERCHANT",
            customer_type: "CONSUMER",
            experience_context: {
              brand_name: "I Gotta Guy CC",
              shipping_preference: "NO_SHIPPING",
              return_url: returnUrl,
              cancel_url: cancelUrl,
            },
          },
        },
      },
      `igg-venmo-setup-${input.jobId}`,
    );
    const approve = setup.links?.find((l) => l.rel === "approve")?.href;
    if (!setup.id || !approve) throw new Error("PayPal gave no approval page");
    return { success: true, cardRef: `${VENMO_SETUP_PREFIX}${setup.id}`, redirectUrl: approve };
  } catch (err) {
    return { success: false, cardRef: null, failureReason: err instanceof Error ? err.message : "Venmo couldn't be set up" };
  }
}

/** Step 2: after the customer approved, turn the setup token into a saved Venmo. */
export async function finishVenmoSave(setupRef: string): Promise<string> {
  const setupTokenId = setupRef.slice(VENMO_SETUP_PREFIX.length);
  const token = await call<{ id: string }>(
    "/v3/vault/payment-tokens",
    { payment_source: { token: { id: setupTokenId, type: "SETUP_TOKEN" } } },
    `igg-venmo-token-${setupTokenId}`,
  );
  if (!token.id) throw new Error("PayPal didn't save the Venmo account");
  return `${VENMO_PREFIX}${token.id}`;
}

type Capture = {
  id: string;
  status: string;
  seller_receivable_breakdown?: { paypal_fee?: { value: string } };
};
type Order = { id: string; status: string; purchase_units?: { payments?: { captures?: Capture[] } }[] };

export type VenmoChargeResult = {
  success: boolean;
  processorPaymentIntentId: string | null;
  processorFeeCents: number;
  status: "succeeded" | "failed";
  failureReason?: string;
};

/** Step 3: charge the saved Venmo. Same idempotency key = same charge. */
export async function chargeVenmo(input: {
  cardRef: string;
  amountCents: number;
  jobId: string;
  description: string;
  idempotencyKey: string;
}): Promise<VenmoChargeResult> {
  const parsed = parseVenmoRef(input.cardRef);
  if (!parsed) {
    return { success: false, processorPaymentIntentId: null, processorFeeCents: 0, status: "failed", failureReason: "Venmo wasn't saved" };
  }
  try {
    let order = await call<Order>(
      "/v2/checkout/orders",
      {
        intent: "CAPTURE",
        purchase_units: [
          {
            reference_id: input.jobId,
            custom_id: input.jobId,
            description: input.description.slice(0, 127),
            amount: { currency_code: "USD", value: (input.amountCents / 100).toFixed(2) },
          },
        ],
        payment_source: { venmo: { vault_id: parsed.vaultId } },
      },
      input.idempotencyKey,
    );
    if (order.status !== "COMPLETED") {
      order = await call<Order>(`/v2/checkout/orders/${order.id}/capture`, undefined, `${input.idempotencyKey}-capture`);
    }
    const capture = order.purchase_units?.[0]?.payments?.captures?.[0];
    if (order.status !== "COMPLETED" || !capture || !["COMPLETED", "PENDING"].includes(capture.status)) {
      throw new Error(`Venmo payment not completed (${capture?.status ?? order.status})`);
    }
    const fee = Number(capture.seller_receivable_breakdown?.paypal_fee?.value ?? "0");
    return {
      success: true,
      processorPaymentIntentId: `${VENMO_PREFIX}${parsed.vaultId}:${capture.id}`,
      processorFeeCents: Math.round(fee * 100),
      status: "succeeded",
    };
  } catch (err) {
    return {
      success: false,
      processorPaymentIntentId: null,
      processorFeeCents: 0,
      status: "failed",
      failureReason: err instanceof Error ? err.message : "Venmo payment failed",
    };
  }
}

/** Refund a charged Venmo payment (all or part). */
export async function refundVenmo(input: { ref: string; amountCents: number; jobId: string }): Promise<{ success: boolean; refundId: string | null; failureReason?: string }> {
  const parsed = parseVenmoRef(input.ref);
  if (!parsed?.captureId) return { success: false, refundId: null, failureReason: "Nothing was charged to refund" };
  try {
    const refund = await call<{ id: string }>(
      `/v2/payments/captures/${parsed.captureId}/refund`,
      { amount: { currency_code: "USD", value: (input.amountCents / 100).toFixed(2) } },
      `igg-venmo-refund-${input.jobId}-${input.amountCents}`,
    );
    return { success: true, refundId: refund.id };
  } catch (err) {
    return { success: false, refundId: null, failureReason: err instanceof Error ? err.message : "Venmo refund failed" };
  }
}
