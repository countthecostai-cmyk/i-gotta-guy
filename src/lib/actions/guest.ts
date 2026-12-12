"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Guest booking: a customer books with just their name, phone, email and
 * service address. No password and no texted code. The Guy who takes the
 * job sees the phone number and calls or texts to confirm.
 *
 * Behind the scenes a passwordless customer account is created (so jobs,
 * receipts, report/block and delete account keep working exactly as for a
 * signed-up customer) and the browser is signed in to it. They can come
 * back later with "Email me a sign-in link" on the login page.
 *
 * If the email already belongs to an account we never sign the browser in
 * to it (that would let anyone who knows an email open that account). The
 * customer is asked to sign in instead.
 */

export type GuestBookingResult =
  | { ok: true; addressId: string; session?: { access_token: string; refresh_token: string } }
  | { ok: false; error: string; needsSignIn?: boolean };

const US_PHONE = /^\+?1?\D*(\d{3})\D*(\d{3})\D*(\d{4})$/;

const guestSchema = z.object({
  fullName: z.string().trim().min(1, "Enter your name.").max(120),
  phone: z
    .string()
    .trim()
    .regex(US_PHONE, "Enter a 10 digit phone number so your Guy can reach you."),
  email: z.string().trim().toLowerCase().email("Enter a valid email for your receipt."),
  line1: z.string().trim().min(1, "Enter your street address.").max(200),
  line2: z.string().trim().max(200).optional(),
  city: z.string().trim().min(1, "Enter your city.").max(120),
  state: z.string().trim().min(2, "Enter your state.").max(60),
  postalCode: z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Enter a 5 digit ZIP code."),
});

export type GuestDetails = z.input<typeof guestSchema>;

function formatPhone(raw: string) {
  const m = raw.match(US_PHONE);
  return m ? `(${m[1]}) ${m[2]}-${m[3]}` : raw;
}

export async function startGuestBooking(
  input: GuestDetails,
  opts?: { returnSession?: boolean },
): Promise<GuestBookingResult> {
  const parsed = guestSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Please check your details." };
  const d = parsed.data;

  const supabase = await createClient();
  const {
    data: { user: current },
  } = await supabase.auth.getUser();
  if (current) return { ok: false, error: "You're already signed in. Refresh the page to book." };

  const admin = createAdminClient();
  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email: d.email,
    email_confirm: true,
    user_metadata: {
      full_name: d.fullName,
      role: "customer",
      guest: true,
      // Read by handle_new_user(): makes the profile and a default address.
      address_line1: d.line1,
      address_line2: d.line2 || null,
      address_city: d.city,
      address_state: d.state,
      address_postal_code: d.postalCode,
    },
  });

  if (createError || !created.user) {
    if (createError && (createError.status === 422 || /already been registered|already exists/i.test(createError.message))) {
      return {
        ok: false,
        needsSignIn: true,
        error: "That email already has an account. Sign in to book, or use a different email.",
      };
    }
    console.error("[startGuestBooking] createUser failed:", createError?.message);
    return { ok: false, error: "We couldn't start your booking. Please try again." };
  }

  const userId = created.user.id;
  const phone = formatPhone(d.phone);

  const { error: phoneError } = await admin.from("profiles").update({ phone }).eq("id", userId);
  if (phoneError) console.error("[startGuestBooking] saving phone failed:", phoneError.message);

  let { data: address } = await admin
    .from("addresses")
    .select("id")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!address) {
    // The trigger normally makes it; fall back to inserting it here.
    const { data: inserted, error: insertError } = await admin
      .from("addresses")
      .insert({
        user_id: userId,
        label: "Home",
        line1: d.line1,
        line2: d.line2 || null,
        city: d.city,
        state: d.state,
        postal_code: d.postalCode,
        is_default: true,
      })
      .select("id")
      .single();
    if (insertError || !inserted) {
      console.error("[startGuestBooking] address insert failed:", insertError?.message);
      return { ok: false, error: "We couldn't save your address. Please try again." };
    }
    address = inserted;
  }

  // Sign this browser in to the new account without sending any email:
  // make a one-time link server-side and redeem it right away.
  const { data: link, error: linkError } = await admin.auth.admin.generateLink({ type: "magiclink", email: d.email });
  const tokenHash = link?.properties?.hashed_token;
  if (linkError || !tokenHash) {
    console.error("[startGuestBooking] generateLink failed:", linkError?.message);
    return { ok: false, error: "We couldn't start your booking. Please try again." };
  }
  const { data: verified, error: verifyError } = await supabase.auth.verifyOtp({ type: "email", token_hash: tokenHash });
  if (verifyError) {
    console.error("[startGuestBooking] verifyOtp failed:", verifyError.message);
    return { ok: false, error: "We couldn't start your booking. Please try again." };
  }

  // The iPhone app keeps its own session (no cookies), so it asks for the
  // new session back. It is the caller's own session either way.
  if (opts?.returnSession && verified.session) {
    return {
      ok: true,
      addressId: address.id,
      session: { access_token: verified.session.access_token, refresh_token: verified.session.refresh_token },
    };
  }

  return { ok: true, addressId: address.id };
}

/** Saves a phone number for a signed-in customer who doesn't have one yet. */
export async function saveMyPhone(raw: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = guestSchema.shape.phone.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0]?.message ?? "Enter a phone number." };
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  const { error } = await supabase.from("profiles").update({ phone: formatPhone(parsed.data) }).eq("id", user.id);
  if (error) return { ok: false, error: "We couldn't save your phone number. Please try again." };
  return { ok: true };
}
