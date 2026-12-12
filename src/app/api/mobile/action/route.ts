import { NextResponse } from "next/server";
import { ActionError } from "@/lib/actions/errors";
import * as addresses from "@/lib/actions/addresses";
import * as messages from "@/lib/actions/messages";
import * as support from "@/lib/actions/support";
import * as reviews from "@/lib/actions/reviews";
import * as jobs from "@/lib/actions/jobs";
import * as safety from "@/lib/actions/safety";
import * as account from "@/lib/actions/account";
import * as guest from "@/lib/actions/guest";
import * as push from "@/lib/actions/push";
import * as profile from "@/app/app/profile/actions";
import { corsHeaders, preflight } from "../cors";

export const dynamic = "force-dynamic";

/**
 * The iPhone app runs the same customer server actions as the website, but
 * its screens are bundled in the app, so it can't use Next's own action
 * endpoint. It posts { module, name, args } here with its session in headers
 * (see lib/supabase/server.ts), and gets back what the action returned.
 *
 * Only customer actions are listed. Guy, admin and internal helpers (like
 * notify or settleCompletedJob) can't be reached this way.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAction = (...args: any[]) => Promise<unknown>;

const ACTIONS: Record<string, Record<string, AnyAction>> = {
  addresses: {
    addAddress: addresses.addAddress,
    deleteAddress: addresses.deleteAddress,
    setDefaultAddress: addresses.setDefaultAddress,
  },
  messages: { sendMessage: messages.sendMessage, markMessagesRead: messages.markMessagesRead },
  support: { createSupportTicket: support.createSupportTicket },
  reviews: { submitReview: reviews.submitReview },
  jobs: {
    createJobRequest: jobs.createJobRequest,
    customerCounterOffer: jobs.customerCounterOffer,
    declineOffer: jobs.declineOffer,
    acceptQuote: jobs.acceptQuote,
    confirmJobCompletion: jobs.confirmJobCompletion,
    reportCompletionProblem: jobs.reportCompletionProblem,
    cancelJob: jobs.cancelJob,
    addTip: jobs.addTip,
  },
  safety: { reportUser: safety.reportUser, blockUser: safety.blockUser, unblockUser: safety.unblockUser },
  account: { deleteMyAccount: account.deleteMyAccount },
  guest: {
    // The app keeps its own session, so it always gets the new one back.
    startGuestBooking: (input: guest.GuestDetails) => guest.startGuestBooking(input, { returnSession: true }),
    saveMyPhone: guest.saveMyPhone,
  },
  profile: { updateMyProfile: profile.updateMyProfile },
  push: { registerDevice: push.registerDevice, unregisterDevice: push.unregisterDevice },
};

function redirectTarget(err: unknown): string | null {
  const digest = (err as { digest?: unknown } | null)?.digest;
  if (typeof digest !== "string" || !digest.startsWith("NEXT_REDIRECT")) return null;
  return digest.split(";")[2] ?? "/app";
}

export async function POST(request: Request) {
  const cors = corsHeaders(request.headers.get("origin"));
  let body: { module?: unknown; name?: unknown; args?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Bad request." }, { status: 400, headers: cors });
  }

  const mod = typeof body.module === "string" ? ACTIONS[body.module] : undefined;
  const fn = mod && typeof body.name === "string" && Object.hasOwn(mod, body.name) ? mod[body.name] : undefined;
  if (!fn) return NextResponse.json({ error: "Unknown action." }, { status: 404, headers: cors });
  const args = Array.isArray(body.args) ? body.args : [];

  try {
    const result = await fn(...args);
    return NextResponse.json({ result: result ?? null }, { headers: cors });
  } catch (err) {
    const target = redirectTarget(err);
    if (target) return NextResponse.json({ redirect: target }, { headers: cors });
    if (err instanceof ActionError) {
      return NextResponse.json({ actionError: err.message }, { status: 400, headers: cors });
    }
    console.error(`[mobile action] ${String(body.module)}.${String(body.name)} failed:`, err);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500, headers: cors });
  }
}

export const OPTIONS = preflight;
