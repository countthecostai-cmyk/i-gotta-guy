import { Link } from "react-router";
import { CheckCircle2 } from "lucide-react";

export function AccountDeletedScreen() {
  return (
    <div className="igg-screen-in mx-auto flex w-full max-w-sm flex-1 flex-col items-center justify-center px-6 py-16 text-center">
      <CheckCircle2 className="h-14 w-14 text-brand" aria-hidden="true" />
      <h1 className="mt-4 font-poster text-4xl font-black text-ink">Your account is deleted</h1>
      <p className="mt-2 text-sm text-ink-soft">
        Your account and personal details have been removed. You can still book as a guest any time.
      </p>
      <Link to="/app" replace className="tap-target mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand">
        Back to services
      </Link>
    </div>
  );
}
