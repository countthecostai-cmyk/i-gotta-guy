import Link from "next/link";
import { Wordmark } from "@/components/ui/brand-mark";
import { PHOTOS } from "@/lib/marketing/photos";
import { SITE_TAGLINE } from "@/lib/config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-paper">
      {/* Brand panel (desktop) */}
      <aside className="photo-wash relative isolate hidden w-[44%] max-w-2xl flex-col justify-between overflow-hidden border-r border-line bg-[#0b0e0c] p-12 lg:flex">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote photo CDN */}
        <img src={PHOTOS.crew} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <Link href="/" aria-label="I Gotta Guy home" className="relative z-10">
          <Wordmark />
        </Link>
        <div className="relative z-10">
          <p className="font-poster text-6xl text-white">
            Need something done?
            <span className="block text-brand">We got a guy.</span>
          </p>
          <p className="mt-4 max-w-sm text-ink-soft">
            Lawn care and local help with the price up front and your Guy tracked from your phone.
          </p>
        </div>
        <p className="relative z-10 text-xs text-ink-soft">{SITE_TAGLINE}</p>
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
