"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { courses } from "@/lib/content";
import { percent } from "@/lib/rules";

type Me = { name: string; email: string; admin: boolean };
type Prog = { practice: Record<string, { answered: number; correct: number }>; attempts: { slug: string; course: string; at: string; score: number; total: number; seconds: number }[] };

export function Dashboard() {
  const [me, setMe] = useState<Me | null>(null);
  const [prog, setProg] = useState<Prog | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const [progState, setProgState] = useState<"loading" | "ok" | "error">("loading");
  const [out, setOut] = useState<"" | "busy" | "failed">("");
  const loadProg = useCallback(async () => {
    setProgState("loading");
    const p = await api<Prog>("/progress");
    if (p.ok) setProg(p.data);
    setProgState(p.ok ? "ok" : "error");
  }, []);
  const load = useCallback(async () => {
    setState("loading");
    const m = await api<Me>("/me");
    if (!m.ok) {
      if (m.status === 401) { try { localStorage.removeItem("anz_li"); } catch {} location.replace("/login/?next=/dashboard/"); return; }
      setState("error"); return;
    }
    setMe(m.data);
    setState("ok");
    await loadProg();
  }, [loadProg]);
  useEffect(() => { void load(); }, [load]);
  // Leaving the page after a failed logout would hide that the session is still open, which matters on a shared computer.
  const logout = async () => {
    setOut("busy");
    const r = await api("/auth/logout", { body: {} });
    if (!r.ok && r.status !== 401) { setOut("failed"); return; }
    try { localStorage.removeItem("anz_li"); } catch {}
    location.assign("/");
  };

  if (state === "loading") return <p className="mut" role="status">Loading your dashboard.</p>;
  if (state === "error" || !me) return <div className="empty" role="alert"><h2>We couldn&apos;t load your dashboard</h2><p style={{ margin: "16px 0 28px" }}>Nothing is lost. Check your connection and try again.</p><button className="btn pri" type="button" onClick={() => void load()}>Try again</button></div>;
  const answered = Object.values(prog?.practice ?? {}).reduce((s, p) => s + p.answered, 0);
  const best = (prog?.attempts ?? []).reduce((b, a) => Math.max(b, percent(a.score, a.total)), 0);
  const titleOf = (slug: string) => courses.find((c) => c.mock.slug === slug)?.mock.title ?? slug;
  return (
    <div style={{ display: "grid", gap: 96 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 24, flexWrap: "wrap" }}>
        <div><h2>Hi {me.name.split(" ")[0]}.</h2><p className="mut" style={{ marginTop: 16 }}>Here is where you stand.</p></div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {me.admin && <Link className="btn or" href="/admin/">Leads dashboard</Link>}
          <button className="btn gh" type="button" onClick={() => void logout()} disabled={out === "busy"}>{out === "busy" ? "Logging out" : "Log out"}</button>
        </div>
        {out === "failed" && <p className="formerr" role="alert" style={{ flex: "1 1 100%" }}>We couldn&apos;t log you out, so you are still logged in on this device. Check your connection and try again.</p>}
      </div>
      {progState === "loading" ? <p className="mut" role="status">Loading your progress.</p> : progState === "error" ? (
        <div className="empty" role="alert"><h3>We couldn&apos;t load your progress</h3><p style={{ margin: "16px 0 28px" }}>Your saved scores are safe. This page just can&apos;t reach them right now.</p><button className="btn pri" type="button" onClick={() => void loadProg()}>Try again</button></div>
      ) : <div className="stats">
        <div className="stat"><span>Questions practised</span><b>{answered}</b></div>
        <div className="stat"><span>Mock tests taken</span><b>{prog?.attempts.length ?? 0}</b></div>
        <div className="stat"><span>Best mock score</span><b>{prog?.attempts.length ? `${best}%` : "None yet"}</b></div>
      </div>}
      <div>
        <h3 style={{ marginBottom: 32 }}>Your courses</h3>
        <div className="grid3">
          {courses.map((c) => {
            const p = prog?.practice[c.slug];
            const pct = p ? percent(p.answered, c.practice.length) : 0;
            const first = c.lessons[0];
            return (
              <div key={c.slug} className="ccard" style={{ minHeight: 0 }}>
                <span className="t">{c.level}</span><h3>{c.title}</h3>
                {progState === "ok" && <p>{p ? `${p.correct} of ${p.answered} practice answers right` : "Not started yet"}</p>}
                {progState === "ok" && <div className="meterbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${c.title}: ${pct}% of practice done`}><i style={{ width: `${pct}%` }} /></div>}
                <div className="meta"><Link className="tag" href={first ? `/study-materials/${c.slug}/${first.slug}/` : `/courses/${c.slug}/`}>Study</Link><Link className="tag" href={`/practice/${c.slug}/`}>Practise</Link><Link className="tag" href={`/mock-tests/${c.mock.slug}/`}>Mock test</Link></div>
              </div>
            );
          })}
        </div>
      </div>
      {progState === "ok" && <div>
        <h3 style={{ marginBottom: 32 }}>Recent mock tests</h3>
        {prog?.attempts.length ? (
          <div className="scrollx"><table className="table"><thead><tr><th>Test</th><th>Score</th><th>Time</th><th>Date</th></tr></thead><tbody>
            {prog.attempts.map((a) => <tr key={a.at + a.slug}><td>{titleOf(a.slug)}</td><td>{a.score}/{a.total} ({percent(a.score, a.total)}%)</td><td>{a.seconds < 60 ? "Under 1 min" : `${Math.round(a.seconds / 60)} min`}</td><td>{new Date(a.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td></tr>)}
          </tbody></table></div>
        ) : <div className="empty"><p>No tests yet.</p><Link className="btn or" href="/mock-tests/" style={{ marginTop: 20 }}>Take your first mock test</Link></div>}
      </div>}
    </div>
  );
}
