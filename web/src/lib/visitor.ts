"use client";
// Visitor details kept on this device only, and only when the visitor chooses (DPDP friendly).
const KEY = "anzeyl_name";
const SRC = "anzeyl_src";
export const okName = (v: unknown): v is string => typeof v === "string" && v.length > 0 && v.length <= 40 && /^[\p{L}\p{M} .'-]+$/u.test(v);

export function getName(): string | null {
  try { const v = localStorage.getItem(KEY); return okName(v) ? v : null; } catch { return null; }
}
export function setName(full: string) {
  const first = full.trim().split(/\s+/)[0];
  if (!okName(first)) return;
  try { localStorage.setItem(KEY, first); } catch {}
  window.dispatchEvent(new Event("anzeyl:name"));
}
export function forgetName() {
  try { localStorage.removeItem(KEY); } catch {}
  window.dispatchEvent(new Event("anzeyl:name"));
}

/** Where this visit came from (UTM tags or referrer), so each lead shows its source. Session only. */
export function captureSource() {
  try {
    if (sessionStorage.getItem(SRC)) return;
    const u = new URL(location.href);
    const utm = ["utm_source", "utm_medium", "utm_campaign"].map((k) => u.searchParams.get(k)).filter(Boolean).join(" / ");
    const ref = document.referrer ? new URL(document.referrer).hostname : "";
    const own = ref === location.hostname;
    sessionStorage.setItem(SRC, (utm || (!own && ref) || "direct").slice(0, 120));
  } catch {}
}
export const getSource = () => { try { return sessionStorage.getItem(SRC) ?? ""; } catch { return ""; } };

/** GA4 event, only if analytics is loaded. */
export function track(name: string, params: Record<string, string> = {}) {
  const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  g?.("event", name, params);
}
