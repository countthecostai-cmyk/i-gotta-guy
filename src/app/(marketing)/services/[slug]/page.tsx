import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { CategoryIcon } from "@/components/marketing/category-icon";
import { LinkButton } from "@/components/marketing/link-button";
import { Badge, EmptyState } from "@/components/ui/primitives";
import { isSupabaseConfigured } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { getServiceBySlug, formatPriceSummary, pricingModelExplanation } from "@/lib/marketing/catalog";
import { FEATURED_SERVICES } from "@/lib/marketing/content";
import { SERVICE_ICONS } from "@/lib/marketing/service-icons";

type Params = { slug: string };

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

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { service } = await getServiceBySlug(slug);
  if (!service) {
    const featured = FEATURED_SERVICES.find((s) => s.slug === slug);
    if (featured) {
      return {
        title: featured.name,
        description: featured.blurb,
        alternates: { canonical: `/services/${featured.slug}` },
      };
    }
    return { title: "Service not found" };
  }
  return {
    title: service.name,
    description: service.description || service.short_description,
    alternates: { canonical: `/services/${service.slug}` },
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;

  if (!isSupabaseConfigured) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <Link href="/services" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to services
        </Link>
        <div className="mt-8">
          <EmptyState
            title="This service page isn't available yet"
            description="Our catalog is still coming online. Browse all services or check back shortly."
            action={<LinkButton href="/services">Browse services</LinkButton>}
          />
        </div>
      </div>
    );
  }

  const [{ service }, isSignedIn] = await Promise.all([getServiceBySlug(slug), getIsSignedIn()]);

  if (!service) {
    // The live catalog can be unreachable (or not seeded yet). Keep the
    // featured services the home page links to from turning into 404s.
    const featured = FEATURED_SERVICES.find((s) => s.slug === slug);
    if (!featured) notFound();
    return <FeaturedServiceFallback service={featured} isSignedIn={isSignedIn} />;
  }

  // /app (the dashboard) doesn't read a ?service= param — it always has;
  // the actual booking flow lives at /app/request/[slug]. Sending users to
  // /app silently dropped the service they'd just picked.
  const requestHref = isSignedIn
    ? `/app/request/${service.slug}`
    : `/signup?next=${encodeURIComponent(`/app/request/${service.slug}`)}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to services
      </Link>

      <div className="mt-6">
        {service.service_categories && (
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-soft hover:text-ink"
          >
            <CategoryIcon icon={service.service_categories.icon} className="h-3.5 w-3.5" />
            {service.service_categories.name}
          </Link>
        )}
        <h1 className="mt-2 font-poster text-5xl font-black leading-[0.95] text-ink sm:text-6xl">
          {service.name}
        </h1>
        <p className="mt-3 text-lg text-ink-soft">{service.description || service.short_description}</p>
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-paper-raised p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Pricing</p>
        <p className="mt-1 font-display text-2xl font-bold text-ink">
          {formatPriceSummary(service)}
        </p>
        <p className="mt-2 text-sm text-ink-soft">{pricingModelExplanation(service.pricing_model)}</p>
      </div>

      {Array.isArray(service.request_fields) && service.request_fields.length > 0 && (
        <div className="mt-8">
          <h2 className="font-display text-lg font-semibold text-ink">What we&rsquo;ll ask you for</h2>
          <ul className="mt-3 space-y-2">
            {service.request_fields.map((field) => (
              <li key={field.key} className="flex items-start gap-2 text-sm text-ink-soft">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-trust" aria-hidden="true" />
                <span>
                  {field.label}
                  {field.required && <Badge variant="muted" className="ml-2">Required</Badge>}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-10 flex flex-col gap-3 border-t border-line pt-8 sm:flex-row">
        <LinkButton href={requestHref} size="lg">
          Request {service.name}
        </LinkButton>
        <LinkButton href="/how-it-works" variant="outline" size="lg">
          See how it works
        </LinkButton>
      </div>
    </div>
  );
}

function FeaturedServiceFallback({
  service,
  isSignedIn,
}: {
  service: (typeof FEATURED_SERVICES)[number];
  isSignedIn: boolean;
}) {
  const Icon = SERVICE_ICONS[service.icon];
  const requestHref = isSignedIn
    ? `/app/request/${service.slug}`
    : `/signup?next=${encodeURIComponent(`/app/request/${service.slug}`)}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <Link
        href="/services"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to services
      </Link>

      <div className="mt-6">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand text-on-brand">
          <Icon className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-poster text-5xl font-black leading-[0.95] text-ink sm:text-6xl">
          {service.name}
        </h1>
        <p className="mt-3 text-lg text-ink-soft">{service.blurb}</p>
      </div>

      {service.points.length > 0 && (
        <div className="mt-8">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">What&rsquo;s included</p>
          <ul className="mt-3 grid gap-2 sm:grid-cols-3">
            {service.points.map((point) => (
              <li
                key={point}
                className="flex items-start gap-2 rounded-2xl border border-line bg-paper-raised p-4 text-sm font-medium text-ink"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-6 rounded-2xl border border-line bg-paper-raised p-6">
        <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">How booking works</p>
        <ol className="mt-3 space-y-2.5">
          {(service.icon === "tree"
            ? [
                "Tell us about the trees and add a photo if it helps.",
                "A local Guy looks it over and sends you a quote.",
                "Accept the quote, and you track the job live.",
                "Pay once the job is done, and add a tip if you like.",
              ]
            : [
                "Tell us about your yard and add a photo if it helps.",
                "See your price in the app before you confirm.",
                "A local Guy accepts, and you track the job live.",
                "Pay once the job is done, and add a tip if you like.",
              ]
          ).map((step, i) => (
            <li key={step} className="flex items-start gap-3 text-sm text-ink-soft">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-light text-[11px] font-bold text-brand">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-10 flex flex-col gap-3 border-t border-line pt-8 sm:flex-row">
        <LinkButton href={requestHref} size="lg">
          {service.cta}
        </LinkButton>
        <LinkButton href="/demo" variant="outline" size="lg">
          Take the app tour
        </LinkButton>
      </div>
    </div>
  );
}
