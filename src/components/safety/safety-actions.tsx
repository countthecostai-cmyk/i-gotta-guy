"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Flag, Ban, Loader2, CircleCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label, Textarea } from "@/components/ui/primitives";
import { reportUser, blockUser, unblockUser } from "@/lib/actions/safety";
import { REPORT_REASONS, REPORT_REASON_LABELS, type ReportReason } from "@/lib/domain/safety";

/**
 * Report and block controls shown wherever two people talk (App Store
 * Review guideline 1.2). `otherLabel` is how we refer to the other person,
 * e.g. "your Guy" or "this customer".
 */
export function SafetyActions({
  otherUserId,
  otherLabel,
  jobId,
  blockedByMe,
}: {
  otherUserId: string;
  otherLabel: string;
  jobId: string;
  blockedByMe: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"idle" | "report" | "block" | "reported">("idle");
  const [reason, setReason] = useState<ReportReason | null>(null);
  const [details, setDetails] = useState("");
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submitReport() {
    if (!reason) {
      setError("Please pick a reason.");
      return;
    }
    setError(null);
    startTransition(async () => {
      const result = await reportUser({ reportedUserId: otherUserId, jobId, reason, details, alsoBlock });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMode("reported");
      router.refresh();
    });
  }

  function toggleBlock(block: boolean) {
    setError(null);
    startTransition(async () => {
      const result = block ? await blockUser({ userId: otherUserId, jobId }) : await unblockUser({ userId: otherUserId, jobId });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setMode("idle");
      router.refresh();
    });
  }

  if (mode === "reported") {
    return (
      <p className="flex items-start gap-2 rounded-xl border border-line bg-paper p-3 text-sm text-ink-soft">
        <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-trust-dark" />
        Thanks for telling us. Our team reviews every report within 24 hours and will remove content or accounts that
        break our rules.
      </p>
    );
  }

  if (mode === "report") {
    return (
      <div className="space-y-3 rounded-xl border border-line bg-paper p-3">
        <p className="text-sm font-semibold text-ink">Report {otherLabel}</p>
        <fieldset className="space-y-1.5">
          <legend className="sr-only">Reason</legend>
          {REPORT_REASONS.map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm text-ink">
              <input type="radio" name={`reason-${jobId}`} checked={reason === r} onChange={() => setReason(r)} />
              {REPORT_REASON_LABELS[r]}
            </label>
          ))}
        </fieldset>
        <div>
          <Label htmlFor={`details-${jobId}`}>What happened? (optional)</Label>
          <Textarea id={`details-${jobId}`} rows={3} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} />
        </div>
        {!blockedByMe && (
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} />
            Also block {otherLabel}
          </label>
        )}
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex gap-2">
          <Button size="sm" onClick={submitReport} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send report"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMode("idle")} disabled={pending}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  if (mode === "block") {
    return (
      <div className="space-y-3 rounded-xl border border-line bg-paper p-3">
        <p className="text-sm text-ink">
          Block {otherLabel}? Neither of you will be able to send messages, and you won&apos;t see theirs. You can
          unblock any time.
        </p>
        {error && <p className="text-sm text-danger">{error}</p>}
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="text-danger" onClick={() => toggleBlock(true)} disabled={pending}>
            {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Block"}
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setMode("idle")} disabled={pending}>
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
      <button type="button" onClick={() => setMode("report")} className="tap-target inline-flex items-center gap-1 text-ink-soft hover:text-ink">
        <Flag className="h-3.5 w-3.5" /> Report {otherLabel}
      </button>
      {blockedByMe ? (
        <button type="button" onClick={() => toggleBlock(false)} disabled={pending} className="tap-target inline-flex items-center gap-1 text-ink-soft hover:text-ink">
          <Ban className="h-3.5 w-3.5" /> Unblock {otherLabel}
        </button>
      ) : (
        <button type="button" onClick={() => setMode("block")} className="tap-target inline-flex items-center gap-1 text-ink-soft hover:text-ink">
          <Ban className="h-3.5 w-3.5" /> Block {otherLabel}
        </button>
      )}
      {error && <span className="text-danger">{error}</span>}
    </div>
  );
}
