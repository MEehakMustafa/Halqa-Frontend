import { useEffect, useState } from "react";
import Logo from "./Logo";

const DISMISSED_KEY = "halaqa-install-prompt-dismissed";

function isStandalone() {
  return (
    window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true
  );
}

function isIOS() {
  const ua = window.navigator.userAgent;
  // iPadOS 13+ reports as Mac in UA but is touch-capable, unlike a real Mac
  const isIpadOS = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return /iPad|iPhone|iPod/.test(ua) || isIpadOS;
}

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [visible, setVisible] = useState(false);
  const [platform, setPlatform] = useState(null); // "android" | "ios"

  useEffect(() => {
    if (isStandalone() || localStorage.getItem(DISMISSED_KEY)) return;

    if (isIOS()) {
      setPlatform("ios");
      setVisible(true);
      return;
    }

    const onBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setPlatform("android");
      setVisible(true);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
  }, []);

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setVisible(false);
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
    dismiss();
  };

  if (!visible) return null;

  return (
    <div
      className="fixed inset-x-3 bottom-3 z-40 flex items-start gap-3 rounded-sharp border border-hair bg-raise p-4 shadow-lg sm:inset-x-auto sm:right-4 sm:w-80"
      role="dialog"
      aria-label="Install Halaqa"
    >
      <Logo size={26} className="mt-0.5 shrink-0 text-ink" />
      <div className="min-w-0 flex-1">
        <p className="font-serif text-sm text-ink">Install Halaqa</p>
        {platform === "ios" ? (
          <p className="mt-1 text-xs leading-relaxed text-soft">
            Tap <span className="text-ink">Share</span>, then{" "}
            <span className="text-ink">Add to Home Screen</span>.
          </p>
        ) : (
          <p className="mt-1 text-xs leading-relaxed text-soft">
            Add it to your home screen for quick, full-screen access.
          </p>
        )}
        {platform === "android" && (
          <button
            onClick={handleInstall}
            className="mt-3 rounded-sharp bg-accent px-3 py-1.5 text-xs font-medium text-accent-ink transition-opacity hover:opacity-90"
          >
            Add to Home Screen
          </button>
        )}
      </div>
      <button
        onClick={dismiss}
        className="shrink-0 rounded p-1 text-mute transition-colors hover:text-ink"
        aria-label="Dismiss"
      >
        <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 4l8 8M12 4l-8 8" />
        </svg>
      </button>
    </div>
  );
}
