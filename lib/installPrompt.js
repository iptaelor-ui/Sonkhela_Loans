// Keeps the browser's "install this app" event so any button can use it later.
export function startInstallCapture() {
  if (typeof window === "undefined" || window.__installCapture) return;
  window.__installCapture = true;
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    window.__bip = e;
    window.dispatchEvent(new Event("install-ready"));
  });
  window.addEventListener("appinstalled", () => {
    window.__bip = null;
    window.dispatchEvent(new Event("install-done"));
  });
}

export function isInstalled() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || !!window.navigator.standalone;
}

export function platform() {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "ios";
  if (/android/i.test(ua)) return "android";
  return "desktop";
}
