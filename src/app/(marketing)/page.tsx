import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  Clock,
  HandCoins,
  Leaf,
  MapPinned,
  MessageCircle,
  Smartphone,
  SprayCan,
  Sprout,
  Star,
  TreePalm,
  Truck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { LinkButton } from "@/components/marketing/link-button";
import { FaqItem } from "@/components/marketing/faq-item";
import { PhonePreview } from "@/components/marketing/home/phone-preview";
import { BrandIcon } from "@/components/ui/brand-mark";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import {
  FAQS,
  FEATURED_SERVICES,
  HOW_IT_WORKS_STEPS,
  MARQUEE_ITEMS,
  TESTIMONIALS,
} from "@/lib/marketing/content";

export const metadata: Metadata = {
  title: { absolute: "I Gotta Guy Lawn Service — Need something done? We got a guy." },
  description:
    "Mowing, edging, yard cleanup, tree trimming and more from a trusted local Guy. See your price up front, track the job from your phone, and pay when it's done.",
  alternates: { canonical: "/" },
};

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

const SERVICE_ICONS: Record<(typeof FEATURED_SERVICES)[number]["icon"], LucideIcon> = {
  mow: Sprout,
  leaf: Leaf,
  tree: TreePalm,
  spray: SprayCan,
  truck: Truck,
  wrench: Wrench,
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
  const isSignedIn = await getIsSignedIn();
  const requestHref = isSignedIn ? "/app" : "/signup";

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
              Lawn care & local help, booked from your phone
            </p>
            <h1 className="mt-6 font-poster text-[3.4rem] font-black leading-[0.9] text-ink sm:text-7xl lg:text-[5.6rem]">
              Need something done?
              <span className="mt-1 block text-grass drop-shadow-[0_4px_30px_rgba(168,224,74,0.25)]">
                We got a guy.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">
              Fresh-cut lawns, clean edges, and yards that look taken care of. Request a mow or any
              yard job, see the price before you book, and track your Guy right from your phone.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <LinkButton href={requestHref} size="lg" className="h-14 px-8 text-base">
                Book a mow
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </LinkButton>
              <LinkButton href="/services" variant="outline" size="lg" className="h-14 px-8 text-base">
                See all services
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
            <BrandIcon className="animate-float-slow relative h-auto w-[78%] max-w-[440px] drop-shadow-[0_30px_60px_rgba(0,0,0,0.6)]" />
          </div>
        </div>
      </section>

      {/* ---------------- Service marquee ---------------- */}
      <div className="overflow-hidden border-b border-line bg-brand py-3.5" aria-hidden="true">
        <div className="animate-marquee flex w-max gap-8 whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={`${item}-${i}`}
              className="flex items-center gap-8 font-poster text-lg font-extrabold text-on-brand"
            >
              {item}
              <TreePalm className="h-4 w-4 opacity-60" />
            </span>
          ))}
        </div>
      </div>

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
                Lawn care is what we do best. When something else needs doing around the house, we
                got a guy for that too.
              </p>
            </div>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark"
            >
              Browse every service
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED_SERVICES.slice(0, 5).map((service) => {
              const Icon = SERVICE_ICONS[service.icon];
              return (
                <Link
                  key={service.slug}
                  href={`/services/${service.slug}`}
                  className={
                    service.featured
                      ? "group relative overflow-hidden rounded-3xl border border-brand/40 bg-gradient-to-br from-[#1f4a1f] via-[#12301a] to-[#0b1a0f] p-7 sm:col-span-2 lg:col-span-1 lg:row-span-2"
                      : "group relative overflow-hidden rounded-3xl border border-line bg-paper-raised p-6 transition hover:-translate-y-0.5 hover:border-brand/40"
                  }
                >
                  {service.featured && (
                    <div className="mow-stripes absolute inset-0 opacity-70" aria-hidden="true" />
                  )}
                  <div className="relative flex h-full flex-col">
                    <span
                      className={
                        service.featured
                          ? "flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-on-brand"
                          : "flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-light text-brand"
                      }
                    >
                      <Icon className={service.featured ? "h-7 w-7" : "h-6 w-6"} aria-hidden="true" />
                    </span>
                    {service.featured && (
                      <span className="mt-6 w-fit rounded-full bg-black/30 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-sun">
                        Our bread and butter
                      </span>
                    )}
                    <h3
                      className={
                        service.featured
                          ? "mt-3 font-poster text-5xl font-black text-ink"
                          : "mt-5 font-poster text-2xl font-extrabold text-ink group-hover:text-brand-dark"
                      }
                    >
                      {service.name}
                    </h3>
                    <p className={service.featured ? "mt-2 max-w-xs text-ink-soft" : "mt-1 text-sm text-ink-soft"}>
                      {service.blurb}
                    </p>
                    {service.featured && (
                      <ul className="mt-6 space-y-2 text-sm text-ink">
                        {["Mow, edge & blow off", "Front, back & side yards", "Overgrown? Just tell us when you book"].map(
                          (line) => (
                            <li key={line} className="flex items-center gap-2">
                              <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
                              {line}
                            </li>
                          ),
                        )}
                      </ul>
                    )}
                    <span
                      className={
                        service.featured
                          ? "mt-auto inline-flex items-center gap-1.5 pt-8 text-sm font-semibold text-brand-dark"
                          : "mt-4 inline-flex items-center gap-1 text-sm font-semibold text-ink-soft group-hover:text-brand"
                      }
                    >
                      {service.featured ? "Book a mow" : "Details"}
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

      {/* ---------------- The app ---------------- */}
      <section className="relative isolate overflow-hidden border-b border-line">
        <div className="glow-lime absolute -left-60 top-10 -z-10 h-[620px] w-[620px] opacity-60" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="order-2 lg:order-1">
            <PhonePreview />
          </div>
          <div className="order-1 lg:order-2">
            <SectionEyebrow>The app</SectionEyebrow>
            <h2 className="mt-3 font-poster text-5xl font-black text-ink sm:text-6xl">
              Your lawn guy, <span className="text-grass">in your pocket.</span>
            </h2>
            <p className="mt-4 max-w-lg text-ink-soft">
              No phone tag, no waiting on a callback. Everything about the job lives in one place,
              from the first request to the tip.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                { icon: CalendarCheck, title: "Book in a minute", body: "Pick the service, tell us about the yard, add a photo if it helps." },
                { icon: HandCoins, title: "Know the price first", body: "Flat and per-yard pricing shows before you book. Bigger jobs get a quote." },
                { icon: MapPinned, title: "Track your Guy", body: "See when they accept, when they're on the way, and when it's done." },
                { icon: MessageCircle, title: "Message in the app", body: "Gate code, dog in the yard, skip the flower bed. Just tell them." },
              ].map((f) => (
                <li key={f.title} className="flex gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-light text-brand">
                    <f.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display font-bold text-ink">{f.title}</p>
                    <p className="text-sm text-ink-soft">{f.body}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
              <LinkButton href={requestHref} size="lg">
                <Smartphone className="h-5 w-5" aria-hidden="true" />
                Open the app
              </LinkButton>
              <LinkButton href="/demo" size="lg" variant="outline">
                Take a tour
              </LinkButton>
              <p className="text-xs text-ink-soft">
                Works in any phone browser. Tap Share, then &ldquo;Add to Home Screen&rdquo; to keep it like an app.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- Reviews (samples) ---------------- */}
      <section className="border-b border-line bg-paper-raised">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <SectionEyebrow>Reviews</SectionEyebrow>
              <h2 className="mt-3 font-poster text-5xl font-black text-ink sm:text-6xl">
                What it&rsquo;s <span className="text-grass">like.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm text-ink-soft">
              Sample reviews showing the experience we&rsquo;re building. Real customer reviews will
              show here as jobs get rated.
            </p>
          </div>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.quote} className="flex flex-col rounded-3xl border border-line bg-paper p-7">
                <div className="flex gap-0.5 text-brand" aria-hidden="true">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-ink">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <figcaption className="mt-6 flex items-center justify-between border-t border-line pt-4 text-xs text-ink-soft">
                  <span>{t.detail}</span>
                  <span className="rounded-full bg-ink/5 px-2 py-0.5 font-semibold uppercase tracking-wider">
                    Sample
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- Service area + Become a Guy ---------------- */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl gap-5 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-line bg-paper-raised p-8 sm:p-10">
            <div className="mow-stripes absolute inset-0" aria-hidden="true" />
            <div className="relative">
              <MapPinned className="h-8 w-8 text-brand" aria-hidden="true" />
              <h3 className="mt-5 font-poster text-4xl font-black text-ink">Local Guys. Your street.</h3>
              <p className="mt-3 max-w-md text-ink-soft">
                Every Guy sets the neighborhoods they cover. Put in your address when you book and
                we&rsquo;ll match you with someone close by, not a crew from across town.
              </p>
              <LinkButton href={requestHref} variant="outline" className="mt-7">
                Check my address
              </LinkButton>
            </div>
          </div>
          <div className="relative overflow-hidden rounded-3xl border border-trust/40 bg-gradient-to-br from-[#123d20] to-[#0a1c10] p-8 sm:p-10">
            <TreePalm className="absolute -bottom-6 -right-6 h-48 w-48 text-trust/25" aria-hidden="true" />
            <div className="relative">
              <Wrench className="h-8 w-8 text-trust-dark" aria-hidden="true" />
              <h3 className="mt-5 font-poster text-4xl font-black text-ink">Got a mower? Be a Guy.</h3>
              <p className="mt-3 max-w-md text-ink-soft">
                Pick your services, your area, and your hours. Take the jobs that fit, get paid
                through the app, and build your rating.
              </p>
              <LinkButton href="/become-a-guy" variant="trust" className="mt-7">
                Become a Guy
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      {/* ---------------- FAQ ---------------- */}
      <section className="border-b border-line bg-paper-raised">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-20 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
          <div>
            <SectionEyebrow>Questions</SectionEyebrow>
            <h2 className="mt-3 font-poster text-5xl font-black text-ink sm:text-6xl">
              Good <span className="text-grass">questions.</span>
            </h2>
            <p className="mt-3 text-ink-soft">The stuff people ask before their first booking.</p>
            <Link
              href="/faq"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand hover:text-brand-dark"
            >
              See all FAQs
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="space-y-3">
            {FAQS.slice(0, 5).map((faq) => (
              <FaqItem key={faq.question} question={faq.question} answer={faq.answer} />
            ))}
          </div>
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
            <LinkButton href="/signup/guy" variant="outline" size="lg" className="h-14 px-8 text-base">
              Become a Guy
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
