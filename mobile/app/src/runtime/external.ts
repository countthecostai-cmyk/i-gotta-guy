import { Browser } from "@capacitor/browser";
import { Capacitor } from "@capacitor/core";
import { APP_URL } from "./config";

/** Opens a website page (privacy, terms, Stripe...) in an in-app browser sheet. */
export function openExternal(href: string) {
  const url = /^https?:/i.test(href) ? href : `${APP_URL}${href.startsWith("/") ? "" : "/"}${href}`;
  if (Capacitor.isNativePlatform()) {
    void Browser.open({ url, presentationStyle: "popover", toolbarColor: "#070c08" });
  } else {
    window.open(url, "_blank", "noopener");
  }
}
