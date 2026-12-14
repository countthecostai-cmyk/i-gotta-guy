import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { LEGAL_LAST_UPDATED, OPERATOR_NAME, SITE_NAME, SUPPORT_EMAIL } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_NAME} collects, uses and protects your information.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy Policy" updated={LEGAL_LAST_UPDATED}>
      <p>
        {SITE_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) is operated by {OPERATOR_NAME}. {SITE_NAME} connects people who
        need yard work, like lawn mowing and tree trimming, with local providers we call Guys. This policy explains what
        we collect when you use our website or iPhone app, why, and the choices you have.
      </p>

      <h2>What we collect</h2>
      <ul>
        <li><strong>Account details:</strong> your name, email address, phone number and password (stored encrypted by our sign-in provider).</li>
        <li><strong>Service addresses:</strong> the addresses where you want work done. A Guy sees the full address only after they accept your job.</li>
        <li><strong>Job details:</strong> what you request, notes, schedule, prices, status updates and the photos you or your Guy upload.</li>
        <li><strong>Messages and reviews:</strong> messages between you and the other person on a job, and ratings and reviews you leave.</li>
        <li><strong>Payments:</strong> amounts, tips and payout records. Card details are entered on and stored by our payment processor, Stripe. We never see or store your full card number.</li>
        <li><strong>Guy details:</strong> if you work as a Guy, your bio, experience, services, service area, availability and the payout account you connect through Stripe.</li>
        <li><strong>Support and safety:</strong> support requests, reports you send, and blocks you set.</li>
        <li><strong>Notification token:</strong> if you allow notifications in the iPhone app, a device token from Apple so we can send job updates to that phone. You can turn notifications off any time in your iPhone&rsquo;s Settings.</li>
        <li><strong>Basic technical data:</strong> sign-in session cookies and standard server logs (such as IP address and browser type) used to keep the service secure and working.</li>
      </ul>
      <p>
        We do not use advertising trackers, we do not track you across other companies&rsquo; apps or websites, and we
        do not sell or rent your personal information.
      </p>

      <h2>How we use it</h2>
      <ul>
        <li>To create your account, match jobs with Guys, schedule work and show job status.</li>
        <li>To process payments, tips, refunds and Guy payouts.</li>
        <li>To let customers and Guys message each other about a job.</li>
        <li>To send account and job notifications.</li>
        <li>To provide support, review reports, prevent fraud and keep people safe.</li>
        <li>To meet legal, tax and accounting requirements.</li>
      </ul>

      <h2>Who we share it with</h2>
      <ul>
        <li><strong>The other person on your job:</strong> customers and Guys see each other&rsquo;s name, job details and messages. A Guy sees the service address after accepting.</li>
        <li><strong>Service providers that run the service for us:</strong> Supabase (database, sign-in and file storage), Vercel (website hosting), Stripe (payments and payouts) and Apple (delivering iPhone notifications). They may use your information only to provide their services to us.</li>
        <li><strong>When the law requires it,</strong> or to protect the safety and rights of our users or the public.</li>
      </ul>

      <h2>How long we keep it</h2>
      <p>
        We keep your information while your account is open. When you delete your account we delete your profile,
        addresses, messages, reviews, notifications, support requests and the photos you uploaded. We keep job and
        payment records, without your name attached, only as long as tax and accounting law requires.
      </p>

      <h2>Your choices</h2>
      <ul>
        <li><strong>Update your details</strong> any time on your Profile screen.</li>
        <li>
          <strong>Delete your account</strong> in the app: open Profile, scroll to Delete account, and type DELETE to
          confirm. You can also email us and we&rsquo;ll do it for you.
        </li>
        <li><strong>Block or report</strong> anyone you&rsquo;ve worked with from the job&rsquo;s Messages section.</li>
        <li>
          Depending on where you live, you may have the right to access, correct, download or delete your information.
          Email us and we&rsquo;ll help.
        </li>
      </ul>

      <h2>Security</h2>
      <p>
        Data is encrypted in transit, access is limited by role, and every table holding personal information is
        protected by row level security so people can only see their own records and the jobs they are part of.
      </p>

      <h2>Children</h2>
      <p>{SITE_NAME} is meant for adults. You must be at least 18 to create an account. We do not knowingly collect information from children.</p>

      <h2>Changes</h2>
      <p>If we change this policy, we&rsquo;ll update the date at the top and let you know in the app when the change matters.</p>

      <h2>Contact</h2>
      <p>
        Questions or requests: <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
