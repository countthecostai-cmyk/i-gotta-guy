import { cloneElement, isValidElement, useEffect, useState, type ReactElement } from "react";
import { Outlet, useLocation } from "react-router";
import CustomerAppLayout from "@/app/app/layout";
import { AppShell } from "@/components/customer/app-shell";
import { useRefreshVersion } from "../runtime/nav";
import { useOnline } from "../runtime/online";

/**
 * The website's customer layout (header, bell, bottom tab bar), run on the
 * phone. Each screen slides in when you move between them.
 */
export function AppLayout() {
  const version = useRefreshVersion();
  const location = useLocation();
  const online = useOnline();
  const [shell, setShell] = useState<ReactElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    // The layout returns <AppShell ...>{children}</AppShell>; each screen is
    // slotted in as its children below.
    Promise.resolve(CustomerAppLayout({ children: null }))
      .then((node) => {
        if (!cancelled && isValidElement(node)) setShell(node);
      })
      .catch(() => {
        if (!cancelled) setShell(null);
      });
    return () => {
      cancelled = true;
    };
  }, [version]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const screen = (
    <>
      {!online && (
        <div className="mb-4 rounded-xl border border-warn/40 bg-warn/10 px-3 py-2 text-center text-xs font-medium text-warn">
          You&apos;re offline. Some things won&apos;t update until you reconnect.
        </div>
      )}
      <div key={location.pathname} className="igg-screen-in">
        <Outlet />
      </div>
    </>
  );

  if (!shell) return <AppShell fullName="" unreadCount={0} guest>{screen}</AppShell>;
  return cloneElement(shell, undefined, screen);
}

