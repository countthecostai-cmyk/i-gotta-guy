import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { Haptics, ImpactStyle } from "@capacitor/haptics";
import { Keyboard } from "@capacitor/keyboard";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import { refreshScreens } from "./nav";
import { openExternal } from "./external";
import { isAppPath } from "./nav";

/** iPhone touches: status bar, splash, haptics, keyboard, fresh data on return. */
export function startNative() {
  if (!Capacitor.isNativePlatform()) return;

  void StatusBar.setStyle({ style: Style.Dark }).catch(() => {});
  void Keyboard.setAccessoryBarVisible({ isVisible: true }).catch(() => {});

  // Coming back to the app shows fresh job status and messages.
  void App.addListener("appStateChange", ({ isActive }) => {
    if (isActive) refreshScreens();
  });

  document.addEventListener(
    "click",
    (e) => {
      const target = e.target as HTMLElement | null;
      // A light tap on the bottom tab bar, like a native tab bar.
      if (target?.closest("nav.fixed a")) void Haptics.impact({ style: ImpactStyle.Light }).catch(() => {});

      // Plain links to website pages (privacy, terms) open in a browser sheet.
      const a = target?.closest("a[href]") as HTMLAnchorElement | null;
      const href = a?.getAttribute("href") ?? "";
      if (a && !a.hasAttribute("data-igg-link") && !e.defaultPrevented && href.startsWith("/") && !href.startsWith("//") && !isAppPath(href)) {
        e.preventDefault();
        openExternal(href);
      }
    },
    true,
  );
}

export function hideSplash() {
  if (Capacitor.isNativePlatform()) void SplashScreen.hide({ fadeOutDuration: 200 }).catch(() => {});
}
