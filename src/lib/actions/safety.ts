"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { notify } from "./notifications";
import { REPORT_REASONS } from "@/lib/domain/safety";

/**
 * Report and block (App Store Review guideline 1.2). Both return a plain
 * result object instead of throwing, so the friendly message survives
 * production builds (Next.js hides thrown server-action messages there).
 */
type Result = { ok: true } | { ok: false; error: string };


const reportSchema = z.object({
  reportedUserId: z.string().uuid(),
  jobId: z.string().uuid().nullable().optional(),
  reason: z.enum(REPORT_REASONS),
  details: z.string().max(2000).optional(),
  alsoBlock: z.boolean().optional(),
});

/** Only the two people on a job may report or block each other. */
async function sharesAJob(userId: string, otherId: string, jobId?: string | null) {
  const admin = createAdminClient();
  let query = admin
    .from("jobs")
    .select("id")
    .or(`and(customer_id.eq.${userId},guy_id.eq.${otherId}),and(customer_id.eq.${otherId},guy_id.eq.${userId})`)
    .limit(1);
  if (jobId) query = query.eq("id", jobId);
  const { data } = await query;
  return Boolean(data && data.length > 0);
}

export async function reportUser(input: z.infer<typeof reportSchema>): Promise<Result> {
  const parsed = reportSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Please pick a reason." };
  const { reportedUserId, jobId, reason, details, alsoBlock } = parsed.data;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  if (reportedUserId === user.id) return { ok: false, error: "You can't report yourself." };
  if (!(await sharesAJob(user.id, reportedUserId, jobId))) return { ok: false, error: "You can only report someone you've worked with." };

  const { error } = await supabase.from("content_reports").insert({
    reporter_id: user.id,
    reported_user_id: reportedUserId,
    job_id: jobId ?? null,
    reason,
    details: details?.trim() ?? "",
  });
  if (error) return { ok: false, error: "We couldn't send your report. Please try again." };

  if (alsoBlock) {
    await supabase.from("user_blocks").upsert({ blocker_id: user.id, blocked_id: reportedUserId }, { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true });
  }

  // Let every admin know so the report is reviewed within 24 hours.
  const admin = createAdminClient();
  const { data: admins } = await admin.from("profiles").select("id").eq("role", "admin");
  await Promise.all(
    (admins ?? []).map((a) => notify(a.id, "support_update", "New report to review", `A user reported someone for: ${reason}.`, { jobId: jobId ?? null })),
  );

  revalidatePath("/admin/reports");
  if (jobId) {
    revalidatePath(`/app/jobs/${jobId}`);
    revalidatePath(`/guy/jobs/${jobId}`);
  }
  return { ok: true };
}

const blockSchema = z.object({ userId: z.string().uuid(), jobId: z.string().uuid().nullable().optional() });

export async function blockUser(input: z.infer<typeof blockSchema>): Promise<Result> {
  const parsed = blockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Something went wrong." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };
  if (parsed.data.userId === user.id) return { ok: false, error: "You can't block yourself." };
  if (!(await sharesAJob(user.id, parsed.data.userId))) return { ok: false, error: "You can only block someone you've worked with." };

  const { error } = await supabase
    .from("user_blocks")
    .upsert({ blocker_id: user.id, blocked_id: parsed.data.userId }, { onConflict: "blocker_id,blocked_id", ignoreDuplicates: true });
  if (error) return { ok: false, error: "We couldn't block them. Please try again." };

  if (parsed.data.jobId) {
    revalidatePath(`/app/jobs/${parsed.data.jobId}`);
    revalidatePath(`/guy/jobs/${parsed.data.jobId}`);
  }
  return { ok: true };
}

export async function unblockUser(input: z.infer<typeof blockSchema>): Promise<Result> {
  const parsed = blockSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "Something went wrong." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "Please sign in again." };

  const { error } = await supabase.from("user_blocks").delete().eq("blocker_id", user.id).eq("blocked_id", parsed.data.userId);
  if (error) return { ok: false, error: "We couldn't unblock them. Please try again." };

  if (parsed.data.jobId) {
    revalidatePath(`/app/jobs/${parsed.data.jobId}`);
    revalidatePath(`/guy/jobs/${parsed.data.jobId}`);
  }
  return { ok: true };
}
