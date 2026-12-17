import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Camera, Clock, HandCoins, ShieldCheck } from "lucide-react";
import { LinkButton } from "@/components/marketing/link-button";
import { FEATURED_SERVICES, HOW_IT_WORKS_STEPS } from "@/lib/marketing/content";
import { PHOTOS, SERVICE_PHOTOS } from "@/lib/marketing/photos";

export const metadata: Metadata = {
  title: { absolute: "I Gotta Guy Lawn Service — Need something done? We got a guy." },
  description:
    "Lawn mowing and tree trimming from a trusted local Guy in Corpus Christi. See your price up front, track the job from your phone, and pay when it's done.",
  alternates: { canonical: "/" },
};

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-brand">{children}</p>;
}

const TRUST = [
  { icon: HandCoins, title: "Price up front", text: "Mowing shows a price before you book." },
  { icon: BadgeCheck, title: "Rated local Guys", text: "Every job is rated and reviewed." },
  { icon: Clock, title: "Booked in minutes", text: "Pick a time, or as soon as possible." },
  { icon: ShieldCheck, title: "Pay when it's done", text: "Look it over first, then pay and tip." },
];

export default async function HomePage() {
  // Customers can browse and price a job without an account, so every
  // booking button goes straight into the app.
  const requestHref = "/app";

  return (
    <>
      {/* ---------------- Hero: full-width photo ---------------- */}
      <section className="photo-wash relative isolate flex min-h-[600px] items-end overflow-hidden sm:min-h-[640px]">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote photo CDN, sized by srcSet */}
        <img
          src={PHOTOS.hero}
          srcSet={`${PHOTOS.heroSmall} 1100w, ${PHOTOS.hero} 2200w`}
          sizes="100vw"
          alt="A lawn being mowed in a back yard"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
          fetchPriority="high"
        />
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 md:pb-20 lg:px-8">
          <Eyebrow>Lawn mowing &amp; tree trimming in Corpus Christi</Eyebrow>
          <h1 className="mt-3 max-w-3xl font-poster text-[2.9rem] text-white sm:text-6xl lg:text-7xl">
            Need something done? <span className="text-brand">We got a guy.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-[#d5dcd6]">
            Fresh-cut lawns and well-kept trees from a local, rated Guy. See your price before you book, track the
            job from your phone, and pay after it&rsquo;s done.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <LinkButton href={requestHref} size="lg" className="h-14 px-8 text-base">
              Book a mow
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </LinkButton>
            <LinkButton
              href="/services/tree-trimming"
              variant="outline"
              size="lg"
              className="h-14 border-white/70 px-8 text-base text-white hover:bg-white/10"
            >
              Get a tree quote
            </LinkButton>
          </div>
        </div>
      </section>

      {/* ---------------- Trust bar ---------------- */}
      <section className="border-b border-line bg-paper-raised">
        <dl className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {TRUST.map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <item.icon className="mt-0.5 h-6 w-6 shrink-0 text-brand" aria-hidden="true" />
              <div>
                <dt className="font-semibold text-ink">{item.title}</dt>
                <dd className="mt-0.5 text-sm text-ink-soft">{item.text}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      {/* ---------------- Services ---------------- */}
      <section className="border-b border-line">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Eyebrow>Services</Eyebrow>
            <h2 className="mt-2 font-poster text-4xl text-ink sm:text-5xl">Two things, done right.</h2>
            <p className="mt-3 text-ink-soft">
              Every visit is handled by a local Guy who knows South Texas grass and trees.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {FEATURED_SERVICES.map((service) => (
              <Link
                key={service.slug}
                href={`/services/${service.slug}`}
                className="group overflow-hidden rounded-md border border-line bg-paper-raised transition hover:border-brand/60"
              >
                <div className="relative aspect-[3/2] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element -- remote photo CDN */}
                  <img
                    src={SERVICE_PHOTOS[service.slug]}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-4 top-4 rounded bg-paper/85 px-2.5 py-1 text-xs font-semibold text-ink">
                    {service.tag}
                  </span>
                </div>
                <div className="p-6 sm:p-7">
                  <h3 className="font-poster text-3xl text-ink">{service.name}</h3>
                  <p className="mt-2 text-ink-soft">{service.blurb}</p>
                  <ul className="mt-5 space-y-2 text-sm text-ink">
                    {service.points.map((line) => (
                      <li key={line} className="flex items-center gap-2.5">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
                        {line}
                      </li>
                    ))}
                  </ul>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand">
                    {service.cta}
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- How it works ---------------- */}
      <section className="border-b border-line bg-paper-raised">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <Eyebrow>How it works</Eyebrow>
            <h2 className="mt-2 font-poster text-4xl text-ink sm:text-5xl">Booked in a couple of minutes.</h2>
          </div>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HOW_IT_WORKS_STEPS.map((step, i) => (
              <li key={step.title} className="rounded-md border border-line bg-paper p-6">
                <span className="grid h-9 w-9 place-items-center rounded bg-brand font-poster text-lg text-on-brand">
                  {i + 1}
                </span>
                <h3 className="mt-4 font-poster text-xl text-ink">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-soft">{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------------- Why neighbors book us ---------------- */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote photo CDN */}
          <img
            src={PHOTOS.crew}
            alt="A crew member working on a lawn"
            loading="lazy"
            className="aspect-[4/3] w-full rounded-md object-cover"
          />
          <div>
            <Eyebrow>Why neighbors book us</Eyebrow>
            <h2 className="mt-2 font-poster text-4xl text-ink sm:text-5xl">A yard that looks taken care of.</h2>
            <p className="mt-4 text-ink-soft">
              No chasing anyone down and no guessing on price. You see the cost first, your Guy confirms the time,
              and you only pay once the work is done.
            </p>
            <ul className="mt-6 space-y-3 text-ink">
              {[
                { icon: HandCoins, text: "Price before you book" },
                { icon: BadgeCheck, text: "Local Guys you can rate and review" },
                { icon: Camera, text: "Photos of the finished job in the app" },
              ].map((item) => (
                <li key={item.text} className="flex items-center gap-3">
                  <item.icon className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                  {item.text}
                </li>
              ))}
            </ul>
            <LinkButton href={requestHref} size="lg" className="mt-8 h-13 px-7">
              Book your first mow
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </LinkButton>
          </div>
        </div>
      </section>

      {/* ---------------- Final CTA: photo band ---------------- */}
      <section className="photo-wash relative isolate overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element -- remote photo CDN */}
        <img
          src={PHOTOS.rider}
          alt=""
          loading="lazy"
          className="absolute inset-0 -z-10 h-full w-full object-cover"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
          <h2 className="max-w-2xl font-poster text-5xl text-white sm:text-6xl">
            Grass getting tall? <span className="text-brand">We got a guy.</span>
          </h2>
          <p className="mt-4 max-w-md text-[#d5dcd6]">
            Book in a couple of minutes. You&rsquo;ll see the price before anything is booked.
          </p>
          <LinkButton href={requestHref} size="lg" className="mt-8 h-14 px-8 text-base">
            Book a mow
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </LinkButton>
        </div>
      </section>
    </>
  );
}
