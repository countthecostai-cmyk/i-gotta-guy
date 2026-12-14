import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { EmptyState } from "@/components/ui/primitives";
import { GuestPanel } from "@/components/customer/guest-panel";
import { JobCard, type JobCardData } from "@/components/customer/job-card";
import { isInFlight } from "@/components/customer/job-status-groups";
import { jobDisplayTitle } from "@/lib/domain/job-display";
import type { JobStatus } from "@/lib/domain/job-state-machine";
import type { Database } from "@/types/database";

export const metadata = { title: "Your bookings" };

type JobWithService = Database["public"]["Tables"]["jobs"]["Row"] & {
  services: { name: string; slug: string } | null;
};

export default async function JobsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">Your bookings</h1>
          <p className="mt-1 text-sm text-ink-soft">Track each job, message your Guy and pay when it&apos;s done.</p>
        </div>
        <GuestPanel
          title="No bookings yet"
          description="Book a service and it shows up here, so you can follow it from start to finish."
          next="/app/jobs"
        />
      </div>
    );
  }

  const { data: jobsRaw, error } = await supabase
    .from("jobs")
    .select("*, services(name, slug)")
    .eq("customer_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const jobs = (jobsRaw as JobWithService[] | null) ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">Your bookings</h1>
        <p className="mt-1 text-sm text-ink-soft">Track each job, message your Guy and pay when it&apos;s done.</p>
      </div>

      {error && <p className="text-sm text-danger">Couldn&apos;t load your jobs. Please refresh.</p>}

      {!error && jobs.length === 0 && (
        <EmptyState
          title="No bookings yet"
          description="When you request a service, it'll show up here so you can track it from start to finish."
          action={
            <Link href="/app" className="text-sm font-medium text-brand hover:underline">
              Browse services
            </Link>
          }
        />
      )}

      <div className="space-y-3">
        {jobs.map((job) => (
          <JobCard
            key={job.id}
            job={
              {
                id: job.id,
                status: job.status as JobStatus,
                serviceName: jobDisplayTitle(job.details, job.services?.name ?? "Service"),
                serviceSlug: job.services?.slug ?? "",
                city: job.city,
                state: job.state,
                scheduledStart: job.scheduled_start,
                isAsap: job.is_asap,
                totalCents: job.total_cents,
                createdAt: job.created_at,
              } satisfies JobCardData
            }
            showRebook={!isInFlight(job.status as JobStatus)}
          />
        ))}
      </div>
    </div>
  );
}
