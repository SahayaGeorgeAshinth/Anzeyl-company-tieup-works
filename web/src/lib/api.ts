// Small fetch wrapper for the /api backend (AWS Lambda behind CloudFront, same origin).
export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; errors?: Record<string, string> };
type Init = { method?: string; body?: unknown };

const TIMEOUT = 15_000;
/** Sent on window when a session has ended, so the menu can offer Log in again. */
export const SESSION_ENDED = "anzeyl:auth";

async function call<T>(path: string, init: Init): Promise<ApiResult<T>> {
  if (process.env.NEXT_PUBLIC_DEMO === "1") return (await import("./demo")).demoApi<T>(path, init);
  // A stalled mobile connection would otherwise leave the button on "Sending" for minutes.
  const stop = new AbortController();
  const timer = setTimeout(() => stop.abort(), TIMEOUT);
  try {
    const res = await fetch(`/api${path}`, {
      method: init.method ?? (init.body ? "POST" : "GET"),
      headers: init.body ? { "content-type": "application/json" } : undefined,
      body: init.body ? JSON.stringify(init.body) : undefined,
      credentials: "same-origin",
      cache: "no-store",
      signal: stop.signal,
    });
    const data = await res.json().catch((e) => { if (stop.signal.aborted) throw e; return null; });
    if (res.ok && data) return { ok: true, data: data as T };
    // A 200 that isn't JSON is some other page answering for the API, so nothing was saved.
    return { ok: false, status: res.ok ? 502 : res.status, error: data?.error ?? (data?.errors ? "" : res.status === 429 ? "Too many tries. Please wait a few minutes." : "Something went wrong."), errors: data?.errors };
  } catch {
    return { ok: false, status: 0, error: "We couldn't reach our server. Please call or WhatsApp us instead." };
  } finally {
    clearTimeout(timer);
  }
}

function sessionEnded() {
  try {
    if (localStorage.getItem("anz_li") !== "1") return;
    localStorage.removeItem("anz_li");
  } catch { return; }
  window.dispatchEvent(new Event(SESSION_ENDED));
}

export async function api<T = unknown>(path: string, init: Init = {}): Promise<ApiResult<T>> {
  let r = await call<T>(path, init);
  // Only enquiries are retried: they carry their own id, so a second try can't save the same one twice.
  if (path === "/leads" && !r.ok && (r.status === 0 || r.status >= 500)) {
    await new Promise((go) => setTimeout(go, 800));
    r = await call<T>(path, init);
  }
  // On the login form a 401 means a wrong password, not an ended session.
  if (!r.ok && r.status === 401 && path !== "/auth/login") sessionEnded();
  return r;
}

/** Only allow same-site relative paths in ?next= so login can't be used to bounce people elsewhere. */
export const safeNext = (v: string | null) => (v && /^\/(?!\/)[\w\-/#?=&.]*$/.test(v) ? v : "/dashboard/");
