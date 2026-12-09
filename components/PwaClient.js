"use client";

import { useEffect, useState } from "react";

// Registers the service worker, shows an offline banner, and offers "Install app".
export default function PwaClient() {
  const [installEvent, setInstallEvent] = useState(null);
  const [online, setOnline] = useState(true);
  const [dismissed, setDismissed] = useState(true);
  const [isIos, setIsIos] = useState(false);
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      navigator.serviceWorker.register("/sw.js").catch(() => {});
    }

    setOnline(navigator.onLine);
    const up = () => setOnline(true);
    const down = () => setOnline(false);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);

    const isStandalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
    setStandalone(isStandalone);
    setIsIos(/iphone|ipad|ipod/i.test(navigator.userAgent) && !isStandalone);
    try {
      setDismissed(localStorage.getItem("peezy_install_dismissed") === "1");
    } catch {
      setDismissed(false);
    }

    const onPrompt = (e) => {
      e.preventDefault();
      setInstallEvent(e);
    };
    const onInstalled = () => setInstallEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("online", up);
      window.removeEventListener("offline", down);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  function dismiss() {
    setDismissed(true);
    try {
      localStorage.setItem("peezy_install_dismissed", "1");
    } catch {}
  }

  async function install() {
    if (!installEvent) return;
    installEvent.prompt();
    await installEvent.userChoice.catch(() => {});
    setInstallEvent(null);
  }

  const showInstall = !standalone && !dismissed && (installEvent || isIos);

  return (
    <>
      {!online && <div className="offline-bar" role="status">You are offline. Some things may not work until you reconnect.</div>}
      {showInstall && (
        <div className="install-bar" role="dialog" aria-label="Install the Peezy Empire app">
          <div>
            <strong>Install Peezy Empire</strong>
            <div className="muted" style={{ fontSize: ".85rem" }}>
              {installEvent ? "Add it to your home screen for quick ordering and tracking." : "Tap the Share button, then “Add to Home Screen”."}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            {installEvent && <button className="btn small" onClick={install}>Install</button>}
            <button className="btn ghost small" onClick={dismiss}>Not now</button>
          </div>
        </div>
      )}
    </>
  );
}
