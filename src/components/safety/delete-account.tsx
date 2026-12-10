"use client";

import { useState, useTransition } from "react";
import { Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/primitives";
import { deleteMyAccount } from "@/lib/actions/account";

/** Delete account card for the customer and Guy profile pages. */
export function DeleteAccount({ isGuy = false }: { isGuy?: boolean }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function handleDelete() {
    setError(null);
    startTransition(async () => {
      const result = await deleteMyAccount({ confirm });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      // Full reload so every cached signed-in screen is dropped.
      window.location.replace("/account-deleted");
    });
  }

  return (
    <Card className="p-5 sm:p-6">
      <h2 className="font-display text-lg font-semibold text-ink">Delete account</h2>
      <p className="mt-1 text-sm text-ink-soft">
        Permanently delete your I Gotta Guy account and personal information
        {isGuy ? ", including your Guy profile, services and availability" : ", including your addresses and messages"}.
        We keep job and payment records only where the law requires it. This can&apos;t be undone.
      </p>
      {!open ? (
        <Button variant="outline" className="mt-4 text-danger hover:bg-danger-light" onClick={() => setOpen(true)}>
          <Trash2 className="h-4 w-4" /> Delete my account
        </Button>
      ) : (
        <div className="mt-4 space-y-3">
          <div>
            <Label htmlFor="confirm-delete">Type DELETE to confirm</Label>
            <Input id="confirm-delete" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="off" autoCapitalize="characters" />
          </div>
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex gap-2">
            <Button variant="danger" onClick={handleDelete} disabled={pending || confirm.trim().toUpperCase() !== "DELETE"}>
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Delete forever"}
            </Button>
            <Button variant="ghost" onClick={() => { setOpen(false); setConfirm(""); setError(null); }} disabled={pending}>
              Cancel
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}
