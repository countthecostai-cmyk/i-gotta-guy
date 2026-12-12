import { WifiOff } from "lucide-react";

/** Shown when a screen can't load because the phone has no connection. */
export function OfflineView({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center px-6 py-16 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-light text-brand">
        <WifiOff className="h-8 w-8" aria-hidden="true" />
      </span>
      <h1 className="mt-5 font-poster text-3xl font-black text-ink">You&apos;re offline</h1>
      <p className="mt-2 max-w-xs text-sm text-ink-soft">
        Connect to Wi-Fi or cellular data, then try again. Your bookings are saved.
      </p>
      <button
        type="button"
        onClick={onRetry}
        className="tap-target mt-6 rounded-full bg-brand px-6 py-2.5 text-sm font-semibold text-on-brand"
      >
        Try again
      </button>
    </div>
  );
}
