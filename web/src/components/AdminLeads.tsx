"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { api } from "@/lib/api";
import { site } from "@/site";

export type Status = "new" | "contacted" | "won" | "lost";
export interface Lead {
  id: string; createdAt: string; status: Status; name: string; phone: string; email: string; company: string; area: string; problem: string; page: string; source: string;
  topic?: string; flagged?: "spam" | "volume" | "repeat"; consentUpdates?: boolean; owner?: string; notes?: string; nextFollowUp?: string; contactedAt?: string;
  /** The optional questions after sending. */ details?: Record<string, string>;
}
export interface Stats { leads: { total: number; business: number; student: number; flagged: number; bySource: Record<string, number> }; events: { type: string; page: string; source: string; count: number }[] }
type Tab = "business" | "student" | "check";
type Filter = "all" | "late" | "due" | Status;
type Patch = Partial<Pick<Lead, "status" | "owner" | "notes" | "nextFollowUp">>;

const STATUSES: Status[] = ["new", "contacted", "won", "lost"];
const TABS: [Tab, string][] = [["business", "Business"], ["student", "Students"], ["check", "Check these"]];
const FLAGS = { spam: "A hidden field was filled in. It may be a bot, or a browser that filled the form by itself.", volume: "Many enquiries came from the same connection. This can be a classroom.", repeat: "This phone number sent several enquiries within an hour." };
const DETAILS: [string, string][] = [["year", "Year"], ["college", "College"], ["city", "City"], ["startMonth", "Can start"], ["budget", "Budget"], ["timeline", "Timeline"], ["callTime", "Best time to call"]];
const EVENTS: [string, string][] = [["call", "Call taps"], ["whatsapp", "WhatsApp taps"], ["form_start", "Forms started"], ["form_sent", "Forms sent"], ["tool_used", "Tools used"]];
const PAGE = 100, HOUR = 36e5, DAY = 864e5;

