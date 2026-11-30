import Link from "next/link";
import { ArrowRight, LayoutDashboard, Share, SquarePlus, Sprout, Wrench } from "lucide-react";
import { BrandIcon } from "@/components/ui/brand-mark";

export const metadata = { title: "See the app" };

const APPS = [
  {
    href: "/demo/app",
    icon: Sprout,
    title: "Customer app",
    body: "Book a mow, see the price first, and track your Guy.",
  },
  {
    href: "/demo/guy",
    icon: Wrench,
    title: "Guy app",
    body: "Take jobs nearby, check in, and see what you earned.",
  },
  {
    href: "/demo/admin",
    icon: LayoutDashboard,
    title: "Owner dashboard",
    body: "Every job, Guy and payment in one place.",
  },
];

export default function DemoHome() {
  return (
    <div className="relative min-h-dvh overflow-hidden bg-paper">
      <div className="mow-stripes absolute inset-0" aria-hidden="true" />
      <div className="relative mx-auto max-w-md px-5 pb-16 pt-12">
        <BrandIcon className="mx-auto h-28 w-28 drop-shadow-[0_0_30px_rgba(168,224,74,0.35)]" />
        <h1 className="mt-6 text-center font-poster text-5xl font-black leading-[0.95] text-ink">
          The I Gotta Guy <span className="text-grass">app</span>
        </h1>
        <p className="mt-3 text-center text-sm text-ink-soft">
          A tour with sample data. Pick a side to look around.
        </p>

        <div className="mt-8 space-y-3">
          {APPS.map((app) => (
            <Link
              key={app.href}
              href={app.href}
              className="card-glass group flex items-center gap-4 rounded-2xl border border-line p-4 transition-colors hover:border-brand/50"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand/15 text-brand">
                <app.icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="flex-1">
                <span className="block font-poster text-2xl font-extrabold leading-none text-ink">{app.title}</span>
                <span className="mt-1 block text-sm text-ink-soft">{app.body}</span>
              </span>
              <ArrowRight className="h-5 w-5 text-ink-soft transition-transform group-hover:translate-x-0.5 group-hover:text-brand" aria-hidden="true" />
            </Link>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-brand/25 bg-brand-light/60 p-5">
          <h2 className="font-poster text-2xl font-extrabold text-ink">Put it on your phone</h2>
          <ol className="mt-3 space-y-2.5 text-sm text-ink-soft">
            <li className="flex gap-3">
              <Share className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              <span>
                <span className="font-semibold text-ink">iPhone:</span> open this site in Safari, tap Share, then Add to
                Home Screen.
              </span>
            </li>
            <li className="flex gap-3">
              <SquarePlus className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
              <span>
                <span className="font-semibold text-ink">Android:</span> open it in Chrome, tap the menu, then Add to
                Home screen or Install app.
              </span>
            </li>
          </ol>
          <p className="mt-3 text-xs text-ink-soft">It opens full screen with the I Gotta Guy badge as its icon.</p>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-center text-sm">
          <Link href="/signup" className="rounded-full bg-brand py-3 font-semibold text-on-brand hover:bg-brand-dark">
            Use the real app
          </Link>
          <Link href="/" className="py-2 text-ink-soft hover:text-ink">
            Back to the website
          </Link>
        </div>
      </div>
    </div>
  );
}
