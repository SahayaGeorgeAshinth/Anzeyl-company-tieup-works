"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/api";
import { checkField } from "@/lib/rules";
import { getSource, setName, track } from "@/lib/visitor";
import { PREFILL } from "./HeroAsk";
import { site, waLink } from "@/site";

type Variant = "business" | "student";
const AREAS: Record<Variant, string[]> = {
  business: ["AI software", "Custom software", "A website or app", "Digital growth", "Something else"],
  student: ["An internship", "A course", "Mock tests", "Something else"],
};

export function LeadForm({ variant = "business", title }: { variant?: Variant; title?: string; defaultArea?: string; topic?: string; switchable?: boolean }) {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  const [failMsg, setFailMsg] = useState("");

  useEffect(() => {
    try {
      const q = sessionStorage.getItem(PREFILL);
      const pb = form.current?.elements.namedItem("problem") as HTMLInputElement | null;
      if (q && pb) { pb.value = q; sessionStorage.removeItem(PREFILL); }
    } catch {}
  }, []);

  const validate = (el: HTMLInputElement | HTMLSelectElement) => {
    const e = checkField(el);
    setErrors((p) => { const n = { ...p }; if (e) n[el.name] = e; else delete n[el.name]; return n; });
    return !e;
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const fields = [...f.querySelectorAll<HTMLInputElement | HTMLSelectElement>("input[name]:not([type=checkbox]):not([type=radio]):not([name=website]),select")];
    const bad = fields.filter((el) => !validate(el));
    if (bad.length) { bad[0]!.focus(); return; }
    const d = new FormData(f);
    setStatus("sending");
    const r = await api("/leads", { body: {
      name: d.get("name"), phone: d.get("phone"), email: d.get("email") ?? "", company: d.get("company") ?? "",
      area: d.get("area"), problem: d.get("problem") ?? "", website: d.get("website"),
      page: location.pathname + location.hash, source: getSource(),
    } });
    if (r.ok) {
      setStatus("sent");
      track("generate_lead", { form: variant, area: String(d.get("area")) });
      if (d.get("remember") === "on") setName(String(d.get("name")));
      return;
    }
    if (r.errors) setErrors(r.errors);
    setFailMsg(r.error);
    setStatus("failed");
  }

  const field = (name: string) => ({
    name, "aria-invalid": errors[name] ? true : undefined, "aria-describedby": errors[name] ? `err-${name}` : undefined,
    onBlur: (e: { currentTarget: HTMLInputElement }) => validate(e.currentTarget),
  });
  const Err = ({ n }: { n: string }) => errors[n] ? <span className="err" id={`err-${n}`} role="alert" style={{ display: "block" }}>{errors[n]}</span> : null;

  if (status === "sent") {
    return (
      <div id="lead" className="sent" role="status" style={{ background: "#fff", borderRadius: 28, padding: 48, display: "grid", gap: 18 }}>
        <h3>Thanks, we have your enquiry.</h3>
        <p className="mut">The team replies the same working day. If it&apos;s urgent, call or WhatsApp us.</p>
        <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
          <a className="btn pri" href={`tel:${site.phone}`} data-ev="click_call">Call now</a>
          <a className="btn gh" href={waLink()} data-ev="click_whatsapp" rel="noopener">WhatsApp</a>
        </p>
      </div>
    );
  }

  return (
    <form id="lead" ref={form} noValidate onSubmit={submit} aria-describedby="formnote">
      <h3>{title ?? (variant === "business" ? "Start a project" : "Send an enquiry")}</h3>
      {/* Few options, so they're all visible and one tap to pick (a dropdown hid four of five). Asking what they
          need first is also the easiest question, which gets people started on the form. */}
      <fieldset className="pick">
        <legend>{variant === "business" ? "What do you need?" : "I'm interested in"}</legend>
        <div className="opts">{AREAS[variant].map((a, i) => <label key={a}><input type="radio" name="area" value={a} defaultChecked={i === 0} /><span>{a}</span></label>)}</div>
        <Err n="area" />
      </fieldset>
      <div className="two">
        <label>Name<input {...field("name")} autoComplete="name" maxLength={80} required /><Err n="name" /></label>
        <label>Phone<input {...field("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={16} placeholder="98765 43210" required /><Err n="phone" /></label>
      </div>
      {variant === "business"
        ? <label><span>Company <span className="opt-l">(optional)</span></span><input {...field("company")} autoComplete="organization" maxLength={120} /><Err n="company" /></label>
        : <label><span>Email <span className="opt-l">(optional)</span></span><input {...field("email")} type="email" autoComplete="email" maxLength={254} /><Err n="email" /></label>}
      <label><span>{variant === "business" ? "The problem, in a line" : "Anything we should know?"} <span className="opt-l">(optional)</span></span><input {...field("problem")} maxLength={300} placeholder={variant === "business" ? "e.g. We type every invoice in by hand" : "e.g. Final-year CSE student"} /><Err n="problem" /></label>
      <label className="remember"><input type="checkbox" name="remember" /> Remember my first name on this device so the site can greet me</label>
      <label className="hp" aria-hidden="true">Leave this empty<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <p id="formnote" className="mut" style={{ fontSize: 13 }}>We only use your details to reply to this enquiry. See our <a href="/privacy/">privacy policy</a>.</p>
      {status === "failed" && <p className="formerr" role="alert">{failMsg}</p>}
      <button className="btn or" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending" : variant === "business" ? "Get my free plan" : "Send my enquiry"}</button>
    </form>
  );
}