export const refOf = (l: Lead) => l.id.slice(0, 6).toUpperCase();
export const tabOf = (l: Lead): Tab => (l.flagged ? "check" : ["An internship", "A course", "Mock tests"].includes(l.area) ? "student" : "business");
/** The calendar day in India, whatever the clock on this computer is set to. */
export const istDay = (ms: number) => new Date(ms + 5.5 * HOUR).toISOString().slice(0, 10);
export function ageText(ms: number) {
  const m = Math.max(0, Math.floor(ms / 6e4)), h = Math.floor(m / 60), d = Math.floor(h / 24);
  return d ? `${d} ${d === 1 ? "day" : "days"}` : h ? `${h} ${h === 1 ? "hour" : "hours"}` : `${m} min`;
}
/** Past "the same working day": the day it arrived is over. A Sunday enquiry has until the end of Monday. */
export function isLate(l: Lead, now: number, target: string | null) {
  if (target !== "the same working day" || l.status !== "new" || l.flagged) return false;
  const at = Date.parse(l.createdAt), sunday = new Date(at + 5.5 * HOUR).getUTCDay() === 0;
  return istDay(now) > istDay(at + (sunday ? DAY : 0));
}
export const isDue = (l: Lead, now: number) => !!l.nextFollowUp && l.nextFollowUp <= istDay(now) && l.status !== "won" && l.status !== "lost";
/** An enquiry allows follow-up for seven days. After that they need to have agreed to messages, or replied. */
export const needsConsent = (l: Lead, now: number) => now - Date.parse(l.createdAt) > 7 * DAY && !l.consentUpdates && l.status !== "won";
/** Adds rows without repeating any. The copy in `fresh` wins, and the newest enquiry comes first. */
export function mergeLeads(old: Lead[], fresh: Lead[]): Lead[] {
  const m = new Map([...old, ...fresh].map((l) => [l.id, l]));
  return [...m.values()].sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0));
}
export function countEvents(events: Stats["events"], by: "page" | "source"): [string, Record<string, number>][] {
  const m = new Map<string, Record<string, number>>();
  for (const e of events) { const k = e[by] || (by === "source" ? "direct" : "/"), r = m.get(k) ?? {}; r[e.type] = (r[e.type] ?? 0) + e.count; m.set(k, r); }
  const sum = (r: Record<string, number>) => Object.values(r).reduce((a, b) => a + b, 0);
  return [...m].sort((a, b) => sum(b[1]) - sum(a[1]));
}
// Spreadsheet apps run cells that start with = + - @ (or their full width forms) as formulas. Prefix them so a lead can't plant one.
const cell = (v: string) => `"${(/^[=+\-@\t\r\uff1d\uff0b\uff0d\uff20]/.test(v) ? `'${v}` : v).replace(/"/g, '""')}"`;
export function toCsv(leads: Lead[]) {
  const head = ["Ref", "Received", "Status", "Check", "Name", "Phone", "Email", "Company", "Area", "Topic", "Problem", "Page", "Source", "Owner", "Next follow-up", "First contacted", "Notes", "Agreed to updates", ...DETAILS.map(([, l]) => l)];
  const rows = leads.map((l) => [refOf(l), l.createdAt, l.status, l.flagged, l.name, l.phone, l.email, l.company, l.area, l.topic, l.problem, l.page, l.source, l.owner, l.nextFollowUp, l.contactedAt, l.notes, l.consentUpdates ? "yes" : "no", ...DETAILS.map(([k]) => l.details?.[k])].map((v) => cell(v ?? "")).join(","));
  return [head.map(cell).join(","), ...rows].join("\r\n");
}
function savedReplies(l: Lead): [string, string][] {
  const hi = `Hi ${l.name.trim().split(/\s+/)[0]}, this is ${site.name}.`;
  const what = l.topic || (l.area === "Something else" ? "" : l.area), about = what ? ` (${what})` : "";
  return [
    ["First reply", `${hi} Thank you for your enquiry${about}. When is a good time for a short call?`],
    ["Tried to call", `${hi} We tried to call you about your enquiry${about}. When should we call back?`],
    ["Ask for details", tabOf(l) === "student"
      ? `${hi} Thank you for your enquiry${about}. Which year are you in, and when would you like to start?`
      : `${hi} Thank you for your enquiry${about}. What do you use for this today, and what would you like to change?`],
  ];
}
/** An address may legally hold ? and &, which a mail link would read as extra recipients and text. */
export const mailLink = (e: string) => `mailto:${encodeURIComponent(e).replace("%40", "@")}`;
/** Search text matches anywhere. A phone number matches however it is spaced, with or without 0 or +91 in front. */
export function found(l: Lead, q: string) {
  const t = q.trim().toLowerCase(), n = /^[\d\s()+-]{4,}$/.test(t) ? t.replace(/\D/g, "").replace(/^(?:0|91(?=\d{10}$))/, "") : "";
  return !t || (n.length > 3 && l.phone.includes(n)) || [refOf(l), l.name, l.phone, l.email, l.company, l.topic, l.area, l.problem, l.source, l.owner, l.notes].join(" ").toLowerCase().includes(t);
}
const when = (iso: string) => new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const errorText = (r: { error: string; errors?: Record<string, string> }) => Object.values(r.errors ?? {})[0] ?? r.error;

/** What a check for new enquiries brought, without the ones changed here since it began: the copy on the page is newer. */
export const notStale = (items: Lead[], saves: Map<string, number>, began: number) => items.filter((l) => !((saves.get(l.id) ?? -1) >= began));

/** What is still unsaved once `sent` has been saved: anything typed while the save was running. */
export const unsaved = (now: Patch, sent: Patch): Patch => Object.fromEntries(Object.entries(now).filter(([k, v]) => sent[k as keyof Patch] !== v));

