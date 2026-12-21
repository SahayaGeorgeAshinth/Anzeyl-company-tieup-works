"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import type { MockQuestion } from "@/lib/content";

type Review = { id: string; chosen: number | null; answer: number; correct: boolean; explain: string };
type Phase = "checking" | "login" | "ready" | "running" | "sending" | "done" | "error";

export function MockTest({ slug, title, minutes, questions }: { slug: string; title: string; minutes: number; questions: MockQuestion[] }) {
  const [phase, setPhase] = useState<Phase>("checking");
  const [left, setLeft] = useState(minutes * 60);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ score: number; total: number; review: Review[] } | null>(null);
  const [err, setErr] = useState("");
  const [confirming, setConfirming] = useState(false);
  const started = useRef(0);
  const answersRef = useRef(answers);
  answersRef.current = answers;

  useEffect(() => { api("/me").then((r) => setPhase(r.ok ? "ready" : r.status === 401 ? "login" : "error")).catch(() => setPhase("error")); }, []);

  const submit = async () => {
    setPhase("sending");
    const r = await api<{ score: number; total: number; review: Review[] }>(`/mock/${slug}/submit`, { body: { answers: answersRef.current, seconds: Math.round((Date.now() - started.current) / 1000) } });
    if (r.ok) { setResult(r.data); setPhase("done"); window.scrollTo({ top: 0 }); }
    else { setErr(r.error); setPhase("running"); }
  };

  // Warn before leaving mid-test: the attempt only counts once it is submitted.
  useEffect(() => {
    if (phase !== "running" && phase !== "sending") return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [phase]);

  useEffect(() => {
    if (phase !== "running") return;
    const t = window.setInterval(() => {
      const l = Math.max(0, minutes * 60 - Math.floor((Date.now() - started.current) / 1000));
      setLeft(l);
      if (l === 0) { clearInterval(t); void submit(); }
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  if (phase === "checking") return <p className="mut">Loading the test.</p>;
  if (phase === "login") {
    const next = `/mock-tests/${slug}/`;
    return (
      <div className="empty">
        <h3 style={{ color: "var(--ink)" }}>Log in to take this test</h3>
        <p style={{ margin: "16px 0 28px" }}>Your score and review are saved to your dashboard.</p>
        <p style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <Link className="btn pri" href={`/login/?next=${encodeURIComponent(next)}`}>Log in</Link>
          <Link className="btn gh" href={`/signup/?next=${encodeURIComponent(next)}`}>Create a free account</Link>
        </p>
      </div>
    );
  }
  if (phase === "error") return <div className="empty"><h3 style={{ color: "var(--ink)" }}>Tests are not available right now</h3><p style={{ marginTop: 16 }}>Please try again in a few minutes. Practice questions still work.</p></div>;
  if (phase === "ready") return (
    <div className="empty">
      <h3 style={{ color: "var(--ink)" }}>{title}</h3>
      <p style={{ margin: "16px 0 28px" }}>{questions.length} questions · {minutes} minutes. The test submits itself when time runs out.</p>
      <button className="btn pri" type="button" onClick={() => { started.current = Date.now(); setPhase("running"); }}>Start the test</button>
    </div>
  );

  if (phase === "done" && result) return (
    <div className="quiz">
      <div className="score"><div className="big">{result.score}/{result.total}</div><div><h3>{Math.round((result.score / result.total) * 100)}%</h3><p>Saved to your dashboard. Review each question below.</p></div></div>
      {questions.map((q, n) => {
        const r = result.review.find((x) => x.id === q.id);
        return (
          <div className="qcard" key={q.id}>
            <span className="qn">Question {n + 1}</span><h3>{q.q}</h3>
            <div className="opts">{q.options.map((o, i) => {
              const right = r && i === r.answer, mine = r && i === r.chosen;
              return <div key={i} className={`opt${right ? " right" : mine ? " wrong" : ""}`}><span style={{ flex: 1 }}>{o}</span>{(right || mine) && <small className="tagx">{right && mine ? "Your answer, correct" : right ? "Correct answer" : "Your answer"}</small>}</div>;
            })}</div>
            {r && <p className="explain"><b>{r.correct ? "Right." : r.chosen === null ? "Not answered." : "Not quite."}</b>{r.explain}</p>}
          </div>
        );
      })}
      <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}><Link className="btn pri" href="/dashboard/">Go to my dashboard</Link><button className="btn gh" type="button" onClick={() => { setAnswers({}); setResult(null); setConfirming(false); setLeft(minutes * 60); setPhase("ready"); }}>Try again</button></p>
    </div>
  );

  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
  return (
    <form className="quiz" onSubmit={(e) => {
      e.preventDefault();
      // Unanswered questions get one check before submitting.
      if (Object.keys(answers).length < questions.length && !confirming) { setConfirming(true); return; }
      setConfirming(false); void submit();
    }}>
      <div className={`timer${left < 60 ? " low" : ""}`} role="timer" aria-live={left < 60 ? "polite" : "off"}>
        <span>{mm}:{ss} left</span><span className="bar" aria-hidden="true"><i style={{ width: `${(left / (minutes * 60)) * 100}%` }} /></span>
        <span>{Object.keys(answers).length}/{questions.length} answered</span>
      </div>
      {questions.map((q, n) => (
        <div className="qcard" key={q.id}>
          <span className="qn">Question {n + 1} of {questions.length}</span>
          <h3 id={`m-${q.id}`}>{q.q}</h3>
          <fieldset className="opts" aria-labelledby={`m-${q.id}`}>
            {q.options.map((o, i) => <label key={i} className="opt"><input type="radio" name={q.id} checked={answers[q.id] === i} onChange={() => setAnswers((a) => ({ ...a, [q.id]: i }))} />{o}</label>)}
          </fieldset>
        </div>
      ))}
      {err && <p className="formerr" role="alert">{err}</p>}
      {confirming && <p className="formerr" role="alert" style={{ background: "#fff4ec", color: "#a43c0c" }}>You have {questions.length - Object.keys(answers).length} unanswered {questions.length - Object.keys(answers).length === 1 ? "question" : "questions"}. Submit anyway, or keep going?</p>}
      <p style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button className="btn or" type="submit" disabled={phase === "sending"}>{phase === "sending" ? "Submitting" : confirming ? "Submit anyway" : "Submit test"}</button>
        {confirming && <button className="btn gh" type="button" onClick={() => setConfirming(false)}>Keep going</button>}
      </p>
    </form>
  );
}
