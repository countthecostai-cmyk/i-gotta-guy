"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ClipboardList,
  DollarSign,
  Home,
  LayoutDashboard,
  MapPin,
  Settings,
  Sprout,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Wordmark } from "@/components/ui/brand-mark";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

const NAVS: Record<"customer" | "guy" | "admin", NavItem[]> = {
  customer: [
    { href: "/demo/app", label: "Home", icon: Home, exact: true },
    { href: "/demo/app/job", label: "Jobs", icon: ClipboardList },
    { href: "/demo/app/request", label: "Book", icon: Sprout },
    { href: "/demo", label: "Profile", icon: User, exact: true },
  ],
  guy: [
    { href: "/demo/guy", label: "Today", icon: Home, exact: true },
    { href: "/demo/app/job", label: "Jobs", icon: ClipboardList },
    { href: "/demo/guy", label: "Earnings", icon: DollarSign, exact: true },
    { href: "/demo", label: "Profile", icon: User, exact: true },
  ],
  admin: [
    { href: "/demo/admin", label: "Overview", icon: LayoutDashboard, exact: true },
    { href: "/demo/app/job", label: "Jobs", icon: ClipboardList },
    { href: "/demo/guy", label: "Guys", icon: Users },
    { href: "/demo", label: "Settings", icon: Settings, exact: true },
  ],
};

const MODES = [
  { key: "customer", label: "Customer", href: "/demo/app" },
  { key: "guy", label: "Guy", href: "/demo/guy" },
  { key: "admin", label: "Owner", href: "/demo/admin" },
] as const;

export function DemoShell({
  mode,
  children,
}: {
  mode: "customer" | "guy" | "admin";
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const items = NAVS[mode];
  const activeHref = items.find((i) => (i.exact ? pathname === i.href : pathname.startsWith(i.href)))?.href;

  return (
    <div className="flex min-h-dvh flex-col bg-paper">
      <div className="bg-brand px-4 py-1.5 text-center text-xs font-semibold text-on-brand">
        Demo with sample data. Nothing here is a real booking.
      </div>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <Link href="/demo" aria-label="Demo home">
            <Wordmark />
          </Link>
          <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-soft">
            <Bell className="h-5 w-5" aria-hidden="true" />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
          </span>
        </div>
        <div className="mx-auto flex max-w-3xl gap-1 px-4 pb-3" role="tablist" aria-label="Switch app">
          {MODES.map((m) => (
            <Link
              key={m.key}
              href={m.href}
              role="tab"
              aria-selected={mode === m.key}
              className={cn(
                "flex-1 rounded-full py-1.5 text-center text-xs font-semibold transition-colors",
                mode === m.key ? "bg-brand text-on-brand" : "bg-ink/5 text-ink-soft hover:text-ink",
              )}
            >
              {m.label} app
            </Link>
          ))}
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-5">{children}</main>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper-raised/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-stretch justify-around px-2 pb-[env(safe-area-inset-bottom)]">
          {items.map((item) => {
            const active = item.href === activeHref && item === items.find((i) => i.href === activeHref);
            const Icon = item.icon;
            return (
              <Link
                key={item.label}
                href={item.href}
                className={cn(
                  "relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2.5 text-xs font-medium",
                  active ? "text-brand" : "text-ink-soft",
                )}
              >
                {active && (
                  <span
                    className="absolute inset-x-6 top-0 h-0.5 rounded-full bg-brand shadow-[0_0_12px_rgba(168,224,74,0.8)]"
                    aria-hidden="true"
                  />
                )}
                <Icon className="h-5 w-5" strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function SampleTag({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "rounded-full border border-warn/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-warn",
        className,
      )}
    >
      Sample
    </span>
  );
}

export function StatusPill({ tone, children }: { tone: "brand" | "trust" | "warn" | "muted"; children: React.ReactNode }) {
  const styles = {
    brand: "bg-brand/15 text-brand",
    trust: "bg-trust-light text-trust-dark",
    warn: "bg-warn/15 text-warn",
    muted: "bg-ink/5 text-ink-soft",
  };
  return <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", styles[tone])}>{children}</span>;
}

export { MapPin };