function Row({ l, now, target, away, hold, save }: { l: Lead; now: number; target: string | null; /** Kept but not shown. */ away: boolean; hold: (id: string, on: boolean) => void; save: (id: string, p: Patch) => Promise<string | null> }) {
  const [draft, setDraft] = useState<Patch>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ bad: boolean; text: string } | null>(null);
  const inUse = busy || !!msg?.bad || Object.keys(draft).length > 0;
  useEffect(() => hold(l.id, inUse), [hold, l.id, inUse]);
  const send = async (p: Patch, done: string) => {
    hold(l.id, true); setBusy(true); setMsg(null);
    const err = await save(l.id, p);
    setBusy(false); setMsg(err ? { bad: true, text: err } : done ? { bad: false, text: done } : null);
    return !err;
  };
  const val = (k: "owner" | "notes" | "nextFollowUp") => draft[k] ?? l[k] ?? "";
  const set = (k: "owner" | "notes" | "nextFollowUp") => (e: { target: { value: string } }) => { const { value } = e.target; setDraft((d) => ({ ...d, [k]: value })); setMsg(null); };
  const extra = DETAILS.filter(([k]) => l.details?.[k]);
  // Landlines that can be told apart from mobiles get no WhatsApp button, as in the alert email.
  const digits = /^\+91[1-5]/.test(l.phone) ? "" : l.phone.replace(/\D/g, "");
  return (
    <li className="al-row" style={{ overflowWrap: "anywhere", display: away ? "none" : undefined }}>
      <div className="al-when">
        <b>{when(l.createdAt)}</b>
        <span className="mut">Ref {refOf(l)}</span>
        {l.status === "new" && <span className={`al-tag${isLate(l, now, target) ? " late" : ""}`}>{isLate(l, now, target) ? "Past reply target, " : "Waiting "}{ageText(now - Date.parse(l.createdAt))}</span>}
        {isDue(l, now) && <span className="al-tag late">Follow-up due</span>}
      </div>
      <div className="al-who">
        <h3>{l.name}{l.company && <span className="mut">, {l.company}</span>}</h3>
        <p><b>{l.area}</b>{l.topic && `: ${l.topic}`}</p>
        {l.problem && <p className="al-msg">{l.problem}</p>}
        {extra.length > 0 && <p className="mut">{extra.map(([k, n]) => `${n}: ${l.details![k]}`).join(". ")}</p>}
        <p className="mut">From {l.source || "direct"}, {l.page || "page not known"}</p>
        {l.flagged && <p className="al-warn">{FLAGS[l.flagged]}</p>}
        {needsConsent(l, now) && <p className="al-warn">Do not contact unless they agreed or replied.</p>}
      </div>
      <div className="al-act">
        {l.phone && <a className="al-btn pri" href={`tel:${l.phone}`}>Call {l.phone}</a>}
        {digits && <details className="al-wa"><summary className="al-btn">WhatsApp</summary>
          <ul>{savedReplies(l).map(([n, t]) => <li key={n}><a href={`https://wa.me/${digits}?text=${encodeURIComponent(t)}`} target="_blank" rel="noopener noreferrer"><b>{n}</b><span>{t}</span></a></li>)}</ul>
        </details>}
        {l.email && <a className="al-btn" href={mailLink(l.email)}>{l.email}</a>}
        <label>Status<select value={l.status} disabled={busy} onChange={(e) => void send({ status: e.target.value as Status }, "")}>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select></label>
      </div>
      <details className="al-more">
        <summary>{l.owner ? `With ${l.owner}` : "No owner yet"}{l.nextFollowUp && `, next follow-up ${l.nextFollowUp}`}{l.notes ? ", has notes" : ""}</summary>
        <form onSubmit={async (e) => { e.preventDefault(); const sent = draft; if (await send(sent, "Saved.")) setDraft((d) => unsaved(d, sent)); }}>
          <label>Owner<input value={val("owner")} onChange={set("owner")} maxLength={60} autoComplete="off" /></label>
          <label>Next follow-up<input type="date" value={val("nextFollowUp")} onChange={set("nextFollowUp")} /></label>
          <label className="al-notes">Notes<textarea rows={3} value={val("notes")} onChange={set("notes")} maxLength={1000} /></label>
          <button className="btn pri" type="submit" disabled={busy || !Object.keys(draft).length}>{busy ? "Saving" : "Save"}</button>
          {l.contactedAt && <p className="mut">First contacted {when(l.contactedAt)}</p>}
        </form>
      </details>
      <p className={msg?.bad ? "al-warn al-state" : "mut al-state"} role="status">{msg?.text}</p>
    </li>
  );
}

