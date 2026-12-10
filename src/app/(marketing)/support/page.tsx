import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/legal-page";
import { SITE_NAME, SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Support",
  description: `Get help with ${SITE_NAME}.`,
  alternates: { canonical: "/support" },
};

export default function SupportPage() {
  return (
    <LegalPage title="Support">
      <p>
        We&rsquo;re here to help with jobs, payments, your account or anything else. Email{" "}
        <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a> and we&rsquo;ll get back to you within one business day.
        If you&rsquo;re signed in, you can also send a request from <strong>Profile &rarr; Help &amp; support</strong>.
      </p>

      <h2>Common questions</h2>
      <ul>
        <li><strong>A Guy didn&rsquo;t show up or the work wasn&rsquo;t right.</strong> Open the job and report the problem. Our team reviews it and can issue a refund.</li>
        <li><strong>Cancel a job.</strong> Open the job and tap Cancel. If you already paid, you&rsquo;ll be refunded.</li>
        <li><strong>Someone was rude or unsafe.</strong> Open the job, go to Messages, and tap Report or Block. We review every report within 24 hours.</li>
        <li><strong>Payments.</strong> Card payments are handled securely by Stripe. Refunds go back to the card you paid with.</li>
      </ul>

      <h2>Delete your account</h2>
      <p>
        In the app, open <strong>Profile</strong>, scroll to <strong>Delete account</strong>, and type DELETE to
        confirm. Your account and personal information are removed right away. If you can&rsquo;t sign in, email us
        from the address on your account and we&rsquo;ll delete it for you.
      </p>

      <p>
        Read our <Link href="/terms">Terms of Service</Link> and <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </LegalPage>
  );
}
