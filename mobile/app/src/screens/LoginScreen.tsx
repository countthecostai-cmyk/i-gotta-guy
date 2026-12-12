import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/primitives";
import { BrandIcon } from "@/components/ui/brand-mark";
import { getSupabase } from "../shims/supabase";
import { refreshScreens } from "../runtime/nav";
import { openExternal } from "../runtime/external";

/**
 * Sign in for customers who made an account with a password. Nobody has to
 * sign in to book: guests book with their name, phone and address.
 */
export function LoginScreen() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    const supabase = getSupabase();
    const { data, error: signInError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (signInError || !data.user) {
      setPending(false);
      setError(
        signInError?.message === "Invalid login credentials"
          ? "That email and password don't match. Try again."
          : "We couldn't sign you in. Check your connection and try again.",
      );
      return;
    }
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
    if (profile && profile.role !== "customer") {
      await supabase.auth.signOut({ scope: "local" });
      setPending(false);
      setError("This app is for customers. Guys and admins sign in on the website.");
      return;
    }
    refreshScreens();
    navigate(next && next.startsWith("/app") ? next : "/app", { replace: true });
  }

  return (
    <div className="igg-screen-in mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-5 py-10">
      <div className="flex flex-col items-center text-center">
        <BrandIcon className="h-20 w-20" />
        <h1 className="mt-4 font-poster text-4xl font-black text-ink">Welcome back</h1>
        <p className="mt-1 text-sm text-ink-soft">Sign in to see your jobs and messages.</p>
      </div>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            autoCapitalize="none"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {error && <p className="text-sm text-danger">{error}</p>}
        <Button type="submit" className="w-full" disabled={pending}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign in
        </Button>
      </form>

      <button
        type="button"
        onClick={() => openExternal("/forgot-password")}
        className="mt-4 text-center text-sm font-medium text-brand"
      >
        Forgot your password?
      </button>

      <div className="mt-8 rounded-2xl border border-line bg-paper-raised p-4 text-center">
        <p className="text-sm text-ink-soft">No account needed to book.</p>
        <Link to="/app" className="mt-2 inline-block text-sm font-semibold text-brand">
          Browse services as a guest
        </Link>
      </div>
    </div>
  );
}
