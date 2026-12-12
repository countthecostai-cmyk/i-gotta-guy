import "./styles.css";
import { StrictMode, useEffect } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createHashRouter, Navigate, RouterProvider, useNavigate } from "react-router";

import HomePage from "@/app/app/page";
import HomeLoading from "@/app/app/loading";
import JobsPage from "@/app/app/jobs/page";
import JobsLoading from "@/app/app/jobs/loading";
import JobPage from "@/app/app/jobs/[id]/page";
import JobLoading from "@/app/app/jobs/[id]/loading";
import JobNotFound from "@/app/app/jobs/[id]/not-found";
import RequestPage from "@/app/app/request/[serviceSlug]/page";
import RequestLoading from "@/app/app/request/[serviceSlug]/loading";
import RequestNotFound from "@/app/app/request/[serviceSlug]/not-found";
import ProfilePage from "@/app/app/profile/page";
import ProfileLoading from "@/app/app/profile/loading";
import AddressesPage from "@/app/app/addresses/page";
import AddressesLoading from "@/app/app/addresses/loading";
import SupportPage from "@/app/app/support/page";
import SupportLoading from "@/app/app/support/loading";

import { loadPublicConfig } from "./runtime/config";
import { initSupabase } from "./shims/supabase";
import { refreshScreens, setNavigate } from "./runtime/nav";
import { startNetworkWatch } from "./runtime/online";
import { hideSplash, startNative } from "./runtime/native";
import { resumePush } from "./runtime/push";
import { ServerPage } from "./screens/ServerPage";
import { AppLayout } from "./screens/AppLayout";
import { LoginScreen } from "./screens/LoginScreen";
import { AccountDeletedScreen } from "./screens/AccountDeletedScreen";
import { OfflineView } from "./screens/OfflineView";

/** Lets the next/navigation shim and server-action redirects use the router. */
function NavigateBridge() {
  const navigate = useNavigate();
  useEffect(() => {
    setNavigate((to, opts) => navigate(to, { replace: opts?.replace }));
  }, [navigate]);
  return null;
}

function withBridge(el: React.ReactNode) {
  return (
    <>
      <NavigateBridge />
      {el}
    </>
  );
}

const router = createHashRouter([
  {
    path: "/app",
    element: withBridge(<AppLayout />),
    children: [
      { index: true, element: <ServerPage page={HomePage} loading={HomeLoading} /> },
      { path: "jobs", element: <ServerPage page={JobsPage} loading={JobsLoading} /> },
      { path: "jobs/:id", element: <ServerPage page={JobPage as never} loading={JobLoading} notFound={JobNotFound} /> },
      {
        path: "request/:serviceSlug",
        element: <ServerPage page={RequestPage as never} loading={RequestLoading} notFound={RequestNotFound} />,
      },
      { path: "profile", element: <ServerPage page={ProfilePage} loading={ProfileLoading} /> },
      { path: "addresses", element: <ServerPage page={AddressesPage} loading={AddressesLoading} /> },
      { path: "support", element: <ServerPage page={SupportPage} loading={SupportLoading} /> },
      { path: "*", element: <Navigate to="/app" replace /> },
    ],
  },
  { path: "/login", element: withBridge(<LoginScreen />) },
  { path: "/account-deleted", element: withBridge(<AccountDeletedScreen />) },
  { path: "*", element: <Navigate to="/app" replace /> },
]);

let root: Root | null = null;

async function boot() {
  const el = document.getElementById("root")!;
  root ??= createRoot(el);

  // The website sends people to /account-deleted after deleting an account.
  if (window.location.pathname.endsWith("/account-deleted")) {
    window.history.replaceState(null, "", "/#/account-deleted");
  }

  const config = await loadPublicConfig();
  if (!config) {
    // First open with no connection: nothing saved yet to start from.
    root.render(
      <div className="flex flex-1 flex-col justify-center">
        <OfflineView onRetry={() => void boot()} />
      </div>,
    );
    hideSplash();
    return;
  }

  const supabase = initSupabase(config.supabaseUrl, config.supabaseAnonKey);
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") refreshScreens();
    if (event === "SIGNED_IN") void resumePush();
  });
  void supabase.auth.getSession().then(({ data }) => {
    if (data.session) void resumePush();
  });

  root.render(
    <StrictMode>
      <RouterProvider router={router} />
    </StrictMode>,
  );
  requestAnimationFrame(() => hideSplash());
}

startNative();
startNetworkWatch(() => refreshScreens());
void boot();
