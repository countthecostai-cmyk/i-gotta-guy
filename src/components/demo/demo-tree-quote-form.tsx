"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, Check, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

const JOB_SIZES = [
  { key: "few", label: "A few branches", hint: "Reachable from the ground" },
  { key: "one", label: "One tree", hint: "Trim and shape" },
  { key: "several", label: "Several trees", hint: "Or a bigger job" },
] as const;

const EXTRAS = [
  { key: "haul", label: "Haul away the branches" },
  { key: "roof", label: "Branches over the roof or a fence" },
] as const;

export function DemoTreeQuoteForm() {
  const [size, setSize] = useState<(typeof JOB_SIZES)[number]["key"]>("one");
  const [extras, setExtras] = useState<string[]>(["haul"]);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <div className="rounded-3xl border border-brand/30 bg-brand-light/60 p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand text-on-brand">
          <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-poster text-3xl font-black text-ink">Quote requested</h2>
        <p className="mt-2 text-sm text-ink-soft">
          In the real app, a local Guy looks at your job and sends a price. Nothing is booked until you accept it.
          This demo didn&apos;t send anything.
        </p>
        <Link
          href="/demo/app"
          className="mt-5 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-on-brand hover:bg-brand-dark"
        >
          Back to home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-line bg-paper-raised p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">Address</p>
        <p className="mt-1 flex items-center gap-2 font-medium text-ink">
          <MapPin className="h-4 w-4 text-brand" aria-hidden="true" />
          Home · 123 Sample St
        </p>
      </section>

      <fieldset>
        <legend className="mb-2 font-poster text-xl font-extrabold text-ink">How big is the job?</legend>
        <div className="grid grid-cols-3 gap-2">
          {JOB_SIZES.map((s) => (
            <button
              key={s.key}
              type="button"
              onClick={() => setSize(s.key)}
              aria-pressed={size === s.key}
              className={cn(
                "rounded-2xl border p-3 text-left transition-colors",
                size === s.key ? "border-brand bg-brand/10" : "border-line bg-paper-raised hover:border-brand/40",
              )}
            >
              <span className="block text-sm font-semibold leading-tight text-ink">{s.label}</span>
              <span className="mt-1 block text-[11px] text-ink-soft">{s.hint}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-poster text-xl font-extrabold text-ink">Anything else?</legend>
        <div className="space-y-2">
          {EXTRAS.map((e) => {
            const on = extras.includes(e.key);
            return (
              <button
                key={e.key}
                type="button"
                aria-pressed={on}
                onClick={() => setExtras((prev) => (on ? prev.filter((k) => k !== e.key) : [...prev, e.key]))}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition-colors",
                  on ? "border-brand bg-brand/10" : "border-line bg-paper-raised hover:border-brand/40",
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-md border",
                    on ? "border-brand bg-brand text-on-brand" : "border-line",
                  )}
                >
                  {on && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
                </span>
                <span className="font-medium text-ink">{e.label}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-brand/40 p-4 text-sm text-ink-soft">
        <Camera className="h-5 w-5 text-brand" aria-hidden="true" />
        Add a photo of the tree. It gets you a faster, closer quote.
      </div>

      <div className="sticky bottom-20 rounded-2xl border border-brand/30 bg-paper-raised/95 p-4 shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.8)] backdrop-blur">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-ink-soft">Your price</p>
            <p className="font-poster text-2xl font-black leading-none text-ink">Quote first</p>
          </div>
          <button
            type="button"
            onClick={() => setSent(true)}
            className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-on-brand shadow-[0_6px_24px_-8px_rgba(168,224,74,0.6)] hover:bg-brand-dark"
          >
            Request a quote
          </button>
        </div>
        <p className="mt-2 text-[11px] text-ink-soft">Nothing is booked until you accept the quote.</p>
      </div>
    </div>
  );
}