function Taps({ title, events, by }: { title: string; events: Stats["events"]; by: "page" | "source" }) {
  const [all, setAll] = useState(false);
  const rows = countEvents(events, by), cols = EVENTS.filter(([t]) => events.some((e) => e.type === t));
  return (
    <div className="al-taps">
      <h3>{title}</h3>
      <div className="gtable" tabIndex={0} role="region" aria-label={title}><table>
        <thead><tr><th scope="col">{by === "page" ? "Page" : "Source"}</th>{cols.map(([t, n]) => <th key={t} scope="col">{n}</th>)}</tr></thead>
        <tbody>{(all ? rows : rows.slice(0, 10)).map(([k, r]) => <tr key={k}><th scope="row">{k}</th>{cols.map(([t]) => <td key={t}>{(r[t] ?? 0).toLocaleString("en-IN")}</td>)}</tr>)}</tbody>
      </table></div>
      {rows.length > 10 && <button className="linkbtn" type="button" onClick={() => setAll((a) => !a)}>{all ? "Show the top 10" : `Show all ${rows.length}`}</button>}
    </div>
  );
}

export function AdminLeads({ replyTarget = null }: { replyTarget?: string | null }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [cursor, setCursor] = useState<string | undefined>();
  const [state, setState] = useState<"loading" | "ok" | "denied" | "error">("loading");
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("business");
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const [visible, setVisible] = useState(PAGE);
  const [now, setNow] = useState(() => Date.now());
  const [days, setDays] = useState<7 | 30>(7);
  const [stats, setStats] = useState<Stats | null>(null);
  const [statsErr, setStatsErr] = useState(false);
  // A ref, not state: a double click lands before React re-renders the disabled button.
  const working = useRef(false);
  const list = useRef<Lead[]>([]);
  // When each enquiry was last saved here. Infinity while a save is running.
  const saves = useRef(new Map<string, number>());
  // Rows with unsaved text, a save running or a save that failed, and the filter they were in. They stay on the page, or that would be lost.
  const [held, setHeld] = useState<ReadonlyMap<string, Filter>>(new Map());
  const view = useRef(filter);
  view.current = filter;
  const hold = useCallback((id: string, on: boolean) => { const f = view.current; setHeld((h) => { if (on ? h.get(id) === f : !h.has(id)) return h; const n = new Map(h); if (on) n.set(id, f); else n.delete(id); return n; }); }, []);
  const period = useRef<7 | 30>(7);
  const keep = useCallback((l: Lead[]) => { list.current = l; setLeads(l); }, []);

  const get = useCallback((limit: number, c?: string) => api<{ items: Lead[]; cursor?: string }>(`/admin/leads?limit=${limit}${c ? `&cursor=${encodeURIComponent(c)}` : ""}`), []);
  const run = useCallback(async (label: string, job: () => Promise<void>) => {
    if (working.current) return;
    working.current = true; setBusy(label); setErr("");
    try { await job(); } finally { working.current = false; setBusy(""); }
  }, []);

  const refresh = useCallback(() => run("refresh", async () => {
    const began = performance.now(), r = await get(PAGE);
    if (!r.ok) {
      if (r.status === 401) { location.replace("/login/?next=/admin/"); return; }
      if (list.current.length) setErr("We couldn't check for new enquiries. The ones below are still from your last load.");
      else setState(r.status === 403 ? "denied" : "error");
      return;
    }
    // If nothing overlaps, more than a page arrived since the last load. Start again from the top so no enquiry is skipped.
    const known = new Set(list.current.map((l) => l.id));
    if (r.data.items.some((l) => known.has(l.id))) keep(mergeLeads(list.current, notStale(r.data.items, saves.current, began)));
    else { keep(mergeLeads([], r.data.items)); setCursor(r.data.cursor); }
    setNow(Date.now()); setState("ok");
  }), [get, keep, run]);

  const loadStats = useCallback(async (d: 7 | 30) => {
    period.current = d;
    const r = await api<Stats>(`/admin/stats?days=${d}`);
    if (period.current !== d) return; // the other period was picked meanwhile
    if (r.ok) setStats(r.data);
    setStatsErr(!r.ok);
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  // Back can bring this page out of the browser's memory after a logout, with the enquiries still on it. Load it afresh instead.
  useEffect(() => {
    const on = (e: PageTransitionEvent) => { if (e.persisted) { document.documentElement.hidden = true; location.reload(); } };
    addEventListener("pageshow", on);
    return () => removeEventListener("pageshow", on);
  }, []);
  useEffect(() => { if (state === "ok") void loadStats(days); }, [state, days, loadStats]);
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 6e4); return () => clearInterval(t); }, []);
  useEffect(() => setVisible(PAGE), [tab, filter, q]);

  const older = () => run("older", async () => {
    const r = await get(PAGE, cursor);
    if (!r.ok) { setErr("We couldn't load older enquiries. Nothing below has changed. Please try again."); return; }
    keep(mergeLeads(r.data.items, list.current)); setCursor(r.data.cursor); setVisible((v) => v + PAGE);
  });

  const matches = useCallback((l: Lead) => {
    if (tabOf(l) !== tab) return false;
    // A changed status mustn't take the row away with an unsaved note or an error on it.
    if (held.get(l.id) === filter) return found(l, q);
    if (filter === "late" ? !isLate(l, now, replyTarget) : filter === "due" ? !isDue(l, now) : filter !== "all" && l.status !== filter) return false;
    return found(l, q);
  }, [tab, filter, q, now, replyTarget, held]);
  const shown = useMemo(() => leads.filter(matches), [leads, matches]);
  const page = new Set(shown.slice(0, visible)), rows = leads.filter((l) => page.has(l) || held.has(l.id));
  const counts = useMemo(() => { const c = { business: 0, student: 0, check: 0 }; for (const l of leads) c[tabOf(l)]++; return c; }, [leads]);

  const save = async (id: string, p: Patch): Promise<string | null> => {
    const before = list.current.find((l) => l.id === id);
    if (!before) return "This enquiry is no longer on the page. Check for new ones and try again.";
    const put = (v: Partial<Lead>) => keep(list.current.map((l) => (l.id === id ? { ...l, ...v } : l)));
    put(p); saves.current.set(id, Infinity);
    const r = await api<{ contactedAt?: string }>(`/admin/leads/${id}`, { method: "PATCH", body: p });
    if (r.ok) saves.current.set(id, performance.now()); else saves.current.delete(id);
    if (r.ok) { if (r.data.contactedAt) put({ contactedAt: r.data.contactedAt }); return null; }
    // Put back only what this change touched, on this enquiry. Other edits made meanwhile stay.
    put(Object.fromEntries((Object.keys(p) as (keyof Patch)[]).map((k) => [k, before[k]])));
    return r.status === 401 ? "You have been logged out. Log in again, then save." : `Not saved. ${errorText(r)}`;
  };

  const exportCsv = (all: boolean) => run("csv", async () => {
    let c: string | undefined, rows: Lead[] = [];
    const seen = new Set<string>();
    do {
      const r = await get(200, c);
      if (!r.ok) { setErr("The CSV was not made, because some enquiries didn't load. A part file would look complete. Please try again."); return; }
      rows = mergeLeads(rows, r.data.items); c = r.data.cursor;
      if (c && seen.has(c)) break;
      if (c) seen.add(c);
    } while (c);
    // Copies already on the page win: a status changed during the export is newer than the fetched row.
    keep(mergeLeads(rows, list.current)); setCursor(undefined);
    // BOM so Excel reads names in any script (Tamil, Hindi, Kannada) as UTF-8.
    const url = URL.createObjectURL(new Blob(["\ufeff" + toCsv(all ? rows : rows.filter(matches))], { type: "text/csv;charset=utf-8" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `anzeyl-leads-${all ? "all" : tab}-${istDay(Date.now())}.csv` });
    document.body.append(a); a.click(); a.remove();
    // Revoking straight away cancels the download in Safari and Firefox.
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  });

  if (state === "loading") return <p className="mut">Loading enquiries.</p>;
  if (state === "denied") return <div className="empty"><h2 className="al-eh">This page is for the Anzeyl team</h2><p>Your account doesn&apos;t have access to enquiries. If you are on the team and just signed up, <a href="/forgot-password/">reset your password</a> once. That proves the email address is yours.</p></div>;
  if (state === "error") return <div className="empty"><h2 className="al-eh">We couldn&apos;t load the enquiries</h2><p>Check your connection and try again.</p><button className="btn pri" type="button" disabled={!!busy} onClick={() => void refresh()}>Try again</button></div>;

  const num = (n?: number) => (n === undefined ? "..." : n.toLocaleString("en-IN"));
  const sources = Object.entries(stats?.leads.bySource ?? {}).sort((a, b) => b[1] - a[1]);
  return (
    <div className="al">
      <section aria-labelledby="al-t">
        <div className="al-bar">
          <h2 id="al-t">Last {days} days</h2>
          <div className="al-seg" role="group" aria-label="Period">{([7, 30] as const).map((d) => <button key={d} type="button" aria-pressed={days === d} onClick={() => { if (d !== days) { setStats(null); setDays(d); } }}>{d} days</button>)}</div>
        </div>
        {statsErr ? <p className="al-warn" role="alert">The totals didn&apos;t load. <button className="linkbtn" type="button" onClick={() => void loadStats(days)}>Try again</button></p> : (
          <div className="stats">
            <div className="stat"><span>All enquiries</span><b>{num(stats?.leads.total)}</b></div>
            <div className="stat"><span>Business</span><b>{num(stats?.leads.business)}</b></div>
            <div className="stat"><span>Students</span><b>{num(stats?.leads.student)}</b></div>
            <div className="stat"><span>Check these</span><b>{num(stats?.leads.flagged)}</b></div>
          </div>
        )}
      </section>

      <section aria-labelledby="al-l">
        <div className="al-bar">
          <h2 id="al-l">Enquiries</h2>
          <button className="btn gh" type="button" disabled={!!busy} onClick={() => { void refresh(); void loadStats(days); }}>{busy === "refresh" ? "Checking" : "Check for new"}</button>
        </div>
        <div className="al-seg" role="group" aria-label="Type of enquiry">{TABS.map(([t, n]) => <button key={t} type="button" aria-pressed={tab === t} onClick={() => setTab(t)}>{n} <small>{counts[t]}{cursor && "+"}</small></button>)}</div>
        <div className="al-find">
          <label>Search<input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Name, phone, ref or topic" /></label>
          <label>Show<select value={filter} onChange={(e) => setFilter(e.target.value as Filter)}>
            <option value="all">All</option>{replyTarget === "the same working day" && <option value="late">Past reply target</option>}<option value="due">Follow-up due</option>{STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
          <button className="btn gh" type="button" disabled={!!busy} onClick={() => void exportCsv(false)}>{busy === "csv" ? "Preparing" : "CSV of this view"}</button>
          <button className="btn gh" type="button" disabled={!!busy} onClick={() => void exportCsv(true)}>CSV of everything</button>
        </div>
        <p className="mut al-note" role="status">{shown.length.toLocaleString("en-IN")} {shown.length === 1 ? "match" : "matches"} in the {leads.length.toLocaleString("en-IN")} loaded.{cursor ? " Older enquiries are not loaded yet. The CSV files include them." : " That is every enquiry."}</p>
        {err && <p className="al-warn" role="alert">{err}</p>}
        {rows.length > 0 && <ul className="al-list" style={shown.length ? undefined : { display: "none" }}>{rows.map((l) => <Row key={l.id} l={l} now={now} target={replyTarget} away={!page.has(l)} hold={hold} save={save} />)}</ul>}
        {!shown.length && <div className="empty">No enquiries match.</div>}
        <div className="al-foot">
          {shown.length > visible ? <button className="btn gh" type="button" onClick={() => setVisible((v) => v + PAGE)}>Show more</button>
            : cursor && <button className="btn gh" type="button" disabled={!!busy} onClick={() => void older()}>{busy === "older" ? "Loading" : "Load older enquiries"}</button>}
        </div>
      </section>

      {stats && !statsErr && (
        <section aria-labelledby="al-e">
          <div className="al-bar"><h2 id="al-e">Where they come from, last {days} days</h2></div>
          <p className="mut al-note">Taps count each press of a call or WhatsApp button. They are not calls answered or messages received.</p>
          {sources.length > 0 && <div className="al-taps"><h3>Enquiries by source</h3><div className="gtable" tabIndex={0} role="region" aria-label="Enquiries by source"><table>
            <thead><tr><th scope="col">Source</th><th scope="col">Enquiries</th></tr></thead>
            <tbody>{sources.map(([s, n]) => <tr key={s}><th scope="row">{s || "direct"}</th><td>{num(n)}</td></tr>)}</tbody>
          </table></div></div>}
          {stats.events.length ? <><Taps key={`p${days}`} title="Taps and forms by page" events={stats.events} by="page" /><Taps key={`s${days}`} title="Taps and forms by source" events={stats.events} by="source" /></> : <p className="mut">No taps counted in this period.</p>}
        </section>
      )}
    </div>
  );
}
