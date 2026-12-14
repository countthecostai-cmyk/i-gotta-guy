import { createClient } from "@/lib/supabase/server";
import { AddressList } from "@/components/customer/address-list";
import { GuestPanel } from "@/components/customer/guest-panel";

export const metadata = { title: "Your addresses" };

export default async function AddressesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">Your addresses</h1>
          <p className="mt-1 text-sm text-ink-soft">The places where you get yard work done.</p>
        </div>
        <GuestPanel
          title="No saved addresses yet"
          description="You type your address when you book, and we save it here so your next booking is faster."
          next="/app/addresses"
        />
      </div>
    );
  }

  const { data: addresses } = await supabase
    .from("addresses")
    .select("*")
    .eq("user_id", user.id)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-poster text-4xl font-black leading-[0.95] text-ink sm:text-5xl">Your addresses</h1>
        <p className="mt-1 text-sm text-ink-soft">Manage the locations where you get work done.</p>
      </div>
      <AddressList addresses={addresses ?? []} />
    </div>
  );
}
