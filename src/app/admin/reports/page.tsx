import Link from "next/link";
import { requireAdminContext } from "../_lib/require-admin";
import { formatDateTime } from "../_lib/format";
import { PageHeader } from "@/components/admin/PageHeader";
import { ReportActions } from "@/components/admin/ReportActions";
import { Card, EmptyState } from "@/components/ui/primitives";
import { REPORT_REASON_LABELS, type ReportReason } from "@/lib/domain/safety";
import { cn } from "@/lib/utils";

export const metadata = { title: "Reports" };

const TABS = [
  { value: "open", label: "Open" },
  { value: "actioned", label: "Handled" },
  { value: "dismissed", label: "Dismissed" },
  { value: "all", label: "All" },
] as const;

/** User reports (App Store guideline 1.2). Aim to act on every open report within 24 hours. */
export default async function ReportsAdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { admin } = await requireAdminContext();
  const { status: statusParam } = await searchParams;
  const status = TABS.some((t) => t.value === statusParam) ? statusParam! : "open";

  let query = admin.from("content_reports").select("*").order("created_at", { ascending: false }).limit(200);
  if (status !== "all") query = query.eq("status", status);
  const { data: reports, error } = await query;

  const ids = new Set<string>();
  for (const r of reports ?? []) {
    if (r.reporter_id) ids.add(r.reporter_id);
    if (r.reported_user_id) ids.add(r.reported_user_id);
  }
  const people = new Map<string, { full_name: string; role: string }>();
  if (ids.size > 0) {
    const { data: profiles } = await admin.from("profiles").select("id, full_name, role").in("id", [...ids]);
    for (const p of profiles ?? []) people.set(p.id, { full_name: p.full_name, role: p.role });
  }

  return (
    <div>
      <PageHeader title="Reports" description="People reporting abusive or unsafe behavior. Review open reports within 24 hours." />

      <div className="mb-5 flex w-fit gap-1 overflow-x-auto rounded-xl bg-ink/5 p-1">
        {TABS.map((tab) => (
          <Link
            key={tab.value}
            href={tab.value === "open" ? "/admin/reports" : `/admin/reports?status=${tab.value}`}
            className={cn(
              "shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
              status === tab.value ? "bg-paper-raised text-ink shadow-sm" : "text-ink-soft hover:text-ink",
            )}
          >
            {tab.label}
          </Link>
        ))}
      </div>

      {error ? (
        <Card className="p-6 text-sm text-danger">Failed to load reports: {error.message}</Card>
      ) : !reports || reports.length === 0 ? (
        <EmptyState title="No reports in this view" description="Reports from customers and Guys show up here." />
      ) : (
        <div className="space-y-4">
          {reports.map((r) => {
            const reporter = r.reporter_id ? people.get(r.reporter_id) : undefined;
            const reported = r.reported_user_id ? people.get(r.reported_user_id) : undefined;
            const reportedHref = reported
              ? reported.role === "guy"
                ? `/admin/guys/${r.reported_user_id}`
                : `/admin/customers/${r.reported_user_id}`
              : null;
            return (
              <Card key={r.id} className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-1">
                    <p className="font-display text-base font-semibold text-ink">
                      {REPORT_REASON_LABELS[r.reason as ReportReason] ?? r.reason}
                    </p>
                    <p className="text-xs text-ink-soft">
                      {formatDateTime(r.created_at)} · from {reporter?.full_name ?? "deleted user"} about{" "}
                      {reportedHref ? (
                        <Link href={reportedHref} className="text-brand hover:underline">
                          {reported?.full_name} ({reported?.role})
                        </Link>
                      ) : (
                        "deleted user"
                      )}
                      {r.job_id && (
                        <>
                          {" · "}
                          <Link href={`/admin/jobs/${r.job_id}`} className="text-brand hover:underline">
                            job
                          </Link>
                        </>
                      )}
                    </p>
                    {r.details && <p className="whitespace-pre-wrap text-sm text-ink">{r.details}</p>}
                    {r.admin_note && <p className="text-xs text-ink-soft">Note: {r.admin_note}</p>}
                  </div>
                  {r.status === "open" && (
                    <div className="sm:w-72">
                      <ReportActions reportId={r.id} reportedUserId={r.reported_user_id} reportedRole={reported?.role ?? null} />
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
