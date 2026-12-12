import { useMemo } from "react";
import { useLocation, useParams as useRouterParams, useSearchParams as useRouterSearchParams } from "react-router";
import { navigate, refreshScreens } from "../runtime/nav";

/** next/navigation for the app, backed by the app's router. */
export class RedirectSignal extends Error {
  constructor(public url: string) {
    super(`Redirect to ${url}`);
  }
}
export class NotFoundSignal extends Error {
  constructor() {
    super("Not found");
  }
}

export function redirect(url: string): never {
  throw new RedirectSignal(url);
}
export const permanentRedirect = redirect;
export function notFound(): never {
  throw new NotFoundSignal();
}

export function useRouter() {
  return useMemo(
    () => ({
      push: (href: string) => navigate(href),
      replace: (href: string) => navigate(href, { replace: true }),
      back: () => window.history.back(),
      forward: () => window.history.forward(),
      refresh: () => refreshScreens(),
      prefetch: () => {},
    }),
    [],
  );
}

export function usePathname(): string {
  return useLocation().pathname;
}

export function useSearchParams(): URLSearchParams {
  return useRouterSearchParams()[0];
}

export function useParams<T extends Record<string, string>>(): T {
  return useRouterParams() as T;
}

export function useSelectedLayoutSegment() {
  return null;
}
