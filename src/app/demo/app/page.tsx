import Link from "next/link";
import {
  ArrowRight,
  Brush,
  Hammer,
  Leaf,
  MapPin,
  Sprout,
  Trash2,
  TreePalm,
  TreePine,
  Truck,
  Droplets,
} from "lucide-react";
import { SampleTag, StatusPill } from "@/components/demo/demo-shell";

export const metadata = { title: "Customer app" };

const SERVICES = [
  { name: "Lawn Mowing", icon: Sprout },
  { name: "Yard Cleanup", icon: Leaf },
  { name: "Tree Trimming", icon: TreePine },
  { name: "Pressure Washing", icon: Droplets },
  { name: "Junk Removal", icon: Trash2 },
  { name: "Handyman", icon: Hammer },
  { name: "Hauling", icon: Truck },
  { name: "Painting", icon: Brush },
];

export default function DemoCustomerHome() {
  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-3xl border border-brand/25 bg-gradient-to-br from-[#1d4420] via-[#10291a] to-[#0a160d] p-6">
        <div className="mow-stripes absolute inset-0" aria-hidden="true" />
        <TreePalm className="absolute -bottom-5 -right-4 h-36 w-36 text-brand/15" aria-hidden="true" />
        <div className="relative">
          <p className="text-sm text-ink-soft">Hey Jordan, good to see you.</p>
          <h1 className="mt-1 font-poster text-4xl font-black leading-[0.95] text-ink">
            What do you <span className="text-grass">need done?</span>
          </h1>
          <p className="mt-2 max-w-sm text-sm text-ink-soft">
            Tell us about the job. You&apos;ll see the price before anything is booked.
          </p>
          <Link
            href="/demo/app/request"
            className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand shadow-[0_6px_24px_-8px_rgba(168,224,74,0.6)] hover:bg-brand-dark"
          >
            <Sprout className="h-4 w-4" aria-hidden="true" />
            Book a mow
          </Link>
        </div>
      </div>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-poster text-2xl font-extrabold text-ink">Active job</h2>
          <SampleTag />
        </div>
        <Link
          href="/demo/app/job"
          className="block rounded-2xl border border-brand/30 bg-paper-raised p-4 transition-colors hover:border-brand/60"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-semibold text-ink">Lawn Mowing</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-ink-soft">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                Front &amp; back yard · Today, 2 to 4 PM
              </p>
            </div>
            <StatusPill tone="brand">On the way</StatusPill>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-ink/10">
            <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-trust to-brand" />
          </div>
          <p className="mt-3 flex items-center gap-1 text-sm font-medium text-brand">
            Track your Guy <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </p>
        </Link>
      </section>

      <section>
        <h2 className="mb-3 font-poster text-2xl font-extrabold text-ink">Services</h2>
        <div className="grid grid-cols-4 gap-2.5">
          {SERVICES.map((s) => (
            <Link
              key={s.name}
              href="/demo/app/request"
              className="flex flex-col items-center gap-1.5 rounded-2xl border border-line bg-paper-raised px-1 py-3 text-center transition-colors hover:border-brand/50"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand/12 text-brand">
                <s.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-[11px] font-medium leading-tight text-ink">{s.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-poster text-2xl font-extrabold text-ink">Book again</h2>
          <SampleTag />
        </div>
        <div className="space-y-3">
          {[
            { name: "Lawn Mowing", when: "2 weeks ago", guy: "Marcus" },
            { name: "Yard Cleanup", when: "Last month", guy: "Marcus" },
          ].map((j) => (
            <div key={j.name} className="flex items-center justify-between rounded-2xl border border-line bg-paper-raised p-4">
              <div>
                <p className="font-semibold text-ink">{j.name}</p>
                <p className="text-sm text-ink-soft">
                  {j.when} · with {j.guy}
                </p>
              </div>
              <Link
                href="/demo/app/request"
                className="rounded-full border border-brand/40 px-4 py-1.5 text-sm font-semibold text-brand hover:bg-brand/10"
              >
                Rebook
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
