"use client";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { track } from "@/lib/visitor";
import { percent } from "@/lib/rules";
import type { MockQuestion } from "@/lib/content";
import { clearAttempt, loadAttempt, saveAttempt, saveState, secondsLeft, timeNote, type Attempt, type Result } from "./mockAttempt";

// "timeup" is time over with nothing submitted yet: answers are locked and the student decides when to try again.
type Phase = "ready" | "running" | "sending" | "timeup" | "done";
const signedIn = () => { try { return localStorage.getItem("anz_li") === "1"; } catch { return false; } };

/** `children` is the server-rendered part of the start screen (topics, sample questions). It hides once the test starts. */
export function MockTest({ slug, course, minutes, questions, children }: { slug: string; course: string; minutes: number; questions: MockQuestion[]; children?: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [left, setLeft] = useState(minutes * 60);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<Result | null>(null);
  const [err, setErr] = useState<{ text: string; login: boolean } | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState<"" | "busy" | "failed">("");
  const attempt = useRef<Attempt>({ started: 0, answers: {} });
  const busy = useRef(false);
  const focusOn = useRef<HTMLElement>(null);
  const next = encodeURIComponent(`/mock-tests/${slug}/`);
  const keep = useCallback((a: Attempt) => { attempt.current = a; saveAttempt(slug, a); }, [slug]);
  const send = useCallback((a: Attempt) => api<Result>(`/mock/${slug}/submit`, { body: { answers: a.answers, seconds: a.seconds, started: a.started } }), [slug]);

  const submit = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setErr(null); setConfirming(false); setPhase("sending");
    const a = attempt.current;
    a.seconds ??= Math.min(minutes * 60, Math.round((Date.now() - a.started) / 1000));
    const r = await send(a);
    busy.current = false;
    if (r.ok) {
      keep({ ...a, result: r.data });
      setResult(r.data); setSaving(saveState(r.data, signedIn())); setPhase("done");
      track("tool_used", { tool: "mock_test", page: location.pathname });
      return;
    }
    setErr({ text: r.status === 0 ? "We couldn't reach our server. Check your connection, then try again." : r.error, login: r.status === 401 });
    // A failed early submit goes back to the running test. Once time is over there is nothing to go back to.
    const over = secondsLeft(a.started, minutes) === 0;
    if (!over) delete a.seconds;
    setLeft(secondsLeft(a.started, minutes));
    setPhase(over ? "timeup" : "running");
  }, [keep, minutes, send]);

  // A finished test is saved after sign-up or login by sending the same answers again with the session.
  const saveScore = useCallback(async () => {
    if (busy.current) return;
    busy.current = true; setSaving("busy");
    const a = attempt.current;
    const r = await send(a);
    // "Take the test again" was pressed meanwhile, so this reply is about an old attempt and must not touch the new one.
    if (attempt.current !== a) return;
    busy.current = false;
    if (r.ok) { keep({ ...a, result: r.data }); setResult(r.data); }
    setSaving(r.ok ? saveState(r.data, signedIn()) : "failed");
  }, [keep, send]);

  // Pick up where this tab left off: a finished result, a running test, or one whose time ran out while away.
  useEffect(() => {
    const a = loadAttempt(slug, questions);
    if (!a || busy.current) return;
    attempt.current = a;
    setAnswers(a.answers);
    if (a.result) {
      setResult(a.result); setPhase("done");
      if (!a.result.saved && signedIn()) void saveScore();
      return;
    }
    const l = secondsLeft(a.started, minutes);
    setLeft(l);
    if (l > 0) setPhase("running"); else void submit();
  }, [slug, questions, minutes, saveScore, submit]);

  // Closing the tab ends the attempt, so the browser asks first. Links and reloads are safe: the attempt is kept.
  useEffect(() => {
    if (phase !== "running" && phase !== "sending" && phase !== "timeup") return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [phase]);

  useEffect(() => {
    if (phase !== "running") return;
    const t = window.setInterval(() => {
      const l = secondsLeft(attempt.current.started, minutes);
      setLeft(l);
      if (l === 0) { clearInterval(t); void submit(); }
    }, 1000);
    return () => clearInterval(t);
  }, [phase, minutes, submit]);

  // One automatic retry when the connection comes back. After that the button is the only way, so it can never loop.
  const retried = useRef(false);
  useEffect(() => {
    if (phase !== "timeup" || retried.current) return;
    const on = () => { retried.current = true; void submit(); };
    addEventListener("online", on, { once: true });
    return () => removeEventListener("online", on);
  }, [phase, submit]);

  // Each screen replaces the last one, so focus moves to the new one instead of falling back to the page.
  const shown = useRef<Phase>("ready");
  useEffect(() => {
    const from = shown.current;
    shown.current = phase;
    if (from === phase || phase === "sending" || (phase === "running" && from === "sending")) return;
    focusOn.current?.focus({ preventScroll: true });
    focusOn.current?.scrollIntoView({ block: phase === "timeup" ? "center" : "start" });
  }, [phase]);

  const start = () => {
    keep({ started: Date.now(), answers: {} });
    retried.current = false;
    setAnswers({}); setErr(null); setConfirming(false); setLeft(minutes * 60); setPhase("running");
  };
  const again = () => {
    clearAttempt(slug);
    attempt.current = { started: 0, answers: {} };
    busy.current = false; // A save still on its way belongs to the old attempt and must not block this one.
    setAnswers({}); setResult(null); setErr(null); setConfirming(false); setSaving(""); setLeft(minutes * 60); setPhase("ready");
  };
  const pick = (id: string, i: number) => {
    const a = { ...attempt.current.answers, [id]: i };
    keep({ ...attempt.current, answers: a });
    setAnswers(a);
  };

  if (phase === "ready") return (
    <div className="quiz">
      <section className="empty mstart" ref={focusOn} tabIndex={-1} aria-labelledby="mstart-h">
        <h2 id="mstart-h">{questions.length} questions in {minutes} minutes</h2>
        <p>No account needed. You see your score and the reason for every answer as soon as you submit.</p>
        <button className="btn or" type="button" onClick={start}>Start the test</button>
        <noscript><p>The timed test needs JavaScript. The two questions below work without it.</p></noscript>
        <p className="fine">The test submits itself when time runs out. If you open another page in this tab, your answers are kept but the clock keeps running. A free account is needed only to save your score.</p>
      </section>
      {children}
    </div>
  );

  if (phase === "done" && result) return (
    <div className="quiz">
      <section className="score" ref={focusOn} tabIndex={-1} aria-label="Your result">
        <div className="big">{result.score}/{result.total}</div>
        <div><h2>{percent(result.score, result.total)}%</h2><p>{result.saved ? "Saved to your dashboard. " : ""}Review each question below.</p></div>
      </section>
      {questions.map((q, n) => {
        const r = result.review.find((x) => x.id === q.id);
        return (
          <div className="qcard" key={q.id}>
            <span className="qn">Question {n + 1}</span><h2>{q.q}</h2>
            <div className="opts">{q.options.map((o, i) => {
              const right = r && i === r.answer, mine = r && i === r.chosen;
              return <div key={i} className={`opt${right ? " right" : mine ? " wrong" : ""}`}><span style={{ flex: 1 }}>{o}</span>{(right || mine) && <small className="tagx">{right && mine ? "Your answer, correct" : right ? "Correct answer" : "Your answer"}</small>}</div>;
            })}</div>
            {r && <p className="explain"><b>{r.correct ? "Right." : r.chosen === null ? "Not answered." : "Not quite."}</b>{r.explain}</p>}
          </div>
        );
      })}
      {!result.saved && (
        <section className="empty mstart" aria-labelledby="msave-h">
          <h2 id="msave-h">Want to keep this score?</h2>
          {saving === "busy" ? <p role="status">Saving your score.</p> : <>
            <p>{saving === "failed" ? "We couldn't save it just now. Your result is still here in this tab." : "Create a free account to save this score to your dashboard. You come straight back here."}</p>
            <p className="qacts">
              {saving === "failed"
                ? <button className="btn pri" type="button" onClick={() => void saveScore()}>Try saving again</button>
                : <Link className="btn pri" href={`/signup/?next=${next}`}>Create a free account</Link>}
              <Link className="btn gh" href={`/login/?next=${next}`}>Log in</Link>
            </p>
          </>}
        </section>
      )}
      <p className="qacts">{result.saved && <Link className="btn pri" href="/dashboard/">Go to my dashboard</Link>}<button className="btn gh" type="button" onClick={again}>Take the test again</button></p>
      <p className="mut">Want help with this subject? <Link href={`/courses/${course}/`}>Ask about the course</Link> or <Link href="/internships/">see internships</Link>.</p>
    </div>
  );

  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  const open = questions.filter((q) => !(q.id in answers)).length;
  const locked = phase !== "running";
  return (
    <form className="quiz" onSubmit={(e) => {
      e.preventDefault();
      if (phase === "sending") return;
      // Unanswered questions get one check before submitting.
      if (phase === "running" && open > 0 && !confirming) { setConfirming(true); return; }
      void submit();
    }}>
      <div className={`timer${left < 60 ? " low" : ""}`}>
        <span role="timer" aria-live="off">{mm}:{ss} left</span><span className="bar" aria-hidden="true"><i style={{ width: `${(left / (minutes * 60)) * 100}%` }} /></span>
        <span>{questions.length - open}/{questions.length} answered</span>
      </div>
      <p className="vh" role="status">{timeNote(left, minutes)}</p>
      {questions.map((q, n) => (
        <section className="qcard" key={q.id} ref={n === 0 && phase !== "timeup" ? focusOn : undefined} tabIndex={n === 0 ? -1 : undefined} aria-labelledby={`m-${q.id}`}>
          <span className="qn">Question {n + 1} of {questions.length}</span>
          <h2 id={`m-${q.id}`}>{q.q}</h2>
          <fieldset className="opts" aria-labelledby={`m-${q.id}`} disabled={locked}>
            {q.options.map((o, i) => <label key={i} className="opt"><input type="radio" name={q.id} checked={answers[q.id] === i} onChange={() => pick(q.id, i)} />{o}</label>)}
          </fieldset>
        </section>
      ))}
      {phase === "timeup" && (
        <section className="empty mstart" ref={focusOn} tabIndex={-1} aria-labelledby="mup-h">
          <h2 id="mup-h">Time is up. Your answers are not submitted yet.</h2>
          <p>Your {questions.length - open} of {questions.length} answers are locked and kept in this tab. {err?.text}</p>
        </section>
      )}
      {phase === "running" && err && <p className="formerr" role="alert">{err.text} Your answers are kept.</p>}
      {phase === "running" && confirming && open > 0 && <p className="formerr ask" role="alert">You have {open} unanswered {open === 1 ? "question" : "questions"}. Submit anyway, or keep going?</p>}
      <p className="qacts">
        <button className="btn or" type="submit" disabled={phase === "sending"}>{phase === "sending" ? "Submitting" : phase === "timeup" ? "Try again" : confirming && open > 0 ? "Submit anyway" : "Submit test"}</button>
        {phase === "running" && confirming && open > 0 && <button className="btn gh" type="button" onClick={() => setConfirming(false)}>Keep going</button>}
        {err?.login && <a className="btn gh" href={`/login/?next=${next}`} target="_blank" rel="noopener">Log in (new tab)</a>}
      </p>
    </form>
  );
}
