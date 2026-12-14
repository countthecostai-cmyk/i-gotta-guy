import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card } from "@/components/ui/primitives";

/**
 * What a guest sees on a tab that would show their own account details.
 * Never a sign-in wall: it says what will show up here, points back to
 * booking, and offers signing in only as a small option for someone who
 * booked before (App Store Review 5.1.1).
 */
export function GuestPanel({
  title,
  description,
  next,
}: {
  title: string;
  description: string;
  /** Where to come back to after signing in. */
  next: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-sm text-sm text-ink-soft">{description}</p>
      <Link
        href="/app"
        className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-on-brand transition-colors hover:bg-brand-dark"
      >
        Browse services
      </Link>
      <Link href={`/login?next=${encodeURIComponent(next)}`} className="mt-4 text-sm font-medium text-ink-soft hover:text-brand">
        Booked before? Sign in with your email
      </Link>
    </div>
  );
}

/** Help, terms and privacy links, for signed-in customers and guests alike. */
export function InfoLinks({ supportHref }: { supportHref: string }) {
  return (
    <Card className="divide-y divide-line">
      <Link href={supportHref} className="flex items-center justify-between gap-3 p-4 text-sm font-medium text-ink hover:text-brand">
        Help & support <ChevronRight className="h-4 w-4 text-ink-soft" />
      </Link>
      <Link href="/terms" className="flex items-center justify-between gap-3 p-4 text-sm font-medium text-ink hover:text-brand">
        Terms of Service <ChevronRight className="h-4 w-4 text-ink-soft" />
      </Link>
      <Link href="/privacy" className="flex items-center justify-between gap-3 p-4 text-sm font-medium text-ink hover:text-brand">
        Privacy Policy <ChevronRight className="h-4 w-4 text-ink-soft" />
      </Link>
    </Card>
  );
}
