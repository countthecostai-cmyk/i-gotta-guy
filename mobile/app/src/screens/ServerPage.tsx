import { useEffect, useState, type ComponentType, type ReactNode } from "react";
import { useLocation, useNavigate, useParams, useSearchParams } from "react-router";
import { ErrorState } from "@/components/ui/primitives";
import { NotFoundSignal, RedirectSignal } from "../shims/next-navigation";
import { appPath } from "../runtime/nav";
import { useRefreshVersion } from "../runtime/nav";
import { useOnline } from "../runtime/online";
import { OfflineView } from "./OfflineView";

type PageProps = { params: Promise<Record<string, string>>; searchParams: Promise<Record<string, string>> };
// The website's page components: async functions that load data and return JSX.
type PageFn = (props: PageProps) => Promise<ReactNode> | ReactNode;

type State =
  | { kind: "loading" }
  | { kind: "ready"; node: ReactNode }
  | { kind: "notFound" }
  | { kind: "error" };

/**
 * Shows one of the website's customer pages inside the app. The page's own
 * code runs on the phone (its Supabase reads go straight to the database as
 * the signed-in customer); while it loads, the page's own loading skeleton
 * shows. router.refresh() and sign in/out reload it in place, keeping the
 * old screen up until the new data is in, like Next does.
 */
export function ServerPage({
  page,
  loading: Loading,
  notFound: NotFound,
}: {
  page: PageFn;
  loading?: ComponentType;
  notFound?: ComponentType;
}) {
  const params = useParams();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  const version = useRefreshVersion();
  const online = useOnline();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<State>({ kind: "loading" });
  const routeKey = location.pathname + location.search;
  const [shownKey, setShownKey] = useState(routeKey);

  useEffect(() => {
    let cancelled = false;
    // A new screen starts from its skeleton; a refresh keeps the old one up.
    if (shownKey !== routeKey) {
      setShownKey(routeKey);
      setState({ kind: "loading" });
    }
    const props: PageProps = {
      params: Promise.resolve(params as Record<string, string>),
      searchParams: Promise.resolve(Object.fromEntries(searchParams.entries())),
    };
    Promise.resolve()
      .then(() => page(props))
      .then((node) => {
        if (!cancelled) setState({ kind: "ready", node });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (err instanceof RedirectSignal) {
          navigate(appPath(err.url), { replace: true });
        } else if (err instanceof NotFoundSignal) {
          setState({ kind: "notFound" });
        } else {
          console.error(err);
          setState({ kind: "error" });
        }
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routeKey, version, attempt]);

  if (state.kind === "loading") return Loading ? <Loading /> : null;
  if (state.kind === "notFound") return NotFound ? <NotFound /> : <ErrorState message="We couldn't find that." />;
  if (state.kind === "error") {
    if (!online) return <OfflineView onRetry={() => setAttempt((a) => a + 1)} />;
    return (
      <div className="py-10">
        <ErrorState message="Something went wrong loading this screen. Please try again." onRetry={() => setAttempt((a) => a + 1)} />
      </div>
    );
  }
  return <>{state.node}</>;
}
