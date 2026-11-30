import Link from "next/link";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { LinkButton } from "@/components/marketing/link-button";
import { MobileNav } from "@/components/marketing/mobile-nav";
import { Wordmark } from "@/components/ui/brand-mark";

const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/demo", label: "App Tour" },
  { href: "/become-a-guy", label: "Become A Guy" },
  { href: "/trust-safety", label: "Trust & Safety" },
  { href: "/faq", label: "FAQ" },
];

async function getIsSignedIn() {
  if (!isSupabaseConfigured) return false;
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return !!user;
  } catch {
    return false;
  }
}

export async function SiteHeader() {
  const isSignedIn = await getIsSignedIn();

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-paper/80 backdrop-blur-xl">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="I Gotta Guy home">
          <Wordmark />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="tap-target rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:bg-ink/5 hover:text-ink"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {isSignedIn ? (
            <LinkButton href="/app" variant="primary" size="sm">
              Open the app
            </LinkButton>
          ) : (
            <>
              <LinkButton href="/login" variant="ghost" size="sm">
                Log in
              </LinkButton>
              <LinkButton href="/signup" variant="primary" size="sm">
                Book a mow
              </LinkButton>
            </>
          )}
        </div>

        <MobileNav isSignedIn={isSignedIn} />
      </div>
    </header>
  );
}
