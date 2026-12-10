import Link from "next/link";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/config";
import { Wordmark } from "@/components/ui/brand-mark";

const FOOTER_LINKS: { heading: string; links: { href: string; label: string }[] }[] = [
  {
    heading: "Get things done",
    links: [
      { href: "/services", label: "Browse services" },
      { href: "/how-it-works", label: "How it works" },
      { href: "/signup", label: "Create an account" },
      { href: "/faq", label: "FAQ" },
    ],
  },
  {
    heading: "For Guys",
    links: [
      { href: "/become-a-guy", label: "Become a Guy" },
      { href: "/signup/guy", label: "Apply now" },
      { href: "/trust-safety", label: "Trust & safety" },
    ],
  },
  {
    heading: "Company",
    links: [
      { href: "/demo", label: "Take the app tour" },
      { href: "/support", label: "Support" },
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/login", label: "Log in" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line bg-[#050906]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          <div className="col-span-2 sm:col-span-1">
            <Link href="/" aria-label="I Gotta Guy home">
              <Wordmark iconClassName="h-16 w-16" />
            </Link>
            <p className="mt-4 max-w-xs font-poster text-2xl font-extrabold leading-tight text-ink">
              {SITE_TAGLINE}
            </p>
          </div>

          {FOOTER_LINKS.map((group) => (
            <div key={group.heading}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">{group.heading}</h3>
              <ul className="mt-3 space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-ink-soft hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-xs text-ink-soft sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {SITE_NAME} Lawn Service. All rights reserved.</p>
          <p>Made for local Guys and the yards they take care of.</p>
        </div>
      </div>
    </footer>
  );
}
