"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { ActionError } from "./errors";

// Apple device tokens are 64+ hex characters.
const tokenSchema = z.string().regex(/^[0-9a-fA-F]{64,200}$/);

/** Saves this phone's push token for the signed-in customer. */
export async function registerDevice(token: string, platform: string = "ios") {
  const parsed = tokenSchema.parse(token);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new ActionError("You must be signed in.");

  // A phone belongs to whoever signed in on it last.
  const { error } = await createAdminClient()
    .from("device_tokens")
    .upsert(
      { token: parsed.toLowerCase(), user_id: user.id, platform: platform === "android" ? "android" : "ios", last_seen_at: new Date().toISOString() },
      { onConflict: "token" },
    );
  if (error) throw new ActionError("Couldn't turn on notifications. Please try again.");
  return { ok: true };
}

/** Removes this phone's push token (on sign out). */
export async function unregisterDevice(token: string) {
  const parsed = tokenSchema.safeParse(token);
  if (!parsed.success) return { ok: true };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: true };
  await supabase.from("device_tokens").delete().eq("token", parsed.data.toLowerCase()).eq("user_id", user.id);
  return { ok: true };
}
