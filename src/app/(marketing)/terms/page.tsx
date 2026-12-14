import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage } from "@/components/marketing/legal-page";
import { LEGAL_LAST_UPDATED, OPERATOR_NAME, SITE_NAME, SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The rules for using ${SITE_NAME}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms of Service" updated={LEGAL_LAST_UPDATED}>
      <p>
        These terms are an agreement between you and {OPERATOR_NAME}, which operates {SITE_NAME}. By creating an account
        or using the website or iPhone app, you agree to them. If you don&rsquo;t agree, please don&rsquo;t use{" "}
        {SITE_NAME}.
      </p>

      <h2>What {SITE_NAME} is</h2>
      <p>
        {SITE_NAME} is a marketplace that connects customers who need yard work with independent local providers
        (&ldquo;Guys&rdquo;). Guys are independent contractors, not our employees. They decide whether to accept a job
        and are responsible for doing the work safely and well.
      </p>

      <h2>Your account</h2>
      <ul>
        <li>You must be at least 18 and give accurate information.</li>
        <li>Keep your password private. You&rsquo;re responsible for activity on your account.</li>
        <li>You can delete your account at any time from your Profile screen.</li>
      </ul>

      <h2>Zero tolerance for objectionable content and abusive users</h2>
      <p>
        Messages, reviews, photos and profiles must be respectful and about the job. We do not tolerate harassment,
        threats, hate speech, sexual content, discrimination, spam, scams, or asking people to pay outside the app.
      </p>
      <ul>
        <li>You can report anyone you&rsquo;ve worked with and block them from the job&rsquo;s Messages section.</li>
        <li>Our team reviews every report within 24 hours, removes content that breaks these rules, and suspends or removes the accounts responsible.</li>
        <li>We may remove content or suspend accounts at our discretion to keep the community safe.</li>
      </ul>

      <h2>Prices, payments and tips</h2>
      <ul>
        <li>You&rsquo;ll see the price, including our service fee, before you confirm a job. Some jobs, like tree trimming, are priced by quote, which you approve first.</li>
        <li>When you book, your card is saved with Stripe. It&rsquo;s charged the price you confirmed only after you confirm the job is done. By paying you also agree to Stripe&rsquo;s terms.</li>
        <li>Tips are optional and go to your Guy.</li>
        <li>You can cancel a job before the work starts. Your card isn&rsquo;t charged for a cancelled job, and anything already paid is refunded. If there&rsquo;s a problem with completed work, report it from the job and our team will review it.</li>
        <li>Guys are paid out through Stripe after the job is completed, minus the platform fee shown to them.</li>
      </ul>

      <h2>Guys</h2>
      <ul>
        <li>Guys must apply and be approved before taking jobs, and must keep their profile, services and availability accurate.</li>
        <li>Guys are responsible for their own tools, insurance, licenses, taxes and following the law.</li>
        <li>Guys may not ask customers to pay outside the app.</li>
      </ul>

      <h2>Things you may not do</h2>
      <ul>
        <li>Break the law or anyone&rsquo;s rights.</li>
        <li>Pretend to be someone else, or create accounts to get around a suspension or block.</li>
        <li>Interfere with the service, scrape it, or try to access data that isn&rsquo;t yours.</li>
      </ul>

      <h2>Disclaimers and limits</h2>
      <p>
        {SITE_NAME} is provided &ldquo;as is.&rdquo; We work hard to connect you with good Guys, but we don&rsquo;t
        guarantee the quality of any job. To the fullest extent the law allows, our total liability for any claim
        related to {SITE_NAME} is limited to the fees you paid us for the job involved.
      </p>

      <h2>Ending your use</h2>
      <p>
        You can stop using {SITE_NAME} and delete your account at any time. We may suspend or close accounts that break
        these terms.
      </p>

      <h2>Changes</h2>
      <p>If we change these terms, we&rsquo;ll update the date at the top and let you know in the app when the change matters.</p>

      <h2>Apple</h2>
      <p>
        If you use the iPhone app, these terms are between you and {OPERATOR_NAME}, not Apple. Apple is not responsible
        for the app or its content and has no obligation to provide support for it. Apple and its subsidiaries are
        third-party beneficiaries of these terms and may enforce them against you.
      </p>

      <h2>Contact</h2>
      <p>
        Questions: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>. See also our{" "}
        <Link href="/privacy">Privacy Policy</Link>.
      </p>
    </LegalPage>
  );
}
