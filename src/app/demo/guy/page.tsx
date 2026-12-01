import { Clock, MapPin, Navigation, Power, Star } from "lucide-react";
import { SampleTag, StatusPill } from "@/components/demo/demo-shell";

export const metadata = { title: "Guy app" };

const AVAILABLE = [
  { service: "Lawn Mowing", where: "1.2 mi away", when: "Today, after 3 PM", pay: "$40" },
  { service: "Tree Trimming", where: "2.8 mi away", when: "Tomorrow morning", pay: "Quote" },
  { service: "Lawn Mowing", where: "3.1 mi away", when: "Saturday", pay: "$55" },
];

export default function DemoGuyHome() {
  return (
    <div className="space-y-7">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-ink-soft">Hey Marcus</p>
          <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink">
            Today&apos;s <span className="text-grass">route</span>
          </h1>
        </div>
        <span className="flex items-center gap-2 rounded-full bg-brand/15 px-3 py-1.5 text-xs font-semibold text-brand">
          <Power className="h-3.5 w-3.5" aria-hidden="true" /> Online
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        {[
          { label: "This week", value: "$640" },
          { label: "Jobs done", value: "14" },
          { label: "Rating", value: "4.9" },
        ].map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-paper-raised p-3">
            <p className="font-poster text-3xl font-black leading-none text-ink">{s.value}</p>
            <p className="mt-1 text-[11px] text-ink-soft">{s.label}</p>
          </div>
        ))}
      </div>
      <p className="-mt-4 flex justify-end">
        <SampleTag />
      </p>

      <section>
        <h2 className="mb-3 font-poster text-2xl font-extrabold text-ink">Up next</h2>
        <div className="rounded-2xl border border-brand/40 bg-gradient-to-br from-[#1d4420] to-[#0d1d11] p-4">
          <div className="flex items-start justify-between">
            <div>
              <p className="font-semibold text-ink">Lawn Mowing · Jordan</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-soft">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> 123 Sample St · Front &amp; back
              </p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-soft">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" /> 2 to 4 PM · Gate code in notes
              </p>
            </div>
            <StatusPill tone="brand">On the way</StatusPill>
          </div>
          <div className="mt-4 flex gap-2">
            <span className="flex flex-1 items-center justify-center gap-2 rounded-full bg-brand py-2.5 text-sm font-semibold text-on-brand">
              <Navigation className="h-4 w-4" aria-hidden="true" /> Directions
            </span>
            <span className="flex flex-1 items-center justify-center rounded-full border border-brand/40 py-2.5 text-sm font-semibold text-brand">
              I&apos;m here
            </span>
          </div>
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-poster text-2xl font-extrabold text-ink">Jobs near you</h2>
        <div className="space-y-3">
          {AVAILABLE.map((j) => (
            <div key={j.where} className="flex items-center justify-between rounded-2xl border border-line bg-paper-raised p-4">
              <div>
                <p className="font-semibold text-ink">{j.service}</p>
                <p className="text-sm text-ink-soft">
                  {j.where} · {j.when}
                </p>
              </div>
              <div className="text-right">
                <p className="font-poster text-2xl font-black leading-none text-brand">{j.pay}</p>
                <span className="mt-1.5 inline-block rounded-full bg-brand px-3 py-1 text-xs font-semibold text-on-brand">
                  {j.pay === "Quote" ? "Send quote" : "Accept"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center gap-3 rounded-2xl border border-line bg-paper-raised p-4 text-sm text-ink-soft">
        <Star className="h-5 w-5 fill-sun text-sun" aria-hidden="true" />
        &ldquo;Lines were perfect, thanks!&rdquo; · Latest review
        <SampleTag className="ml-auto" />
      </section>
    </div>
  );
}
