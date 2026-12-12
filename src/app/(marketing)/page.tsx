import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Clock,
  HandCoins,
  TreePalm,
} from "lucide-react";
import { LinkButton } from "@/components/marketing/link-button";
import { BrandIcon } from "@/components/ui/brand-mark";
import { SERVICE_ICONS } from "@/lib/marketing/service-icons";
import {
  FEATURED_SERVICES,
  HOW_IT_WORKS_STEPS,
} from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: { absolute: "I Gotta Guy Lawn Service — Need something done? We got a guy." },
  description:
    "Lawn mowing and tree trimming from a trusted local Guy. See your price up front, track the job from your phone, and pay when it's done.",
  alternates: { canonical: "/" },
};


function SectionEyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-brand">
      <span className="h-px w-6 bg-brand" aria-hidden="true" />
      {children}
    </p>
  );
}

export default async function HomePage() {
  // Customers can browse and price a job without an account, so every
  // booking button goes straight into the app.
  const requestHref = "/app";

  return (
    <>
      {/* ---------------- Hero ---------------- */}
      <section className="relative isolate overflow-hidden border-b border-line">
        <div className="mow-stripes absolute inset-0 -z-10" aria-hidden="true" />
        <div
          className="glow-lime absolute -right-40 -top-40 -z-10 h-[720px] w-[720px] opacity-80"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#0d2412] to-transparent"
          aria-hidden="true"
        />

        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 md:pb-24 md:pt-16 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-brand/30 bg-brand-light px-3 py-1 text-xs font-semibold text-brand-dark">
              <TreePalm className="h-3.5 w-3.5" aria-hidden="true" />
              Lawn mowing & tree trimming, booked from your phone
            </p>
            <h1 className="mt-6 font-poster text-[3.4rem] font-black leading-[0.9] text-ink sm:text-7xl lg:text-[5.6rem]">
              Need something done?
              <span className="mt-1 block text-grass drop-shadow-[0_4px_30px_rgba(168,224,74,0.25)]">
                We got a guy.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              Fresh-cut lawns, clean edges, and yards that look taken care of. Request a mow or a tree trim, see the price before you book, and track your Guy right from your phone.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton href={requestHref} size="lg" className="h-14 px-8 text-base">
                Book a mow
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/services" variant="outline" size="lg" className="h-14 px-8 text-base">
                See our services
              </LinkButton>
            </div>

            <dl className="mt-10 grid max-w-xl grid-cols-3 gap-3">
              {[
                { icon: HandCoins, label: "Price up front", sr: "Pricing" },
                { icon: Clock, label: "Fast booking", sr: "Speed" },
                { icon: BadgeCheck, label: "Rated local Guys", sr: "Trust" },
              ].map((item) => (
                <div key={item.label} className="card-glass rounded-2xl px-3 py-3">
                  <dt className="sr-only">{item.sr}</dt>
                  <dd className="flex flex-col gap-1.5 text-sm font-semibold text-ink sm:flex-row sm:items-center">
                    <item.icon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                    {item.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto flex w-full max-w-md justify-center lg:max-w-none">
            <div className="glow-lime absolute inset-0 scale-110" aria-hidden="true" />
            <BrandIcon className="relative h-auto w-[78%] max-w-[440px] drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
          </div>
        </div>
      </section>

      {/* ---------------- Services ---------------- */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <SectionEyebrow>What we handle</SectionEyebrow>
              <h2 className="mt-3 font-poster text-5xl font-black text-ink sm:text-6xl">
                Your yard, <span className="text-grass">handled.</span>
              </h2>
              <p className="mt-3 text-ink-soft">
                Two things, done right: fresh-cut lawns and well-kept trees, from a local Guy who
                shows up when they say they will.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark"
            >
              See both services
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {FEATURED_SERVICES.map((service, i) => {
              const Icon = SERVICE_ICONS[service.icon];
              return (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className={
                    i === 0
                      ? "group relative overflow-hidden rounded-3xl border border-brand/40 bg-gradient-to-br from-[#1f4a1f] via-[#12301a] to-[#0b1a0f] p-7 transition hover:border-brand/70 sm:p-9"
                      : "group relative overflow-hidden rounded-3xl border border-line bg-paper-raised p-7 transition hover:border-brand/40 sm:p-9"
                  }
                >
                  {i === 0 && <div className="mow-stripes absolute inset-0 opacity-70" aria-hidden="true" />}
                  <div className="relative flex h-full flex-col">
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-on-brand">
                        <Icon className="h-7 w-7" aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-black/30 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-sun">
                        {service.tag}
                      </span>
                    </div>
                    <h3 className="mt-6 font-poster text-5xl font-black text-ink">{service.name}</h3>
                    <p className="mt-2 max-w-sm text-ink-soft">{service.blurb}</p>
                    <ul className="mt-6 space-y-2.5 text-sm text-ink">
                      {service.points.map((line) => (
                        <li key={line} className="flex items-center gap-2.5">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                          {line}
                        </li>
                      ))}
                    </ul>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold text-brand">
                      {service.cta}
                      <ArrowRight
                        className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="relative overflow-hidden border-b border-line bg-paper-raised">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <SectionEyebrow>How it works</SectionEyebrow>
            <h2 className="mt-3 font-poster text-5xl font-black text-ink sm:text-6xl">
              Four steps to a <span className="text-grass">fresh cut.</span>
            </h2>
          </div>
          <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step, i) => (
              <li key={step.title} className="relative rounded-3xl border border-line bg-paper p-6">
                <span className="font-poster text-7xl font-black leading-none text-grass opacity-90">
                  0{i + 1}
                </span>
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- Final CTA ---------------- */}
      <section className="relative isolate overflow-hidden">
        <div className="mow-stripes absolute inset-0 -z-10" aria-hidden="true" />
        <div className="glow-lime absolute left-1/2 top-1/2 -z-10 h-[600px] w-[900px] -translate-x-1/2 -translate-y-1/2 opacity-70" aria-hidden="true" />
        <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-24 text-center sm:px-6 lg:px-8">
          <BrandIcon className="h-28 w-28" />
          <h2 className="mt-8 font-poster text-6xl font-black leading-[0.9] text-ink sm:text-7xl">
            Grass getting tall?
            <span className="block text-grass">We got a guy.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-ink-soft">
            Book your first mow in a couple of minutes. You&rsquo;ll see the price before anything is
            booked.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <LinkButton href={requestHref} size="lg" className="h-14 px-8 text-base">
              Book a mow
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
