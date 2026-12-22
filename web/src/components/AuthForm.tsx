"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { api, safeNext } from "@/lib/api";
import { PHONE_MAX, checkField } from "@/lib/rules";
import { NoScript, focusFirst, useReady } from "./FormParts";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);
  const ready = useReady();
  // Kept on the link to the other form, so a student who came from a test still ends up back there.
  const [back, setBack] = useState("");
  const next = () => safeNext(new URLSearchParams(location.search).get("next"));
  useEffect(() => { if (new URLSearchParams(location.search).has("next")) setBack(`?next=${encodeURIComponent(next())}`); }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = e.currentTarget;
    const errs: Record<string, string> = {};
    f.querySelectorAll<HTMLInputElement>("input[name]:not([type=checkbox])").forEach((el) => {
      const m = mode === "login" && el.name === "password" ? (el.value ? null : "Please enter your password.") : checkField(el);
      if (m) errs[el.name] = m;
    });
    const consent = (f.elements.namedItem("consent") as HTMLInputElement | null)?.checked;
    if (mode === "signup" && !consent) errs.consent = "Please agree to the terms and privacy policy.";
    setErrors(errs); setMsg("");
    if (focusFirst(f, errs)) return;
    const d = new FormData(f);
    setBusy(true);
    const r = await api(`/auth/${mode}`, { body: mode === "login"
      ? { email: d.get("email"), password: d.get("password") }
      : { name: d.get("name"), email: d.get("email"), phone: d.get("phone"), password: d.get("password"), consent: true } });
    setBusy(false);
    if (r.ok) { try { localStorage.setItem("anz_li", "1"); } catch {} location.assign(next()); return; }
    if (r.errors) setErrors(r.errors);
    if (!r.errors || !focusFirst(f, r.errors)) setMsg(r.error || "Something went wrong. Please try again.");
  }
  const a = (n: string) => ({ name: n, "aria-invalid": errors[n] ? true : undefined, "aria-describedby": errors[n] ? `err-${n}` : undefined });
  const Err = ({ n }: { n: string }) => errors[n] ? <span className="err" id={`err-${n}`} style={{ display: "block" }}>{errors[n]}</span> : null;

  return (
    <form className="formcard" method="post" noValidate onSubmit={submit}>
      <h1>{mode === "login" ? "Welcome back." : "Create your free account."}</h1>
      <p className="mut">{mode === "login" ? "Log in to your courses, practice and mock test scores." : "Save your practice and mock test scores, and track your progress."}</p>
      {mode === "signup" && <label>Full name<input {...a("name")} autoComplete="name" maxLength={80} required /><Err n="name" /></label>}
      <label>Email<input {...a("email")} type="email" autoComplete="email" maxLength={254} required /><Err n="email" /></label>
      {mode === "signup" && <label>Mobile (optional)<input {...a("phone")} type="tel" inputMode="tel" autoComplete="tel" maxLength={PHONE_MAX} /><Err n="phone" /></label>}
      <label>Password
        <span className="pw"><input {...a("password")} aria-label="Password" type={show ? "text" : "password"} autoComplete={mode === "login" ? "current-password" : "new-password"} maxLength={128} required minLength={mode === "signup" ? 10 : undefined} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show}>{show ? "Hide" : "Show"}</button></span>
        {mode === "signup" && !errors.password && <span className="mut" style={{ fontWeight: 500 }}>At least 10 characters. A short sentence works well.</span>}
        <Err n="password" />
      </label>
      {mode === "signup" && <label className="check"><input type="checkbox" name="consent" aria-invalid={errors.consent ? true : undefined} aria-describedby={errors.consent ? "err-consent" : undefined} /> <span>I agree to the <Link href="/terms/">terms</Link> and <Link href="/privacy/">privacy policy</Link>.</span></label>}
      {errors.consent && <span className="err" id="err-consent" style={{ display: "block" }}>{errors.consent}</span>}
      {msg && <p className="formerr" role="alert">{msg}</p>}
      <NoScript what={mode === "login" ? "Logging in" : "Making an account"} />
      <button className="btn pri" type="submit" disabled={!ready || busy}>{busy ? "Please wait" : mode === "login" ? "Log in" : "Create account"}</button>
      <p className="mut" style={{ fontSize: 14 }}>
        {mode === "login" ? <>New here? <Link href={`/signup/${back}`}>Create a free account</Link>. <Link href="/forgot-password/">Forgot your password?</Link></> : <>Already have an account? <Link href={`/login/${back}`}>Log in</Link>.</>}
      </p>
    </form>
  );
}
