import { useEffect } from "react";
import { subscribeToPush } from "../../utils/push";

const ASKED_KEY = "halaqa-push-asked";

function isStandalone() {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true
  );
}

/** No visible UI. Asks for notification permission once — after install,
 * not on first page load — and wires the subscription up server-side.
 *
 * Android/Chrome: the `appinstalled` event fires right when the native
 * install flow completes, which is exactly "it means something now".
 * iOS has no such event (Add to Home Screen is a Safari share-sheet action
 * the page can't observe), so the equivalent moment there is the first
 * time the app is actually launched standalone from the home screen —
 * detected via the display-mode media query on mount.
 */
export default function PushSubscriptionManager() {
  useEffect(() => {
    if (!("Notification" in window)) return;

    const maybeSubscribe = () => {
      if (localStorage.getItem(ASKED_KEY)) return;
      localStorage.setItem(ASKED_KEY, "1"); // ask at most once, granted or not
      if (Notification.permission === "denied") return;
      subscribeToPush().catch(() => {});
    };

    window.addEventListener("appinstalled", maybeSubscribe);
    if (isStandalone()) maybeSubscribe();

    return () => window.removeEventListener("appinstalled", maybeSubscribe);
  }, []);

  return null;
}
