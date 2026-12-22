"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BUDGETS, DEADLINES, EMPTY, LIMITS, OFTEN, STEPS, briefRows, briefText, leadMessage, openRows, readSaved, type Brief } from "@/lib/brief";
import { PREFILL } from "@/lib/leadContext";
import { LeadForm } from "./LeadForm";
import { useToolUsed } from "./useToolUsed";

const SAVED = "anzeyl_brief";

export function BriefBuilder() {
  const [b, setB] = useState<Brief>(EMPTY);
  const [step, setStep] = useState(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [sending, setSending] = useState(false);
  const head = useRef<HTMLHeadingElement>(null);
  const formHead = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const used = useToolUsed();

  useEffect(() => {
    try { const s = readSaved(sessionStorage.getItem(SAVED)); if (s) { setB(s.b); setStep(s.step); } } catch {}
    setReady(true);
  }, []);
  useEffect(() => { if (ready) try { sessionStorage.setItem(SAVED, JSON.stringify({ step, b })); } catch {} }, [ready, step, b]);
  // Each new step moves focus to its question, so keyboard and screen reader users start in the right place.
  useEffect(() => { if (moved.current) head.current?.focus(); }, [step]);
  useEffect(() => { if (sending) formHead.current?.focus(); }, [sending]);

  const go = (n: number) => { moved.current = true; setError(""); setCopied(""); setSending(false); setStep(n); };
  const set = (k: keyof Brief) => (v: string) => { setB((p) => ({ ...p, [k]: v })); if (k === "problem") setError(""); };
  const next = (e: FormEvent) => {
    e.preventDefault();
    if (!b.problem.trim()) { if (step === 0) { setError("Write a line about the problem first."); document.getElementById("bf-problem")?.focus(); } else go(0); return; }
    used();
    go(step + 1);
  };

  if (step >= STEPS.length) {
    const open = openRows(b);
    const copy = async () => { try { await navigator.clipboard.writeText(briefText(b)); setCopied("Brief copied."); } catch { setCopied("Copying is blocked here. Select the text and copy it."); } };
    const send = () => { try { sessionStorage.setItem(PREFILL, leadMessage(b)); } catch {} setSending(true); };
    const restart = () => { if (confirm("Clear this brief and start again?")) { setB(EMPTY); go(0); } };
    return (
      <div className="bf-done">
        <article className="bf-brief" aria-labelledby="bf-h">
          <h2 id="bf-h" ref={head} tabIndex={-1}>Your software brief</h2>
          <dl>{briefRows(b).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
          {open.length > 0 && <div className="bf-open"><h3>Still to decide</h3><ul>{open.map((o) => <li key={o}>{o}</li>)}</ul></div>}
        </article>
        <div className="bf-acts noprint">
          <button className="btn or" type="button" onClick={copy}>Copy the brief</button>
          <button className="btn gh" type="button" onClick={() => window.print()}>Print or save as PDF</button>
          {!sending && <button className="btn gh" type="button" onClick={send}>Send this to Anzeyl</button>}
        </div>
        <p className="mut noprint" role="status">{copied || "This brief is only in your browser. Send it to any vendor you like."}</p>
        <p className="bf-links noprint">
          <button className="linkbtn" type="button" onClick={() => go(0)}>Change my answers</button>
          <button className="linkbtn" type="button" onClick={restart}>Start again</button>
        </p>
        {sending && (
          <section className="bf-send noprint" aria-labelledby="bf-send-h">
            <h2 id="bf-send-h" ref={formHead} tabIndex={-1}>Send this to Anzeyl</h2>
            <p className="mut">Your brief is in the message box. Read it, add your details and press send. Nothing goes to us before that.</p>
            <LeadForm variant="business" topic="Project brief" />
          </section>
        )}
      </div>
    );
  }

  const s = STEPS[step]!;
  const area = (k: "problem" | "tools" | "success", placeholder: string) => (
    <>
      <textarea id={`bf-${k}`} aria-labelledby="bf-h" aria-describedby={error ? "bf-help bf-err" : "bf-help"} aria-invalid={error ? true : undefined} rows={5} maxLength={LIMITS[k]} placeholder={placeholder} value={b[k]} onChange={(e) => set(k)(e.target.value)} />
      <span className="tl-help" aria-hidden="true">{b[k].length} of {LIMITS[k]} characters</span>
    </>
  );
  const chips = (k: "often" | "deadline" | "budget", legend: string, options: string[], hidden = true) => (
    <fieldset className="pick">
      <legend className={hidden ? "vh" : undefined}>{legend}</legend>
      <div className="opts">{options.map((o) => <label key={o}><input type="radio" name={`bf-${k}`} value={o} checked={b[k] === o} onChange={() => set(k)(o)} /><span>{o}</span></label>)}</div>
      {b[k] && <button className="linkbtn bf-clear" type="button" onClick={() => set(k)("")}>Clear this answer</button>}
    </fieldset>
  );
  return (
    <form className="bf" onSubmit={next} noValidate>
      <p className="bf-n">Question {step + 1} of {STEPS.length}</p>
      <div className="meterbar" aria-hidden="true"><i style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
      <h2 id="bf-h" ref={head} tabIndex={-1}>{s.q}</h2>
      <p className="mut" id="bf-help">{s.help}</p>
      {s.key === "problem" && area("problem", "e.g. Orders come in on WhatsApp and we type them into Excel. Some get missed.")}
      {s.key === "today" && <>
        <label htmlFor="bf-who">Who does it<input id="bf-who" autoComplete="off" maxLength={LIMITS.who} placeholder="e.g. Two people in the office" value={b.who} onChange={(e) => set("who")(e.target.value)} /></label>
        {chips("often", "How often", OFTEN, false)}
      </>}
      {s.key === "tools" && area("tools", "e.g. Tally, Excel, a WhatsApp group and a paper register")}
      {s.key === "success" && area("success", "e.g. Every order shows on one screen and nobody types it twice")}
      {s.key === "deadline" && chips("deadline", s.q, DEADLINES)}
      {s.key === "budget" && chips("budget", s.q, BUDGETS)}
      {error && <p className="formerr" id="bf-err" role="alert">{error}</p>}
      <div className="bf-nav">
        {step > 0 && <button className="btn gh" type="button" onClick={() => go(step - 1)}>Back</button>}
        <button className="btn or" type="submit" disabled={!ready}>{step === STEPS.length - 1 ? "Show my brief" : "Next"}</button>
      </div>
      <noscript><p className="mut">This builder needs JavaScript. You can still answer the six questions listed below on paper or in an email.</p></noscript>
    </form>
  );
}
