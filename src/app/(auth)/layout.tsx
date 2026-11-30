import Link from "next/link";
import { BrandIcon, Wordmark } from "@/components/ui/brand-mark";
import { SITE_TAGLINE } from "@/lib/config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-paper">
      {/* Brand panel (desktop) */}
      <aside className="relative isolate hidden w-[44%] max-w-2xl flex-col justify-between overflow-hidden border-r border-line bg-[#050906] p-12 lg:flex">
        <div className="mow-stripes absolute inset-0 -z-10" aria-hidden="true" />
        <div className="glow-lime absolute -left-24 top-1/3 -z-10 h-[620px] w-[620px] opacity-70" aria-hidden="true" />
        <Link href="/" aria-label="I Gotta Guy home">
          <Wordmark />
        </Link>
        <div>
          <BrandIcon className="h-64 w-64 drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
          <p className="mt-10 font-poster text-6xl font-black leading-[0.9] text-ink">
            Need something done?
            <span className="block text-grass">We got a guy.</span>
          </p>
          <p className="mt-4 max-w-sm text-ink-soft">
            Lawn care and local help with the price up front and your Guy tracked from your phone.
          </p>
        </div>
        <p className="text-xs text-ink-soft">{SITE_TAGLINE}</p>
      </aside>

      <div className="flex flex-1 flex-col">
        <header className="border-b border-line lg:hidden">
          <div className="mx-auto flex h-16 max-w-7xl items-center px-4 sm:px-6">
            <Link href="/" aria-label="I Gotta Guy home">
              <Wordmark />
            </Link>
          </div>
        </header>
        <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6 lg:px-12">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  );
}
