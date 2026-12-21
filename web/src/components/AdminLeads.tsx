"use client";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";

type Lead = { id: string; createdAt: string; status: "new" | "contacted" | "won" | "lost"; name: string; phone: string; email: string; company: string; area: string; problem: string; page: string; source: string };
const STATUSES = ["new", "contacted", "won", "lost"] as const;
// Spreadsheet apps run cells that start with = + - @ as formulas. Prefix them so a lead can't plant one.
const cell = (v: string) => `"${(/^[=+\-@\t\r]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;

export function AdminLeads() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [cursor, setCursor] = useState<string | undefined>();
  const [state, setState] = useState<"loading" | "ok" | "denied" | "error">("loading");
  const [filter, setFilter] = useState<"all" | Lead["status"]>("all");
  const [q, setQ] = useState("");

  const load = async (c?: string) => {
    const r = await api<{ items: Lead[]; cursor?: string }>(`/admin/leads?limit=100${c ? `&cursor=${encodeURIComponent(c)}` : ""}`);
    if (!r.ok) { if (r.status === 401) { location.replace("/login/?next=/admin/"); return; } setState(r.status === 403 ? "denied" : "error"); return; }
    setLeads((p) => (c ? [...p, ...r.data.items] : r.data.items)); setCursor(r.data.cursor); setState("ok");
  };
  useEffect(() => { void load(); }, []);

  const shown = useMemo(() => leads.filter((l) => (filter === "all" || l.status === filter) && (!q || `${l.name} ${l.phone} ${l.company} ${l.problem} ${l.source}`.toLowerCase().includes(q.toLowerCase()))), [leads, filter, q]);
  const counts = useMemo(() => Object.fromEntries(STATUSES.map((s) => [s, leads.filter((l) => l.status === s).length])), [leads]);
  const google = leads.filter((l) => /google/i.test(l.source)).length;

  const setStatus = async (id: string, status: Lead["status"]) => {
    const before = leads;
    setLeads((p) => p.map((l) => (l.id === id ? { ...l, status } : l)));
    const r = await api(`/admin/leads/${id}`, { method: "PATCH", body: { status } });
    if (!r.ok) { setLeads(before); alert(r.error); }
  };
  const exportCsv = () => {
    const head = ["Received", "Status", "Name", "Phone", "Email", "Company", "Area", "Problem", "Page", "Source"];
    const rows = shown.map((l) => [l.createdAt, l.status, l.name, l.phone, l.email, l.company, l.area, l.problem, l.page, l.source].map((v) => cell(v ?? "")).join(","));
    // BOM so Excel reads names in any script (Tamil, Hindi, Kannada) as UTF-8.
    const url = URL.createObjectURL(new Blob(["\ufeff" + [head.join(","), ...rows].join("\r\n")], { type: "text/csv;charset=utf-8" }));
    const d = new Date(), day = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const a = Object.assign(document.createElement("a"), { href: url, download: `anzeyl-leads-${day}.csv` });
    document.body.append(a); a.click(); a.remove();
    // Revoking straight away cancels the download in Safari and Firefox.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  if (state === "loading") return <p className="mut">Loading leads.</p>;
  if (state === "denied") return <div className="empty"><h3 style={{ color: "var(--ink)" }}>This page is for the Anzeyl team</h3><p style={{ marginTop: 16 }}>Your account doesn&apos;t have access to leads.</p></div>;
  if (state === "error") return <div className="empty"><h3 style={{ color: "var(--ink)" }}>We couldn&apos;t load leads</h3><p style={{ marginTop: 16 }}>Please try again in a few minutes.</p></div>;
  return (
    <div style={{ display: "grid", gap: 56 }}>
      <div className="stats">
        <div className="stat"><span>All leads</span><b>{leads.length}</b></div>
        <div className="stat"><span>New, not contacted</span><b>{counts.new}</b></div>
        <div className="stat"><span>Won</span><b>{counts.won}</b></div>
        <div className="stat"><span>From Google</span><b>{google}</b></div>
      </div>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", alignItems: "end" }}>
        <label style={{ flex: "1 1 240px" }}>Search<input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, phone, company or problem" /></label>
        <label>Status<select value={filter} onChange={(e) => setFilter(e.target.value as typeof filter)}><option value="all">All</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
        <button className="btn gh" type="button" onClick={exportCsv}>Download CSV</button>
      </div>
      {shown.length ? (
        <div className="scrollx"><table className="table">
          <thead><tr><th>Received</th><th>Who</th><th>Interested in</th><th>Source</th><th>Status</th></tr></thead>
          <tbody>{shown.map((l) => (
            <tr key={l.id}>
              <td style={{ whiteSpace: "nowrap" }}>{new Date(l.createdAt).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</td>
              <td><b>{l.name}</b>{l.company && <> · {l.company}</>}<br /><a href={`tel:${l.phone}`}>{l.phone}</a>{l.email && <> · <a href={`mailto:${l.email}`}>{l.email}</a></>}</td>
              <td>{l.area}{l.problem && <><br /><span className="mut">{l.problem}</span></>}</td>
              <td>{l.source || "direct"}<br /><span className="mut">{l.page}</span></td>
              <td><select aria-label={`Status for ${l.name}`} value={l.status} onChange={(e) => setStatus(l.id, e.target.value as Lead["status"])}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></td>
            </tr>
          ))}</tbody>
        </table></div>
      ) : <div className="empty">No leads match.</div>}
      {cursor && <button className="btn gh" type="button" onClick={() => load(cursor)} style={{ justifySelf: "start" }}>Load older leads</button>}
    </div>
  );
}
