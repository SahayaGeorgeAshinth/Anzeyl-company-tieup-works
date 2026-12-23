"use client";
import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { setAddress } from "@/lib/address";
import { api } from "@/lib/api";
import { checkField } from "@/lib/rules";
import { NoScript, useReady } from "./FormParts";

// Step 1: ask for a reset link by email. The answer is the same whether or not the email has an account.
export function ForgotForm() {
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const ready = useReady();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget.elements.namedItem("email") as HTMLInputElement;
    const m = checkField(el);
    setErr(m ?? ""); setMsg("");
    if (m) { el.focus(); return; }
    setBusy(true);
    const r = await api("/auth/forgot", { body: { email: el.value } });
    setBusy(false);
    if (r.ok) { setSent(el.value.trim()); return; }
    if (r.errors?.email) { setErr(r.errors.email); el.focus(); } else setMsg(r.error);
  }

  if (sent) {
    return (
      <div className="formcard" role="status">
        <h1>Check your email.</h1>
        <p className="mut">If <b style={{ color: "var(--ink)" }}>{sent}</b> has an account, a link to choose a new password is on its way. It works for 30 minutes.</p>
        <p className="mut">Nothing arrived after a few minutes? Check your spam folder, or <button type="button" className="linkbtn" onClick={() => setSent("")}>try again</button>.</p>
        <Link className="btn gh" href="/login/">Back to log in</Link>
      </div>
    );
  }
  return (
    <form className="formcard" method="post" noValidate onSubmit={submit}>
      <h1>Reset your password.</h1>
      <p className="mut">Enter the email you signed up with and we&apos;ll send you a link to choose a new password.</p>
      <label>Email<input name="email" type="email" autoComplete="email" maxLength={254} required aria-invalid={err ? true : undefined} aria-describedby={err ? "err-email" : undefined} />
        {err && <span className="err" id="err-email" style={{ display: "block" }}>{err}</span>}</label>
      {msg && <p className="formerr" role="alert">{msg}</p>}
      <NoScript what="Resetting your password" />
      <button className="btn or" type="submit" disabled={!ready || busy}>{busy ? "Please wait" : "Send reset link"}</button>
      <p className="mut" style={{ fontSize: 14 }}>Remembered it? <Link href="/login/">Log in</Link>.</p>
    </form>
  );
}

// Step 2: the emailed link opens /reset-password/#t=<token> (a fragment, so the token never reaches server logs).
export function ResetForm() {
  const [token, setToken] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    const read = () => {
      const t = new URLSearchParams(location.hash.slice(1)).get("t") ?? "";
      // In development React runs this twice, and by the second run the address is already clean.
      setToken((p) => t || p || "");
      if (!t) return;
      setErr(""); setMsg("");
      // Take the token out of the address bar and history once read.
      setAddress(location.pathname);
    };
    read();
    // A newer link opened in this same tab changes only the part after #, so the page doesn't load again.
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget.elements.namedItem("password") as HTMLInputElement;
    const m = checkField(el);
    setErr(m ?? ""); setMsg("");
    if (m) { el.focus(); return; }
    setBusy(true);
    const r = await api("/auth/reset", { body: { token, password: el.value } });
    setBusy(false);
    if (r.ok) { try { localStorage.setItem("anz_li", "1"); } catch {} location.assign("/dashboard/"); return; }
    if (r.errors?.password) { setErr(r.errors.password); el.focus(); } else setMsg(r.error);
  }

  if (token === null) return <div className="formcard"><h1>Choose a new password.</h1><p className="mut">Loading.</p><NoScript what="Choosing a new password" /></div>;
  if (!token) {
    return (
      <div className="formcard">
        <h1>This link is incomplete.</h1>
        <p className="mut">Open the link from your email again, or ask for a new one.</p>
        <Link className="btn or" href="/forgot-password/">Get a new link</Link>
      </div>
    );
  }
  return (
    <form className="formcard" method="post" noValidate onSubmit={submit}>
      <h1>Choose a new password.</h1>
      <p className="mut">You&apos;ll be logged in straight after. Other devices signed in to your account will be logged out.</p>
      <label>New password
        <span className="pw"><input name="password" aria-label="New password" type={show ? "text" : "password"} autoComplete="new-password" minLength={10} maxLength={128} required aria-invalid={err ? true : undefined} aria-describedby={err ? "err-password" : undefined} />
          <button type="button" onClick={() => setShow((s) => !s)} aria-pressed={show}>{show ? "Hide" : "Show"}</button></span>
        {!err && <span className="mut" style={{ fontWeight: 500 }}>At least 10 characters. A short sentence works well.</span>}
        {err && <span className="err" id="err-password" style={{ display: "block" }}>{err}</span>}
      </label>
      {msg && <p className="formerr" role="alert">{msg} <Link href="/forgot-password/">Get a new link</Link>.</p>}
      <button className="btn or" type="submit" disabled={busy}>{busy ? "Please wait" : "Save and log in"}</button>
    </form>
  );
}
