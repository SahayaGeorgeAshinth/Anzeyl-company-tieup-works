"use client";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { usePathname } from "next/navigation";
import { setAddress } from "@/lib/address";
import { afterPress } from "@/lib/afterPress";
import { api } from "@/lib/api";
import { AREAS, PREFILL, UPDATES_TEXT, cleanTopic, leadContext, rescueText, topicHome, type Variant } from "@/lib/leadContext";
import { LEAD_FIELDS, PHONE_MAX, PROBLEM_MAX, checkLead, type LeadField, type LeadValues } from "@/lib/rules";
import { getSource, setName, track } from "@/lib/visitor";
import { site, waLink } from "@/site";
import { NoScript, focusFirst, useReady } from "./FormParts";
import { LeadSent, type Sent } from "./LeadSent";

// randomUUID is missing on http pages and older phones.
const newId = () => crypto.randomUUID?.() ?? "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (+c ^ (crypto.getRandomValues(new Uint8Array(1))[0]! & (15 >> (+c / 4)))).toString(16));

export interface LeadFormProps {
  variant?: Variant; title?: string;
  /** Preselects a choice. Leave it out on general pages, so the answer is really the visitor's. */ defaultArea?: string;
  /** Sent with the enquiry: a service, a course title, a role. */ topic?: string;
  /** Already written for the visitor, such as a brief. Goes in the message box. */ message?: string;
  /** Set by Contact when the page has the business or student switch. */ onVariant?: (v: Variant) => void;
}
export function LeadForm({ variant = "business", title, defaultArea = "", topic = "", message, onVariant }: LeadFormProps) {
  const form = useRef<HTMLFormElement>(null);
  const ready = useReady();
  const uid = useId();
  const path = usePathname() ?? "/";
  const [errors, setErrors] = useState<Partial<LeadValues>>({});
  const [hint, setHint] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "failed">("idle");
  const [failed, setFailed] = useState({ msg: "", wa: "" });
  const [sent, setSent] = useState<Sent | null>(null);
  const [pick, setPick] = useState<{ v: Variant; area: string } | null>(null);
  const [linked, setLinked] = useState<{ topic: string; v: Variant; area: string } | null>(null); // from ?topic=
  const attempt = useRef({ id: "", body: "" });
  const busy = useRef(false), started = useRef(false);

  const student = variant === "student";
  const ctx = leadContext(path);
  // What the page (or a link to it) is about, and the choice that goes with it.
  const home = linked ?? { topic: topic || ctx.topic, v: ctx.variant === variant || topic || defaultArea ? variant : ctx.variant, area: defaultArea };
  const preset = home.v === variant && AREAS[variant].includes(home.area) ? home.area : "";
  const area = pick?.v === variant ? pick.area : preset;
  // Someone on the chatbot page who picks "A website or app" isn't asking about chatbots.
  const about = home.v === variant && (!preset || area === preset) ? home.topic : "";

  useEffect(() => {
    const box = form.current?.elements.namedItem("problem") as HTMLTextAreaElement | null;
    try {
      const q = sessionStorage.getItem(PREFILL);
      if (q && box && !message) { box.value = q.slice(0, PROBLEM_MAX); sessionStorage.removeItem(PREFILL); }
    } catch {}
    // A choice tapped before this script ran is still ticked on the page, but React doesn't know about it yet.
    const early = form.current?.querySelector<HTMLInputElement>("[name=area]:checked")?.value;
    if (early && early !== preset) setPick({ v: variant, area: early });
    // /contact/?for=student&topic=...&q=... is read here because the page is static, then taken out of the address.
    const u = new URL(location.href), g = (k: string) => u.searchParams.get(k) ?? "";
    if (!["for", "topic", "q"].some((k) => u.searchParams.has(k))) return;
    if (g("q") && box && !box.value) box.value = g("q").slice(0, PROBLEM_MAX);
    const t = cleanTopic(g("topic")), at = topicHome(t);
    const v: Variant = g("for") === "student" ? "student" : g("for") === "business" ? "business" : at?.variant ?? variant;
    if (v !== variant) onVariant?.(v);
    if (t) setLinked({ topic: t, v: onVariant ? v : variant, area: at?.area ?? "" });
    ["for", "topic", "q"].forEach((k) => u.searchParams.delete(k));
    setAddress(u.pathname + u.search + u.hash);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);
  // The other side of the switch has its own rules, so old messages no longer apply.
  useEffect(() => { setErrors({}); setHint(""); }, [variant]);

  const values = (): LeadValues => {
    const d = new FormData(form.current!);
    return { ...Object.fromEntries(LEAD_FIELDS.map((k) => [k, String(d.get(k) ?? "").trim()])), area } as LeadValues;
  };
  // On leaving a field: check it, and clear or refresh messages already showing. Empty fields wait until they press send.
  const recheck = (name: LeadField) => {
    if (!form.current) return;
    const v = values(), r = checkLead(v, student);
    setErrors((p) => Object.fromEntries(LEAD_FIELDS.filter((k) => r.errors[k] && (p[k] || (k === name && v[k]))).map((k) => [k, r.errors[k]])));
    setHint(r.hint);
  };
  // A message that comes or goes moves the send button, so a field left by pressing it is checked once the click is through.
  const latest = useRef(recheck), press = useRef<ReturnType<typeof afterPress> | null>(null);
  latest.current = recheck;
  useEffect(() => { const p = press.current = afterPress(window); return () => p.stop(); }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy.current) return;
    const f = e.currentTarget, v = values(), check = checkLead(v, student);
    setErrors(check.errors); setHint(check.hint);
    if (focusFirst(f, check.errors)) { setStatus("idle"); return; }
    const d = new FormData(f);
    const body = {
      ...v, topic: about || (student && area === "Something else" ? "Student question" : ""), contact_ref: String(d.get("contact_ref") ?? ""),
      consentUpdates: d.get("consentUpdates") === "on", page: location.pathname, source: getSource(),
    };
    // The same enquiry keeps its id, so pressing send twice can't save it twice. Changed text is a new enquiry.
    const text = JSON.stringify(body);
    if (attempt.current.body !== text) attempt.current = { id: newId(), body: text };
    const id = attempt.current.id;
    busy.current = true;
    setStatus("sending");
    const r = await api<{ ref?: string }>("/leads", { body: { id, ...body } });
    busy.current = false;
    if (r.ok) {
      track("generate_lead", { form: variant, area });
      if (d.get("remember") === "on") setName(v.name);
      setSent({ id, ref: r.data.ref ?? id.slice(0, 6).toUpperCase(), student, about: about || area, area, path: location.pathname });
      return;
    }
    setErrors(r.errors ?? {});
    if (r.errors && focusFirst(f, r.errors)) { setStatus("idle"); return; }
    setFailed({ msg: r.error || "Something went wrong.", wa: waLink(rescueText({ name: v.name, about: about || area, problem: v.problem, code: ctx.code })) });
    setStatus("failed");
  }

  if (sent) return <LeadSent sent={sent} />;

  const field = (name: LeadField, hinted = false) => ({
    name, "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${uid}${name}` : hinted && hint ? `${uid}hint` : undefined,
    onBlur: () => press.current?.run(() => latest.current(name)),
  });
  const err = (n: LeadField) => errors[n] && <span className="err" id={`${uid}${n}`} role="alert" style={{ display: "block" }}>{errors[n]}</span>;
  const opt = (t: string) => <span className="opt-l">({t})</span>;

  return (
    <form id="lead" ref={form} method="post" noValidate onSubmit={submit} aria-describedby={`${uid}note`}
      onInput={() => { if (!started.current) { started.current = true; track("form_start", { form: variant }); } }}>
      <h3>{title ?? (student ? "Send an enquiry" : "Start a project")}</h3>
      {about && <p className="about">About: <b>{about}</b></p>}
      <NoScript what="This form" />
      {/* Few options, so they're all visible and one tap to pick (a dropdown hid four of five). Asking what they
          need first is also the easiest question, which gets people started on the form. */}
      <fieldset className="pick" aria-describedby={errors.area ? `${uid}area` : undefined}>
        <legend>{student ? "I'm interested in" : "What do you need?"}</legend>
        <div className="opts">{AREAS[variant].map((a) => <label key={a}><input type="radio" name="area" value={a} required checked={area === a} onChange={() => { setPick({ v: variant, area: a }); setErrors(({ area: _, ...rest }) => rest); }} /><span>{a}</span></label>)}</div>
        {err("area")}
      </fieldset>
      <div className="two">
        <label key="name">Name<input {...field("name")} autoComplete="name" maxLength={80} required />{err("name")}</label>
        <label key="phone"><span>Phone {!student && opt("or email")}</span><input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={PHONE_MAX} placeholder="98765 43210" required={student} />{err("phone")}</label>
        <label key="email"><span>Email {opt(student ? "optional" : "or phone")}</span><input {...field("email", true)} type="email" autoComplete="email" maxLength={254} />{err("email")}
          {hint && <span className="hintl" id={`${uid}hint`} role="status">{hint}</span>}</label>
        {!student && <label key="company"><span>Company {opt("optional")}</span><input {...field("company")} autoComplete="organization" maxLength={120} />{err("company")}</label>}
      </div>
      <label><span>{student ? "Anything we should know?" : "The problem, in a line or more"} {opt("optional")}</span>
        <textarea {...field("problem")} defaultValue={message} rows={3} maxLength={PROBLEM_MAX} placeholder={student ? "e.g. Final-year CSE student" : "e.g. We type every invoice in by hand"} />{err("problem")}</label>
      <label className="check"><input type="checkbox" name="consentUpdates" /> <span>{UPDATES_TEXT}</span></label>
      <label className="remember"><input type="checkbox" name="remember" /> Remember my first name on this device so the site can greet me</label>
      <label className="hp" aria-hidden="true">Leave this empty<input name="contact_ref" tabIndex={-1} autoComplete="off" /></label>
      <p id={`${uid}note`} className="mut fnote">Your details are used only to reply to this enquiry, unless you tick the box above for updates. See our <a href="/privacy/">privacy policy</a>.</p>
      {status === "failed" && (
        <div className="formerr rescue" role="alert">
          <p>{failed.msg} What you typed is still here.</p>
          <a className="btn wa" href={failed.wa} data-ev="click_whatsapp" rel="noopener">Send this on WhatsApp</a>
          <a className="btn gh" href={`tel:${site.phone}`} data-ev="click_call">Call us</a>
        </div>
      )}
      <button className="btn or" type="submit" disabled={!ready || status === "sending"}>{status === "sending" ? "Sending" : status === "failed" ? "Try again" : student ? "Send my enquiry" : "Get my free plan"}</button>
    </form>
  );
}
