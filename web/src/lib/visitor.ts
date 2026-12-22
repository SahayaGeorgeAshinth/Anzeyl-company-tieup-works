"use client";
// Visitor details kept on this device only, and only when the visitor chooses (DPDP friendly).
const KEY = "anzeyl_name";
const SRC = "anzeyl_src";
// Curly apostrophes come from phone keyboards; the two joiners are part of many Kannada and Malayalam names.
export const okName = (v: unknown): v is string => typeof v === "string" && v.length <= 40 && /^[\p{L}\p{M}\u200c\u200d .'\u2019-]+$/u.test(v) && /\p{L}/u.test(v);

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

// Event names used on the site -> the types our own server counts as daily totals (POST /api/events).
export const COUNTED: Record<string, string> = { click_call: "call", click_whatsapp: "whatsapp", form_start: "form_start", generate_lead: "form_sent", tool_used: "tool_used" };
function count(type: string) {
  const body = { type, page: location.pathname, source: getSource() };
  if (process.env.NEXT_PUBLIC_DEMO === "1") { void import("./demo").then((d) => d.demoApi("/events", { body })); return; }
  // keepalive: a call or WhatsApp tap leaves the page straight away. A lost count is fine, a slow link is not.
  try { void fetch("/api/events", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), keepalive: true, credentials: "omit" }).catch(() => {}); } catch {}
}
/** Counts the event on our own server (no personal data), and in Google Analytics if the visitor accepted it. */
export function track(name: string, params: Record<string, string> = {}) {
  if (COUNTED[name]) count(COUNTED[name]);
  const g = (window as unknown as { gtag?: (...a: unknown[]) => void }).gtag;
  g?.("event", name, params);
}

// ---- Google Analytics choice. public/ga.js waits for this event and reads the same key on later pages. ----
const GA = "anz_ga";
export function getAnalytics(): "yes" | "no" | null {
  try { const v = localStorage.getItem(GA); return v === "yes" || v === "no" ? v : null; } catch { return null; }
}
export function setAnalytics(accept: boolean) {
  // Saved here too, in case the visitor answers before ga.js has loaded.
  try { localStorage.setItem(GA, accept ? "yes" : "no"); } catch {}
  window.dispatchEvent(new CustomEvent("anzeyl:analytics", { detail: { accept } }));
}
