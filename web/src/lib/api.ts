// Small fetch wrapper for the /api backend (AWS Lambda behind CloudFront, same origin).
export type ApiResult<T> = { ok: true; data: T } | { ok: false; status: number; error: string; errors?: Record<string, string> };

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<ApiResult<T>> {
  if (process.env.NEXT_PUBLIC_DEMO === "1") return (await import("./demo")).demoApi<T>(path, init);
  try {
    const res = await fetch(`/api${path}`, {
      method: init.method ?? (init.body ? "POST" : "GET"),
      headers: init.body ? { "content-type": "application/json" } : undefined,
      body: init.body ? JSON.stringify(init.body) : undefined,
      credentials: "same-origin",
      cache: "no-store",
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) return { ok: true, data: data as T };
    return { ok: false, status: res.status, error: data.error ?? (res.status === 429 ? "Too many tries. Please wait a few minutes." : "Something went wrong."), errors: data.errors };
  } catch {
    return { ok: false, status: 0, error: "We couldn't reach our server. Please call or WhatsApp us instead." };
  }
}

/** Only allow same-site relative paths in ?next= so login can't be used to bounce people elsewhere. */
export const safeNext = (v: string | null) => (v && /^\/(?!\/)[\w\-/#?=&.]*$/.test(v) ? v : "/dashboard/");
