import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "@/components/customer/profile-form";
import { SignOutButton } from "@/components/customer/sign-out-button";
import { DeleteAccount } from "@/components/safety/delete-account";
import { InfoLinks } from "@/components/customer/guest-panel";

export const metadata = { title: "Your profile" };

export default async function ProfilePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">Profile</h1>
          <p className="mt-1 text-sm text-ink-soft">No account needed to book. Your Guy calls to confirm.</p>
        </div>
        <InfoLinks supportHref="/support" />
        <Link
          href="/login?next=/app/profile"
          className="block text-center text-sm font-medium text-ink-soft hover:text-brand"
        >
          Booked before? Sign in with your email
        </Link>
      </div>
    );
  }

  const { data: profile } = await supabase.from("profiles").select("full_name, phone").eq("id", user.id).maybeSingle();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">Your profile</h1>
        <p className="mt-1 text-sm text-ink-soft">{user.email}</p>
      </div>

      <ProfileForm fullName={profile?.full_name ?? ""} phone={profile?.phone ?? null} />

      <InfoLinks supportHref="/app/support" />

      <SignOutButton />

      <DeleteAccount />
    </div>
  );
}
