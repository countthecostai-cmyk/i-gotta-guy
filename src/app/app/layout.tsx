import { createClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/customer/app-shell";

export default async function CustomerAppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Guests may browse the customer home and service pages (see proxy.ts);
  // every other /app page checks for a user itself and sends guests to sign in.
  if (!user) {
    return (
      <AppShell fullName="" unreadCount={0} guest>
        {children}
      </AppShell>
    );
  }

  const [{ data: profile }, { count: unreadCount }] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .is("read_at", null),
  ]);

  return (
    <AppShell fullName={profile?.full_name ?? ""} unreadCount={unreadCount ?? 0}>
      {children}
    </AppShell>
  );
}
