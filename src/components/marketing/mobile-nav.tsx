"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { LinkButton } from "@/components/marketing/link-button";
import { Wordmark } from "@/components/ui/brand-mark";

const NAV_LINKS = [
  { href: "/services", label: "Services" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/demo", label: "App Tour" },
  { href: "/become-a-guy", label: "Become A Guy" },
  { href: "/trust-safety", label: "Trust & Safety" },
  { href: "/faq", label: "FAQ" },
];

export function MobileNav({ isSignedIn }: { isSignedIn: boolean }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKey);
    // Close if the window grows to the desktop layout, which has no menu button.
    const desktop = window.matchMedia("(min-width: 1024px)");
    function onDesktop(e: MediaQueryListEvent) {
      if (e.matches) setOpen(false);
    }
    desktop.addEventListener("change", onDesktop);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        className="tap-target inline-flex items-center justify-center rounded-full p-2 text-ink hover:bg-ink/5"
      >
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>

      {/*
        Rendered into <body> on purpose: the sticky header uses backdrop-blur,
        and a blurred ancestor becomes the containing block for position:fixed
        children. Inside the header, this panel was clipped to the header's
        68px and the page showed through underneath it.
      */}
      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] flex flex-col bg-paper lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-line px-4 sm:px-6">
              <Link href="/" onClick={() => setOpen(false)} aria-label="I Gotta Guy home">
                <Wordmark />
              </Link>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="tap-target inline-flex items-center justify-center rounded-full p-2 text-ink hover:bg-ink/5"
              >
                <X className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto px-4 py-4 sm:px-6" aria-label="Mobile">
              <ul className="divide-y divide-line">
                {NAV_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={() => setOpen(false)}
                      className="group flex items-center justify-between py-4 font-poster text-3xl font-extrabold text-ink transition-colors hover:text-brand"
                    >
                      {link.label}
                      <ArrowRight
                        className="h-5 w-5 text-ink-soft transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="shrink-0 border-t border-line bg-paper-raised px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5 sm:px-6">
              {isSignedIn ? (
                <LinkButton variant="primary" size="lg" className="w-full" href="/app" onClick={() => setOpen(false)}>
                  Open the app
                </LinkButton>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <LinkButton variant="outline" size="lg" className="w-full" href="/login" onClick={() => setOpen(false)}>
                    Log in
                  </LinkButton>
                  <LinkButton variant="primary" size="lg" className="w-full" href="/signup" onClick={() => setOpen(false)}>
                    Book a mow
                  </LinkButton>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}
