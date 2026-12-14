"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Calendar, Zap, Loader2 } from "lucide-react";
import { Card, Label, Textarea, Input, ErrorState } from "@/components/ui/primitives";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { calculatePricing, type PlatformFeeRule } from "@/lib/domain/pricing";
import { formatCents } from "@/lib/domain/money";
import { createJobRequest, getPaymentOptions } from "@/lib/actions/jobs";
import { PayMethodPicker, type PayMethod } from "./pay-method-picker";
import { ActionError } from "@/lib/actions/errors";
import { startGuestBooking, saveMyPhone } from "@/lib/actions/guest";
import { createClient } from "@/lib/supabase/client";
import type { Database, RequestField } from "@/types/database";
import { CategoryIcon } from "./service-icon";
import { AddressPicker } from "./address-picker";
import { DynamicFieldInput, RequiredNumberOrPhotoField } from "./request-field-input";
import { PriceBreakdown } from "./price-breakdown";
import { RequestPhotoPicker, type PickedPhoto } from "./request-photo-picker";
import { inferQuantity, defaultDetailsValue, validateRequiredFields, needsPhotoQuoteFallback } from "@/lib/domain/request-fields";

type Address = Database["public"]["Tables"]["addresses"]["Row"];

export interface RequestableService {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  pricing_model: "flat" | "hourly" | "quantity" | "sqft" | "quote";
  base_price_cents: number;
  min_price_cents: number;
  unit_label: string | null;
  request_fields: RequestField[];
  category_icon: string;
}

export interface RequestableAddon {
  id: string;
  name: string;
  price_cents: number;
}

export interface RebookPrefill {
  addressId: string | null;
  details: Record<string, unknown>;
  addonIds: string[];
  description: string;
}

function toLocalDateTimeInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function RequestForm({
  service,
  addons,
  addresses: initialAddresses,
  feeRule,
  prefill,
  guest = false,
  customerPhone = null,
}: {
  service: RequestableService;
  addons: RequestableAddon[];
  addresses: Address[];
  feeRule: PlatformFeeRule;
  prefill: RebookPrefill | null;
  /** Not signed in: they can fill the form and see the price, then sign in to book. */
  guest?: boolean;
  /** The signed-in customer's phone on file, if any. Asked for at booking when missing. */
  customerPhone?: string | null;
}) {
  const router = useRouter();
  const [step, setStep] = useState<"form" | "review">("form");
  const [addresses, setAddresses] = useState(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(
    prefill?.addressId ?? initialAddresses.find((a) => a.is_default)?.id ?? initialAddresses[0]?.id ?? null,
  );
  const [details, setDetails] = useState<Record<string, unknown>>(() => {
    const base: Record<string, unknown> = {};
    for (const f of service.request_fields) base[f.key] = defaultDetailsValue(f);
    return { ...base, ...(prefill?.details ?? {}) };
  });
  const [selectedAddonIds, setSelectedAddonIds] = useState<string[]>(prefill?.addonIds ?? []);
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [description, setDescription] = useState(prefill?.description ?? "");
  const [isAsap, setIsAsap] = useState(true);
  const defaultScheduled = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return toLocalDateTimeInputValue(d);
  }, []);
  const [scheduledLocal, setScheduledLocal] = useState(defaultScheduled);
  const [promoCode, setPromoCode] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [needsSignIn, setNeedsSignIn] = useState(false);
  const [venmoOffered, setVenmoOffered] = useState(false);
  const [payMethod, setPayMethod] = useState<PayMethod>("card");
  useEffect(() => {
    getPaymentOptions().then((o) => setVenmoOffered(o.venmo)).catch(() => setVenmoOffered(false));
  }, []);
  // Guest booking: no account or code. The Guy calls or texts to confirm.
  const [guestInfo, setGuestInfo] = useState({
    fullName: "",
    phone: "",
    email: "",
    line1: "",
    line2: "",
    city: "Corpus Christi",
    state: "TX",
    postalCode: "",
  });
  const [guestAddressId, setGuestAddressId] = useState<string | null>(null);
  const [phoneInput, setPhoneInput] = useState("");
  const askPhone = !guest && !customerPhone;

  function updateGuest(key: keyof typeof guestInfo, value: string) {
    setGuestInfo((prev) => ({ ...prev, [key]: value }));
  }

  const quantity = useMemo(
    () => inferQuantity(service.pricing_model, service.request_fields, details),
    [service.pricing_model, service.request_fields, details],
  );

  // A requiredUnlessPhotos field (e.g. lawn size) left blank in favor of
  // attached photos means there's no real quantity to price from yet — the
  // job goes through the same Guy-quotes-a-price flow as quote-priced
  // services instead of an instant, placeholder-quantity charge.
  const needsPhotoQuote = useMemo(
    () => service.pricing_model !== "quote" && needsPhotoQuoteFallback(service.request_fields, details),
    [service.pricing_model, service.request_fields, details],
  );

  // When a service has a requiredUnlessPhotos number field (e.g. lawn
  // size), the photo picker for it is rendered right there in the Job
  // details section instead of down in a separate, easy-to-miss "Photos"
  // section — so that section is skipped entirely to avoid two photo
  // pickers on the page. Other services (no such field) keep the generic
  // standalone optional-photos section.
  const hasPhotoFallbackField = useMemo(
    () => service.request_fields.some((f) => f.requiredUnlessPhotos && f.type === "number"),
    [service.request_fields],
  );

  const selectedAddonObjects = useMemo(
    () => addons.filter((a) => selectedAddonIds.includes(a.id)),
    [addons, selectedAddonIds],
  );

  const pricing = useMemo(
    () =>
      calculatePricing({
        service: {
          pricing_model: needsPhotoQuote ? "quote" : service.pricing_model,
          base_price_cents: service.base_price_cents,
          min_price_cents: service.min_price_cents,
        },
        quantity,
        selectedAddons: selectedAddonObjects,
        feeRule,
      }),
    [service, quantity, selectedAddonObjects, feeRule, needsPhotoQuote],
  );

  const selectedAddress = addresses.find((a) => a.id === selectedAddressId) ?? null;

  function updateDetail(key: string, value: unknown) {
    setDetails((prev) => ({ ...prev, [key]: value }));
  }

  function toggleAddon(id: string) {
    setSelectedAddonIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function goToReview() {
    setFormError(null);
    if (guest) {
      const g = guestInfo;
      if (!g.fullName.trim()) return setFormError("Enter your name.");
      if (g.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length !== 10)
        return setFormError("Enter a 10 digit phone number so your Guy can reach you.");
      if (!/^\S+@\S+\.\S+$/.test(g.email.trim())) return setFormError("Enter a valid email for your receipt.");
      if (!g.line1.trim()) return setFormError("Enter your street address.");
      if (!g.city.trim() || !g.state.trim()) return setFormError("Enter your city and state.");
      if (!/^\d{5}(-\d{4})?$/.test(g.postalCode.trim())) return setFormError("Enter a 5 digit ZIP code.");
    } else {
      if (!selectedAddressId) {
        setFormError("Please choose or add a service address.");
        return;
      }
      if (askPhone && phoneInput.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "").length !== 10) {
        setFormError("Enter a 10 digit phone number so your Guy can reach you.");
        return;
      }
    }
    const fieldError = validateRequiredFields(service.request_fields, details, photos.length > 0);
    if (fieldError) {
      setFormError(fieldError);
      return;
    }
    if (!isAsap && !scheduledLocal) {
      setFormError("Please choose a date and time, or select ASAP.");
      return;
    }
    if (!isAsap) {
      const chosen = new Date(scheduledLocal);
      if (Number.isNaN(chosen.getTime()) || chosen.getTime() < Date.now()) {
        setFormError("Please choose a time in the future.");
        return;
      }
    }
    setStep("review");
  }

  /**
   * Uploads every picked photo to Storage and attaches it to the newly
   * created job. Runs after `createJobRequest` returns a real jobId (the
   * `job_photos_insert` RLS policy requires the job to already exist and
   * belong to the caller). Best-effort: one failed photo doesn't block the
   * others or stop the customer from reaching their job page — the request
   * itself already succeeded.
   */
  async function uploadPhotos(jobId: string) {
    if (photos.length === 0) return;
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    let failures = 0;
    for (const photo of photos) {
      try {
        const path = `${jobId}/request-${Date.now()}-${photo.file.name}`;
        const { error: uploadErr } = await supabase.storage.from("job-photos").upload(path, photo.file);
        if (uploadErr) throw new Error(uploadErr.message);
        const { data: pub } = supabase.storage.from("job-photos").getPublicUrl(path);
        const { error: insertErr } = await supabase
          .from("job_photos")
          .insert({ job_id: jobId, url: pub.publicUrl, stage: "request", uploaded_by: user?.id ?? null });
        if (insertErr) throw new Error(insertErr.message);
      } catch {
        failures += 1;
      }
    }
    if (failures > 0) {
      // The request itself already succeeded — don't block navigation to
      // the job page over a photo upload hiccup. Just log it; a missing
      // photo is recoverable (the customer can message the Guy), a
      // vanished job request is not.
      console.error(`[uploadPhotos] ${failures}/${photos.length} photo upload(s) failed for job ${jobId}`);
    }
  }

  async function handleSubmit() {
    if (submitting) return;
    if (!guest && !selectedAddressId) return;
    setSubmitting(true);
    setSubmitError(null);
    setNeedsSignIn(false);
    try {
      let addressId = selectedAddressId;
      if (guest) {
        addressId = guestAddressId;
        if (!addressId) {
          const started = await startGuestBooking(guestInfo);
          if (!started.ok) {
            setSubmitError(started.error);
            setNeedsSignIn(Boolean(started.needsSignIn));
            setSubmitting(false);
            return;
          }
          addressId = started.addressId;
          setGuestAddressId(started.addressId);
        }
      } else if (askPhone) {
        const saved = await saveMyPhone(phoneInput);
        if (!saved.ok) {
          setSubmitError(saved.error);
          setSubmitting(false);
          return;
        }
      }
      if (!addressId) throw new ActionError("Please choose or add a service address.");

      const result = await createJobRequest({
        payMethod: venmoOffered ? payMethod : "card",
        serviceId: service.id,
        addressId,
        details,
        addonIds: selectedAddonIds,
        quantity: quantity ?? null,
        description,
        isAsap,
        scheduledStart: isAsap ? null : new Date(scheduledLocal).toISOString(),
        promotionCode: promoCode.trim() || null,
      });

      await uploadPhotos(result.jobId);

      if (result.redirectUrl) {
        window.location.href = result.redirectUrl;
        return;
      }
      if (guest) {
        // Full load so the app shell picks up the new signed-in session.
        // eslint-disable-next-line @next/next/no-location-assign-relative-destination
        window.location.href = `/app/jobs/${result.jobId}`;
        return;
      }
      router.push(`/app/jobs/${result.jobId}`);
    } catch (err) {
      setSubmitError(err instanceof ActionError ? err.message : "Something went wrong. Please try again.");
      setSubmitting(false);
    }
  }

  if (step === "review") {
    return (
      <div className="space-y-5 pb-28">
        <button
          type="button"
          onClick={() => setStep("form")}
          className="flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to edit
        </button>

        <div>
          <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">Your Request</h1>
          <p className="mt-1 text-sm text-ink-soft">Review the details before you {pricing.isEstimate ? "send it" : "book"}.</p>
        </div>

        <Card className="divide-y divide-line p-0">
          <div className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-light text-brand-dark">
              <CategoryIcon icon={service.category_icon} className="h-5 w-5" />
            </div>
            <div>
              <p className="font-display text-[15px] font-semibold text-ink">{service.name}</p>
              <p className="text-sm text-ink-soft">{isAsap ? "ASAP" : new Date(scheduledLocal).toLocaleString()}</p>
            </div>
          </div>
          {guest && (
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Location</p>
              <p className="mt-1 text-sm text-ink">
                {guestInfo.line1.trim()}
                {guestInfo.line2.trim() ? `, ${guestInfo.line2.trim()}` : ""}, {guestInfo.city.trim()}, {guestInfo.state.trim()}{" "}
                {guestInfo.postalCode.trim()}
              </p>
            </div>
          )}
          {(guest || askPhone) && (
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Contact</p>
              <p className="mt-1 text-sm text-ink">
                Your Guy will call or text {guest ? guestInfo.phone.trim() : phoneInput.trim()} to confirm the time.
              </p>
            </div>
          )}
          {!guest && selectedAddress && (
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Location</p>
              <p className="mt-1 text-sm text-ink">
                {selectedAddress.line1}
                {selectedAddress.line2 ? `, ${selectedAddress.line2}` : ""}, {selectedAddress.city}, {selectedAddress.state}{" "}
                {selectedAddress.postal_code}
              </p>
            </div>
          )}
          {description.trim() && (
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Notes</p>
              <p className="mt-1 text-sm text-ink">{description}</p>
            </div>
          )}
          {selectedAddonObjects.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Add-ons</p>
              <ul className="mt-1 space-y-1">
                {selectedAddonObjects.map((a) => (
                  <li key={a.id} className="flex justify-between text-sm text-ink">
                    <span>{a.name}</span>
                    <span>{formatCents(a.price_cents)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {photos.length > 0 && (
            <div className="p-4">
              <p className="text-xs font-medium uppercase tracking-wide text-ink-soft">Photos ({photos.length})</p>
              <div className="mt-2 grid grid-cols-4 gap-2 sm:grid-cols-6">
                {photos.map((p) => (
                  <div key={p.id} className="aspect-square overflow-hidden rounded-lg border border-line bg-paper">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, not a build-time-known host */}
                    <img src={p.previewUrl} alt="Attached photo" className="h-full w-full object-cover" />
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <Card className="p-4">
          <PriceBreakdown
            lines={[
              { label: "Service amount", cents: pricing.serviceAmountCents },
              { label: "Add-ons", cents: pricing.addonAmountCents, muted: true },
              { label: "Discount", cents: pricing.discountCents, isSubtraction: true, muted: true },
              { label: "Tax", cents: pricing.taxCents, muted: true },
              { label: "Platform fee", cents: pricing.platformFeeCents },
            ]}
            totalCents={pricing.totalCents}
            totalLabel="Total due"
            isEstimate={pricing.isEstimate}
          />
        </Card>

        {venmoOffered && !pricing.isEstimate && <PayMethodPicker value={payMethod} onChange={setPayMethod} />}

        {submitError && <ErrorState message={submitError} />}
        {needsSignIn && (
          <Link
            href={`/login?next=${encodeURIComponent(`/app/request/${service.slug}`)}`}
            className="block text-center text-sm font-semibold text-brand-dark underline"
          >
            Sign in to book
          </Link>
        )}

        <div className="fixed inset-x-0 bottom-16 z-30 border-t border-line bg-paper/95 p-4 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0">
          <div className="mx-auto max-w-3xl">
            <Button size="lg" className="w-full" onClick={handleSubmit} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Submitting…
                </>
              ) : pricing.isEstimate ? (
                "Request Service"
              ) : (
                `Book now · ${formatCents(pricing.totalCents)} after the job`
              )}
            </Button>
            {!pricing.isEstimate && (
              <p className="mt-2 text-center text-xs text-ink-soft">
                {venmoOffered && payMethod === "venmo"
                  ? "You approve Venmo now, and you're charged only after the job is done."
                  : "Your card is saved now and charged only after the job is done."}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-28">
      <div>
        <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">{service.name}</h1>
        <p className="mt-1 text-sm text-ink-soft">{service.short_description}</p>
      </div>

      {guest ? (
        <section className="space-y-3">
          <div>
            <h2 className="font-display text-sm font-semibold text-ink">Your details</h2>
            <p className="text-xs text-ink-soft">
              No account needed. Your Guy will call or text you to confirm the time.{" "}
              <Link href={`/login?next=${encodeURIComponent(`/app/request/${service.slug}`)}`} className="font-medium underline">
                Have an account? Sign in
              </Link>
            </p>
          </div>
          <Card className="space-y-3 p-4">
            <div>
              <Label htmlFor="g-name">Name</Label>
              <Input id="g-name" autoComplete="name" value={guestInfo.fullName} onChange={(e) => updateGuest("fullName", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="g-phone">Phone</Label>
              <Input id="g-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(361) 555-1234" value={guestInfo.phone} onChange={(e) => updateGuest("phone", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="g-email">Email for your receipt</Label>
              <Input id="g-email" type="email" inputMode="email" autoComplete="email" value={guestInfo.email} onChange={(e) => updateGuest("email", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="g-line1">Street address</Label>
              <Input id="g-line1" autoComplete="address-line1" value={guestInfo.line1} onChange={(e) => updateGuest("line1", e.target.value)} />
            </div>
            <div>
              <Label htmlFor="g-line2">Apt or unit (optional)</Label>
              <Input id="g-line2" autoComplete="address-line2" value={guestInfo.line2} onChange={(e) => updateGuest("line2", e.target.value)} />
            </div>
            <div className="grid grid-cols-[1fr_4.5rem_6rem] gap-2">
              <div>
                <Label htmlFor="g-city">City</Label>
                <Input id="g-city" autoComplete="address-level2" value={guestInfo.city} onChange={(e) => updateGuest("city", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="g-state">State</Label>
                <Input id="g-state" autoComplete="address-level1" value={guestInfo.state} onChange={(e) => updateGuest("state", e.target.value)} />
              </div>
              <div>
                <Label htmlFor="g-zip">ZIP</Label>
                <Input id="g-zip" inputMode="numeric" autoComplete="postal-code" value={guestInfo.postalCode} onChange={(e) => updateGuest("postalCode", e.target.value)} />
              </div>
            </div>
          </Card>
        </section>
      ) : (
        <section>
          <h2 className="mb-2 font-display text-sm font-semibold text-ink">
            {addresses.length > 0 ? "Confirm your service address" : "Where do you need this done?"}
          </h2>
          <AddressPicker
            addresses={addresses}
            selectedId={selectedAddressId}
            onSelect={setSelectedAddressId}
            onAdded={(addr) => {
              setAddresses((prev) => [addr, ...prev]);
              setSelectedAddressId(addr.id);
            }}
          />
          {askPhone && (
            <div className="mt-3">
              <Label htmlFor="my-phone">Phone so your Guy can confirm</Label>
              <Input id="my-phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="(361) 555-1234" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} />
            </div>
          )}
        </section>
      )}

      {service.request_fields.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-sm font-semibold text-ink">Job details</h2>
          {service.request_fields.map((field) =>
            field.requiredUnlessPhotos && field.type === "number" ? (
              <RequiredNumberOrPhotoField
                key={field.key}
                field={field}
                value={details[field.key]}
                onChange={(v) => updateDetail(field.key, v)}
                photos={photos}
                onPhotosChange={setPhotos}
              />
            ) : (
              <DynamicFieldInput
                key={field.key}
                field={field}
                value={details[field.key]}
                onChange={(v) => updateDetail(field.key, v)}
              />
            ),
          )}
        </section>
      )}

      {addons.length > 0 && (
        <section>
          <h2 className="mb-2 font-display text-sm font-semibold text-ink">Add-ons</h2>
          <div className="space-y-2">
            {addons.map((addon) => {
              const checked = selectedAddonIds.includes(addon.id);
              return (
                <label
                  key={addon.id}
                  className={cn(
                    "tap-target flex cursor-pointer items-center justify-between gap-3 rounded-xl border px-4 py-3",
                    checked ? "border-brand bg-brand-light/40" : "border-line bg-paper-raised hover:bg-ink/5",
                  )}
                >
                  <span className="flex items-center gap-3">
                    <input type="checkbox" checked={checked} onChange={() => toggleAddon(addon.id)} className="h-4 w-4 accent-brand" />
                    <span className="text-sm font-medium text-ink">{addon.name}</span>
                  </span>
                  <span className="text-sm text-ink-soft">+{formatCents(addon.price_cents)}</span>
                </label>
              );
            })}
          </div>
        </section>
      )}

      <section>
        <h2 className="mb-2 font-display text-sm font-semibold text-ink">When?</h2>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setIsAsap(true)}
            className={cn(
              "tap-target flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium",
              isAsap ? "border-brand bg-brand-light/40 text-brand-dark" : "border-line text-ink hover:bg-ink/5",
            )}
          >
            <Zap className="h-4 w-4" /> ASAP
          </button>
          <button
            type="button"
            onClick={() => setIsAsap(false)}
            className={cn(
              "tap-target flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium",
              !isAsap ? "border-brand bg-brand-light/40 text-brand-dark" : "border-line text-ink hover:bg-ink/5",
            )}
          >
            <Calendar className="h-4 w-4" /> Schedule
          </button>
        </div>
        {!isAsap && (
          <Input
            type="datetime-local"
            className="mt-3"
            value={scheduledLocal}
            min={toLocalDateTimeInputValue(new Date())}
            onChange={(e) => setScheduledLocal(e.target.value)}
          />
        )}
      </section>

      {!hasPhotoFallbackField && (
        <section>
          <h2 className="mb-2 font-display text-sm font-semibold text-ink">Photos (optional)</h2>
          <RequestPhotoPicker photos={photos} onChange={setPhotos} />
        </section>
      )}

      {/* Services with their own "notes" question already ask this above. */}
      {!service.request_fields.some((f) => f.key === "notes") && (
        <section>
          <Label htmlFor="description">Anything else your Guy should know? (optional)</Label>
          <Textarea id="description" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
        </section>
      )}

      <section>
        <Label htmlFor="promo">Promo code (optional)</Label>
        <Input id="promo" value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} placeholder="SAVE10" />
      </section>

      {formError && <p className="text-sm font-medium text-danger">{formError}</p>}

      <div className="fixed inset-x-0 bottom-16 z-30 border-t border-line bg-paper/95 p-4 backdrop-blur md:static md:border-0 md:bg-transparent md:p-0">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4">
          <div>
            <p className="text-xs text-ink-soft">{pricing.isEstimate ? "Estimated total" : "Estimated total"}</p>
            <p className="font-display text-lg font-bold text-ink">{formatCents(pricing.totalCents)}</p>
          </div>
          <Button size="lg" onClick={goToReview} className="flex-1 max-w-xs">
            Review request
          </Button>
        </div>
      </div>
    </div>
  );
}
