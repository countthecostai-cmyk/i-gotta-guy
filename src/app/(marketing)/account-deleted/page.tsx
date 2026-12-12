import type { Metadata } from "next";
import { LegalPage } from "@/components/marketing/legal-page";
import { LinkButton } from "@/components/marketing/link-button";

export const metadata: Metadata = { title: "Account deleted", robots: { index: false } };

export default function AccountDeletedPage() {
  return (
    <LegalPage title="Your account is deleted">
      <p>Your I Gotta Guy account and personal information have been removed. Thanks for giving us a try.</p>
      <LinkButton href="/signup">Create a new account</LinkButton>
    </LegalPage>
  );
}
