"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { resolveReport, suspendGuy, banCustomer } from "@/lib/actions/admin";
import { Button } from "@/components/ui/button";

export function ReportActions({
  reportId,
  reportedUserId,
  reportedRole,
}: {
  reportId: string;
  reportedUserId: string | null;
  reportedRole: string | null;
}) {
  const router = useRouter();
  const [pending, startTransition] = React.useTransition();
  const [error, setError] = React.useState<string | null>(null);
  const [note, setNote] = React.useState("");

  function run(fn: () => Promise<unknown>) {
    setError(null);
    startTransition(async () => {
      try {
        await fn();
        router.refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong.");
      }
    });
  }

  const removeLabel = reportedRole === "guy" ? "Suspend Guy" : "Ban customer";

  return (
    <div className="space-y-2">
      <input
        value={note}
        onChange={(e) => setNote(e.target.value)}
        placeholder="Note (what you did)"
        className="w-full rounded-lg border border-line bg-paper-raised px-3 py-2 text-sm text-ink"
      />
      <div className="flex flex-wrap gap-2">
        {reportedUserId && (
          <Button
            size="sm"
            variant="danger"
            disabled={pending}
            onClick={() =>
              run(async () => {
                if (reportedRole === "guy") await suspendGuy(reportedUserId, "Your account was suspended after a report.");
                else await banCustomer(reportedUserId, "Your account was suspended after a report.");
                await resolveReport(reportId, "actioned", note || removeLabel);
              })
            }
          >
            {removeLabel}
          </Button>
        )}
        <Button size="sm" variant="outline" disabled={pending} onClick={() => run(() => resolveReport(reportId, "actioned", note))}>
          Mark handled
        </Button>
        <Button size="sm" variant="ghost" disabled={pending} onClick={() => run(() => resolveReport(reportId, "dismissed", note))}>
          Dismiss
        </Button>
      </div>
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
