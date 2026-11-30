"use client";

import { useState } from "react";
import Link from "next/link";
import { Camera, Check, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { SampleTag } from "./demo-shell";

// Sample prices for the demo only. Real prices come from the service catalog.
const SIZES = [
  { key: "small", label: "Small", hint: "Under 1/8 acre", price: 35 },
  { key: "medium", label: "Medium", hint: "Up to 1/4 acre", price: 45 },
  { key: "large", label: "Large", hint: "Up to 1/2 acre", price: 60 },
] as const;

const EXTRAS = [
  { key: "edging", label: "Edging & blow off", price: 0, note: "Included" },
  { key: "bagging", label: "Bag the clippings", price: 10 },
  { key: "overgrown", label: "Overgrown (over 6 in.)", price: 15 },
] as const;

const WHEN = ["ASAP", "Tomorrow", "Pick a day"] as const;

export function DemoRequestForm() {
  const [size, setSize] = useState<(typeof SIZES)[number]["key"]>("medium");
  const [extras, setExtras] = useState<string[]>(["edging"]);
  const [when, setWhen] = useState<(typeof WHEN)[number]>("ASAP");
  const [booked, setBooked] = useState(false);

  const base = SIZES.find((s) => s.key === size)!.price;
  const extrasTotal = EXTRAS.filter((e) => extras.includes(e.key)).reduce((sum, e) => sum + e.price, 0);
  const total = base + extrasTotal;

  if (booked) {
    return (
      <div className="rounded-3xl border border-brand/30 bg-brand-light/60 p-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand text-on-brand">
          <Check className="h-7 w-7" strokeWidth={3} aria-hidden="true" />
        </span>
        <h2 className="mt-4 font-poster text-3xl font-black text-ink">Request sent</h2>
        <p className="mt-2 text-sm text-ink-soft">
          In the real app, local Guys see your job now and one accepts it. This demo didn&apos;t send anything.
        </p>
        <Link
          href="/demo/app/job"
          className="mt-5 inline-block rounded-full bg-brand px-6 py-3 text-sm font-semibold text-on-brand hover:bg-brand-dark"
        >
          See job tracking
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
        <legend className="mb-2 font-poster text-xl font-extrabold text-ink">How big is the yard?</legend>
        <div className="grid grid-cols-3 gap-2">
          {SIZES.map((s) => (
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
              <span className="block font-semibold text-ink">{s.label}</span>
              <span className="block text-[11px] text-ink-soft">{s.hint}</span>
              <span className="mt-1 block text-sm font-semibold text-brand">${s.price}</span>
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-poster text-xl font-extrabold text-ink">Extras</legend>
        <div className="space-y-2">
          {EXTRAS.map((e) => {
            const on = extras.includes(e.key);
            return (
              <button
                key={e.key}
                type="button"
                aria-pressed={on}
                onClick={() =>
                  setExtras((prev) => (on ? prev.filter((k) => k !== e.key) : [...prev, e.key]))
                }
                className={cn(
                  "flex w-full items-center justify-between rounded-2xl border p-3.5 text-left transition-colors",
                  on ? "border-brand bg-brand/10" : "border-line bg-paper-raised hover:border-brand/40",
                )}
              >
                <span className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-5 w-5 items-center justify-center rounded-md border",
                      on ? "border-brand bg-brand text-on-brand" : "border-line",
                    )}
                  >
                    {on && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
                  </span>
                  <span className="font-medium text-ink">{e.label}</span>
                </span>
                <span className="text-sm text-ink-soft">{"note" in e ? e.note : `+$${e.price}`}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="mb-2 font-poster text-xl font-extrabold text-ink">When?</legend>
        <div className="flex gap-2">
          {WHEN.map((w) => (
            <button
              key={w}
              type="button"
              aria-pressed={when === w}
              onClick={() => setWhen(w)}
              className={cn(
                "flex-1 rounded-full border py-2.5 text-sm font-semibold transition-colors",
                when === w ? "border-brand bg-brand text-on-brand" : "border-line text-ink-soft hover:text-ink",
              )}
            >
              {w}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-line p-4 text-sm text-ink-soft">
        <Camera className="h-5 w-5 text-brand" aria-hidden="true" />
        Add a photo of the yard (optional)
      </div>

      <div className="sticky bottom-20 rounded-2xl border border-brand/30 bg-paper-raised/95 p-4 shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.8)] backdrop-blur">
        <div className="flex items-end justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs text-ink-soft">
              Your price <SampleTag />
            </p>
            <p className="font-poster text-4xl font-black leading-none text-ink">${total}</p>
          </div>
          <button
            type="button"
            onClick={() => setBooked(true)}
            className="rounded-full bg-brand px-6 py-3 text-sm font-semibold text-on-brand shadow-[0_6px_24px_-8px_rgba(168,224,74,0.6)] hover:bg-brand-dark"
          >
            Request this mow
          </button>
        </div>
        <p className="mt-2 text-[11px] text-ink-soft">You only pay once the job is done.</p>
      </div>
    </div>
  );
}
