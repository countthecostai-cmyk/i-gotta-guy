"use client";

import { CreditCard } from "lucide-react";
import { cn } from "@/lib/utils";

export type PayMethod = "card" | "venmo";

/** Card or Apple Pay (default) or Venmo. Shown only when Venmo is set up. */
export function PayMethodPicker({ value, onChange }: { value: PayMethod; onChange: (m: PayMethod) => void }) {
  const option = (m: PayMethod, label: string, hint: string) => (
    <button
      type="button"
      onClick={() => onChange(m)}
      aria-pressed={value === m}
      className={cn(
        "flex flex-1 flex-col items-start rounded-xl border p-3 text-left transition",
        value === m ? "border-brand bg-brand/5" : "border-line bg-paper",
      )}
    >
      <span className="flex items-center gap-2 text-sm font-semibold text-ink">
        {m === "card" ? <CreditCard className="h-4 w-4" /> : <span className="font-bold text-[#008CFF]">V</span>}
        {label}
      </span>
      <span className="mt-0.5 text-xs text-ink-soft">{hint}</span>
    </button>
  );
  return (
    <div>
      <p className="mb-2 text-sm font-semibold text-ink">How do you want to pay?</p>
      <div className="flex gap-2">
        {option("card", "Card or Apple Pay", "Default")}
        {option("venmo", "Venmo", "Approve in the Venmo app")}
      </div>
    </div>
  );
}
