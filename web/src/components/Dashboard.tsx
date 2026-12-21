"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { courses } from "@/lib/content";

type Me = { name: string; email: string; admin: boolean };
type Prog = { practice: Record<string, { answered: number; correct: number }>; attempts: { slug: string; course: string; at: string; score: number; total: number; seconds: number }[] };

export function Dashboard() {
  const [me, setMe] = useState<Me | null>(null);
  const [prog, setProg] = useState<Prog | null>(null);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  useEffect(() => {
    (async () => {
      const m = await api<Me>("/me");
      if (!m.ok) {
        if (m.status === 401) { try { localStorage.removeItem("anz_li"); } catch {} location.replace("/login/?next=/dashboard/"); return; }
        setState("error"); return;
      }
      setMe(m.data);
      const p = await api<Prog>("/progress");
      if (p.ok) setProg(p.data);
      setState("ok");
    })();
  }, []);
  const logout = async () => { await api("/auth/logout", { body: {} }); try { localStorage.removeItem("anz_li"); } catch {} location.assign("/"); };

  if (state === "loading") return <p className="mut">Loading your dashboard.</p>;
  if (state === "error" || !me) return <div className="empty"><h3 style={{ color: "var(--ink)" }}>We couldn&apos;t load your dashboard</h3><p style={{ marginTop: 16 }}>Please try again in a few minutes.</p></div>;
  const answered = Object.values(prog?.practice ?? {}).reduce((s, p) => s + p.answered, 0);
  const best = (prog?.attempts ?? []).reduce((b, a) => Math.max(b, Math.round((a.score / a.total) * 100)), 0);
  const titleOf = (slug: string) => courses.find((c) => c.mock.slug === slug)?.mock.title ?? slug;
  return (
    <div style={{ display: "grid", gap: 96 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 24, flexWrap: "wrap" }}>
        <div><h2>Hi {me.name.split(" ")[0]}.</h2><p className="mut" style={{ marginTop: 16 }}>Here is where you stand.</p></div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          {me.admin && <Link className="btn or" href="/admin/">Leads dashboard</Link>}
          <button className="btn gh" type="button" onClick={logout}>Log out</button>
        </div>
      </div>
      <div className="stats">
        <div className="stat"><span>Questions practised</span><b>{answered}</b></div>
        <div className="stat"><span>Mock tests taken</span><b>{prog?.attempts.length ?? 0}</b></div>
        <div className="stat"><span>Best mock score</span><b>{best}%</b></div>
      </div>
      <div>
        <h3 style={{ marginBottom: 32 }}>Your courses</h3>
        <div className="grid3">
          {courses.map((c) => {
            const p = prog?.practice[c.slug];
            const pct = p ? Math.min(100, Math.round((p.answered / c.practice.length) * 100)) : 0;
            return (
              <div key={c.slug} className="ccard" style={{ minHeight: 0 }}>
                <span className="t">{c.weeks} weeks</span><h3>{c.title}</h3>
                <p>{p ? `${p.correct} of ${p.answered} practice answers right` : "Not started yet"}</p>
                <div className="meterbar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct} aria-label={`${c.title}: ${pct}% of practice done`}><i style={{ width: `${pct}%` }} /></div>
                <div className="meta"><Link className="tag" href={`/study-materials/${c.slug}/${c.lessons[0]!.slug}/`}>Study</Link><Link className="tag" href={`/practice/${c.slug}/`}>Practise</Link><Link className="tag" href={`/mock-tests/${c.mock.slug}/`}>Mock test</Link></div>
              </div>
            );
          })}
        </div>
      </div>
      <div>
        <h3 style={{ marginBottom: 32 }}>Recent mock tests</h3>
        {prog?.attempts.length ? (
          <div className="scrollx"><table className="table"><thead><tr><th>Test</th><th>Score</th><th>Time</th><th>Date</th></tr></thead><tbody>
            {prog.attempts.map((a) => <tr key={a.at + a.slug}><td>{titleOf(a.slug)}</td><td>{a.score}/{a.total} ({Math.round((a.score / a.total) * 100)}%)</td><td>{Math.round(a.seconds / 60)} min</td><td>{new Date(a.at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td></tr>)}
          </tbody></table></div>
        ) : <div className="empty"><p>No tests yet.</p><Link className="btn or" href="/mock-tests/" style={{ marginTop: 20 }}>Take your first mock test</Link></div>}
      </div>
    </div>
  );
}
