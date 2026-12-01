import { AlertTriangle, DollarSign, Sprout, Users } from "lucide-react";
import { SampleTag, StatusPill } from "@/components/demo/demo-shell";

export const metadata = { title: "Owner dashboard" };

const STATS = [
  { label: "Jobs this week", value: "38", icon: Sprout },
  { label: "Revenue", value: "$2,140", icon: DollarSign },
  { label: "Active Guys", value: "6", icon: Users },
  { label: "Needs attention", value: "1", icon: AlertTriangle },
];

const JOBS = [
  { service: "Lawn Mowing", who: "Jordan → Marcus", status: "On the way", tone: "brand" as const },
  { service: "Tree Trimming", who: "Priya → Dev", status: "In progress", tone: "trust" as const },
  { service: "Tree Trimming", who: "Sam → unassigned", status: "Waiting", tone: "warn" as const },
  { service: "Lawn Mowing", who: "Alex → Marcus", status: "Done", tone: "muted" as const },
];

const WEEK = [40, 55, 35, 70, 60, 90, 75];

export default function DemoAdminHome() {
  return (
    <div className="space-y-7">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm text-ink-soft">Owner view</p>
          <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink">
            Business <span className="text-grass">overview</span>
          </h1>
        </div>
        <SampleTag />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {STATS.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-paper-raised p-4">
            <s.icon className="h-5 w-5 text-brand" aria-hidden="true" />
            <p className="mt-2 font-poster text-3xl font-black leading-none text-ink">{s.value}</p>
            <p className="mt-1 text-xs text-ink-soft">{s.label}</p>
          </div>
        ))}
      </div>

      <section className="rounded-2xl border border-line bg-paper-raised p-4">
        <p className="text-sm font-semibold text-ink">Jobs per day</p>
        <div className="mt-4 flex h-28 items-end gap-2" aria-label="Sample chart of jobs per day">
          {WEEK.map((h, i) => (
            <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-trust to-brand"
                style={{ height: `${Math.round(h * 0.85)}px` }}
              />
              <span className="text-[10px] text-ink-soft">{"MTWTFSS"[i]}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 font-poster text-2xl font-extrabold text-ink">Live jobs</h2>
        <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-paper-raised">
          {JOBS.map((j) => (
            <div key={j.who} className="flex items-center justify-between p-4">
              <div>
                <p className="font-semibold text-ink">{j.service}</p>
                <p className="text-sm text-ink-soft">{j.who}</p>
              </div>
              <StatusPill tone={j.tone}>{j.status}</StatusPill>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
