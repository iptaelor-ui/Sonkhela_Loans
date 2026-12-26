// Always-available "Install App" button for the sidebar and the phone More menu.
// Uses the browser's install prompt when it has one, otherwise shows how to install by hand.
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { isInstalled, platform } from "../lib/installPrompt";

const STEPS = {
  ios: ["Tap the Share button (square with an arrow) at the bottom of Safari.", "Scroll down and tap “Add to Home Screen”.", "Tap “Add”."],
  android: ["Tap the ⋮ menu at the top right of Chrome.", "Tap “Install app” or “Add to Home screen”.", "Tap “Install”."],
  desktop: ["In Chrome or Edge, click the install icon (a screen with a down arrow) at the right of the address bar.", "Or open the ⋮ menu and choose “Install Sonkhela…” / “Save and share › Install page as app”.", "Click “Install”."],
};

export default function InstallButton({ variant = "sidebar", onDone }) {
  const [ready, setReady] = useState(false);
  const [installed, setInstalled] = useState(true);
  const [help, setHelp] = useState(null);

  useEffect(() => {
    setInstalled(isInstalled());
    setReady(!!window.__bip);
    const onReady = () => setReady(true);
    const onDoneEv = () => { setInstalled(true); setReady(false); };
    window.addEventListener("install-ready", onReady);
    window.addEventListener("install-done", onDoneEv);
    return () => { window.removeEventListener("install-ready", onReady); window.removeEventListener("install-done", onDoneEv); };
  }, []);

  if (installed) return null;

  const install = async () => {
    const ev = window.__bip;
    if (ev) {
      ev.prompt();
      const { outcome } = await ev.userChoice.catch(() => ({}));
      window.__bip = null; setReady(false);
      if (outcome === "accepted") setInstalled(true);
      onDone && onDone();
    } else {
      setHelp(platform());
    }
  };

  const button = variant === "more"
    ? <button className="more-item" onClick={install}><span className="more-icon">📲</span>Install App</button>
    : <button className="logout-btn install-btn" onClick={install}>📲 Install App</button>;

  return (
    <>
      {button}
      {help && createPortal(
        <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setHelp(null)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-head">
              <div className="modal-title">📲 Install the app</div>
              <button className="close-btn" onClick={() => setHelp(null)}>✕</button>
            </div>
            <div className="modal-body">
              <ol style={{ paddingLeft: "1.2rem", lineHeight: 1.7, fontSize: "0.9rem" }}>
                {STEPS[help].map((s, i) => <li key={i}>{s}</li>)}
              </ol>
              <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "0.75rem" }}>
                The app then opens from your home screen or desktop, full screen, like any other app.
              </p>
            </div>
            <div className="modal-foot"><button className="btn btn-green" onClick={() => setHelp(null)}>Got it</button></div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
