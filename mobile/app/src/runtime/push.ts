import { Capacitor } from "@capacitor/core";
import { PushNotifications } from "@capacitor/push-notifications";
import { callAction } from "./actions";
import { navigate, refreshScreens } from "./nav";

/**
 * Job updates as iPhone notifications. The app asks only after the customer
 * books a job, when the reason is clear (App Review 4.5.4: notifications are
 * optional and never required to use the app). After a yes, the phone's token
 * is saved for the signed-in customer, and removed on sign out.
 */
const TOKEN_KEY = "igg.push.token";
let listening = false;

function native() {
  return Capacitor.isNativePlatform();
}

function listen() {
  if (listening || !native()) return;
  listening = true;
  void PushNotifications.addListener("registration", ({ value }) => {
    localStorage.setItem(TOKEN_KEY, value);
    void callAction("push", "registerDevice", [value, Capacitor.getPlatform()]).catch(() => {});
  });
  void PushNotifications.addListener("registrationError", () => {});
  // A notification while the app is open: just show the newest status.
  void PushNotifications.addListener("pushNotificationReceived", () => refreshScreens());
  // Tapping a notification opens that job.
  void PushNotifications.addListener("pushNotificationActionPerformed", ({ notification }) => {
    const jobId = (notification.data as { jobId?: unknown } | undefined)?.jobId;
    navigate(typeof jobId === "string" && /^[0-9a-f-]{36}$/i.test(jobId) ? `/app/jobs/${jobId}` : "/app/jobs");
    refreshScreens();
  });
}

/** On start and after sign-in: if notifications are already on, refresh the token. */
export async function resumePush() {
  if (!native()) return;
  listen();
  try {
    const { receive } = await PushNotifications.checkPermissions();
    if (receive === "granted") await PushNotifications.register();
  } catch {}
}

/** After a booking: ask once, in context. */
export async function askForPushAfterBooking() {
  if (!native()) return;
  listen();
  try {
    let { receive } = await PushNotifications.checkPermissions();
    if (receive === "prompt" || receive === "prompt-with-rationale") ({ receive } = await PushNotifications.requestPermissions());
    if (receive === "granted") await PushNotifications.register();
  } catch {}
}

/** Before signing out: this phone stops getting that customer's updates. */
export async function forgetPushToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return;
  localStorage.removeItem(TOKEN_KEY);
  try {
    await callAction("push", "unregisterDevice", [token]);
  } catch {}
}
