import { Check, MapPin, MessageCircle, Phone, Star } from "lucide-react";
import { cn } from "@/lib/utils";
import { SampleTag, StatusPill } from "@/components/demo/demo-shell";

export const metadata = { title: "Your job" };

const STEPS = [
  { label: "Request sent", time: "1:12 PM", done: true },
  { label: "Marcus accepted", time: "1:20 PM", done: true },
  { label: "On the way", time: "2:05 PM", done: true, current: true },
  { label: "Mowing", done: false },
  { label: "Done, pay & tip", done: false },
];

const MESSAGES = [
  { from: "me", text: "Gate code is 1234. Dog is inside." },
  { from: "guy", text: "Got it. About 10 minutes out." },
];

export default function DemoJobPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-brand">Today, 2 to 4 PM</p>
          <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink">Lawn Mowing</h1>
          <p className="mt-1 flex items-center gap-1 text-sm text-ink-soft">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> Home · Front &amp; back yard
          </p>
        </div>
        <StatusPill tone="brand">On the way</StatusPill>
      </div>

      <section className="rounded-2xl border border-line bg-paper-raised p-5">
        <ol className="space-y-0">
          {STEPS.map((s, i) => (
            <li key={s.label} className="relative flex gap-3 pb-5 last:pb-0">
              {i < STEPS.length - 1 && (
                <span
                  className={cn("absolute left-[11px] top-6 h-full w-0.5", s.done ? "bg-brand/60" : "bg-line")}
                  aria-hidden="true"
                />
              )}
              <span
                className={cn(
                  "relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2",
                  s.done ? "border-brand bg-brand text-on-brand" : "border-line bg-paper",
                  s.current && "shadow-[0_0_16px_rgba(168,224,74,0.7)]",
                )}
              >
                {s.done && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
              </span>
              <div className="flex flex-1 items-center justify-between">
                <span className={cn("text-sm font-medium", s.done ? "text-ink" : "text-ink-soft")}>{s.label}</span>
                {s.time && <span className="text-xs text-ink-soft">{s.time}</span>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="flex items-center gap-4 rounded-2xl border border-line bg-paper-raised p-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-brand to-trust font-poster text-2xl font-black text-on-brand">
          M
        </span>
        <div className="flex-1">
          <p className="flex items-center gap-2 font-semibold text-ink">
            Marcus <SampleTag />
          </p>
          <p className="flex items-center gap-1 text-sm text-ink-soft">
            <Star className="h-3.5 w-3.5 fill-sun text-sun" aria-hidden="true" /> 4.9 · 120 jobs
          </p>
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand/15 text-brand">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink/5 text-ink-soft">
          <Phone className="h-5 w-5" aria-hidden="true" />
        </span>
      </section>

      <section>
        <h2 className="mb-3 font-poster text-2xl font-extrabold text-ink">Messages</h2>
        <div className="space-y-2 rounded-2xl border border-line bg-paper-raised p-4">
          {MESSAGES.map((m) => (
            <p
              key={m.text}
              className={cn(
                "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm",
                m.from === "me" ? "ml-auto bg-brand text-on-brand" : "bg-ink/8 text-ink",
              )}
            >
              {m.text}
            </p>
          ))}
          <div className="mt-3 rounded-full border border-line px-4 py-2.5 text-sm text-ink-soft">Message Marcus…</div>
        </div>
      </section>

      <section className="rounded-2xl border border-line bg-paper-raised p-4 text-sm">
        <div className="flex justify-between text-ink-soft">
          <span>Mow, medium yard</span>
          <span>$45</span>
        </div>
        <div className="mt-1.5 flex justify-between text-ink-soft">
          <span>Edging &amp; blow off</span>
          <span>Included</span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-line pt-3 font-semibold text-ink">
          <span className="flex items-center gap-2">
            Total, paid when done <SampleTag />
          </span>
          <span>$45</span>
        </div>
      </section>
    </div>
  );
}
