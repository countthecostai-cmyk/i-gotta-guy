import { CheckCircle2, MapPin, MessageCircle, Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A hand-built picture of the customer app on a phone, used on the
 * marketing site. It's an illustration of the real screens (request →
 * matched → tracked), not live data, and it says so with an "Example" tag.
 */
export function PhonePreview({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative mx-auto w-[280px] rounded-[2.6rem] border border-white/10 bg-[#050806] p-3 shadow-[0_40px_120px_-30px_rgba(168,224,74,0.45)]",
        className,
      )}
      aria-label="Example of the I Gotta Guy app on a phone"
      role="img"
    >
      <div className="absolute left-1/2 top-3 h-5 w-24 -translate-x-1/2 rounded-full bg-black" aria-hidden="true" />
      <div className="overflow-hidden rounded-[2rem] bg-paper">
        <div className="flex items-center justify-between px-5 pb-2 pt-9">
          <div className="leading-none">
            <p className="font-poster text-sm font-extrabold text-ink">
              I Gotta <span className="text-grass">Guy</span>
            </p>
            <p className="mt-0.5 text-[9px] uppercase tracking-[0.25em] text-ink-soft">Lawn Service</p>
          </div>
          <span className="rounded-full bg-brand-light px-2 py-0.5 text-[10px] font-semibold text-brand-dark">Example</span>
        </div>

        <div className="space-y-3 px-4 pb-5">
          <div className="rounded-2xl bg-gradient-to-br from-[#1d3a1c] to-[#0f1811] p-4 ring-1 ring-brand/20">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-brand">Your job</p>
            <p className="mt-1 font-poster text-2xl font-extrabold text-ink">Lawn Mowing</p>
            <p className="flex items-center gap-1 text-[11px] text-ink-soft">
              <MapPin className="h-3 w-3" aria-hidden="true" /> Front & back yard
            </p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-trust to-brand" />
            </div>
            <p className="mt-1.5 text-[10px] font-medium text-brand-dark">Your Guy is on the way</p>
          </div>

          <ul className="space-y-2 rounded-2xl border border-line bg-paper-raised p-3.5">
            {[
              { label: "Request sent", done: true },
              { label: "Guy accepted", done: true },
              { label: "On the way", done: true },
              { label: "Job done, pay & tip", done: false },
            ].map((s) => (
              <li key={s.label} className="flex items-center gap-2 text-[11px]">
                <CheckCircle2
                  className={s.done ? "h-3.5 w-3.5 text-brand" : "h-3.5 w-3.5 text-ink-soft/40"}
                  aria-hidden="true"
                />
                <span className={s.done ? "text-ink" : "text-ink-soft"}>{s.label}</span>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3 rounded-2xl border border-line bg-paper-raised p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-trust font-poster text-sm font-bold text-white">
              G
            </div>
            <div className="flex-1">
              <p className="text-[12px] font-semibold text-ink">Your Guy</p>
              <p className="flex items-center gap-0.5 text-[10px] text-ink-soft">
                <Star className="h-2.5 w-2.5 fill-brand text-brand" aria-hidden="true" /> Rated after every job
              </p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand text-on-brand">
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
            </span>
          </div>

          <div className="flex items-center justify-between rounded-2xl bg-paper-raised px-4 py-3 ring-1 ring-line">
            <span className="text-[11px] text-ink-soft">Price shown before you book</span>
            <span className="font-poster text-lg font-extrabold text-brand">Up front</span>
          </div>
        </div>
      </div>
    </div>
  );
}
