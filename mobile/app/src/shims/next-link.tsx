import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from "react";
import { Link as RouterLink } from "react-router";
import { appPath, isAppPath } from "../runtime/nav";
import { openExternal } from "../runtime/external";

type Href = string | { pathname?: string; query?: Record<string, string>; hash?: string };
type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href: Href;
  replace?: boolean;
  scroll?: boolean;
  prefetch?: boolean | null;
  children?: ReactNode;
};

function toString(href: Href): string {
  if (typeof href === "string") return href;
  const q = href.query ? `?${new URLSearchParams(href.query).toString()}` : "";
  return `${href.pathname ?? ""}${q}${href.hash ?? ""}`;
}

/**
 * next/link for the app. The app's own screens open through the router;
 * website pages (privacy, terms...) open in an in-app browser sheet;
 * phone, text and email links go to iOS.
 */
const Link = forwardRef<HTMLAnchorElement, Props>(function Link(
  { href, replace, scroll, prefetch, children, onClick, ...rest },
  ref,
) {
  void scroll;
  void prefetch;
  const url = toString(href);
  if (url.startsWith("/") && isAppPath(url)) {
    return (
      <RouterLink ref={ref} to={appPath(url)} replace={replace} onClick={onClick} {...rest}>
        {children}
      </RouterLink>
    );
  }
  if (/^(tel|sms|mailto):/i.test(url)) {
    return (
      <a ref={ref} href={url} onClick={onClick} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <a
      ref={ref}
      href={url}
      data-igg-link=""
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        e.preventDefault();
        openExternal(url);
      }}
      {...rest}
    >
      {children}
    </a>
  );
});

export default Link;
