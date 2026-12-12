import { useSyncExternalStore } from "react";
import { Network } from "@capacitor/network";

/** Whether the phone has a connection, from iOS (Network plugin). */
let online = typeof navigator === "undefined" ? true : navigator.onLine;
const listeners = new Set<() => void>();

function set(next: boolean) {
  if (next === online) return;
  online = next;
  listeners.forEach((l) => l());
}

export function startNetworkWatch(onBackOnline: () => void) {
  Network.getStatus()
    .then((s) => set(s.connected))
    .catch(() => {});
  void Network.addListener("networkStatusChange", (s) => {
    const wasOffline = !online;
    set(s.connected);
    if (wasOffline && s.connected) onBackOnline();
  });
}

export function useOnline() {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => online,
  );
}
