import { useSyncExternalStore } from "react";

/**
 * Lets code outside React (the next/navigation and action shims) move
 * around the app, and lets router.refresh() reload the current screen.
 */
type Navigate = (to: string, opts?: { replace?: boolean }) => void;
let navigateRef: Navigate = (to) => {
  window.location.hash = `#${to}`;
};

export function setNavigate(fn: Navigate) {
  navigateRef = fn;
}

/** Map a website path to where it lives in the app. */
export function appPath(href: string): string {
  if (href === "/" || href.startsWith("/?")) return "/app";
  if (href.startsWith("/signup") || href.startsWith("/login")) {
    const q = href.indexOf("?");
    return `/login${q >= 0 ? href.slice(q) : ""}`;
  }
  return href;
}

/** Is this one of the app's own screens (vs. a page of the website)? */
export function isAppPath(href: string): boolean {
  const p = appPath(href).split(/[?#]/)[0];
  return p === "/app" || p.startsWith("/app/") || p === "/login" || p === "/account-deleted";
}

export function navigate(to: string, opts?: { replace?: boolean }) {
  navigateRef(appPath(to), opts);
}

let version = 0;
const listeners = new Set<() => void>();
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/** Reload the data on the screen (router.refresh(), sign in or out, app resume). */
export function refreshScreens() {
  version += 1;
  listeners.forEach((l) => l());
}

export function useRefreshVersion() {
  return useSyncExternalStore(subscribe, () => version);
}
