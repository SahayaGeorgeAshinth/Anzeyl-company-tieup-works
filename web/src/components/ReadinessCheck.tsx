"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { track } from "@/lib/visitor";
import { NOT_SURE, SELF, SELF_ANSWERS, plan, readiness, type Area, type ReadyTrack, type SelfAnswer } from "./readiness";

type Saved = { slug: string; quiz: Record<string, number>; self: Record<string, SelfAnswer>; done: boolean };
const KEY = "anz_ready";

function Areas({ list, tone }: { list: Area[]; tone: "good" | "work" }) {
  return <ul className="areas">{list.map((a) => (
    <li key={a.name} className={tone}><b>{a.name}</b><p>{a.text}</p>{a.links?.map((l) => <Link key={l.href} href={l.href}>{l.title}</Link>)}</li>
  ))}</ul>;
}

// Runs in the browser only. Nothing is sent, and the answers stay in this tab so opening a lesson and coming back keeps them.
export function ReadinessCheck({ tracks }: { tracks: ReadyTrack[] }) {
  const [slug, setSlug] = useState("");
  const [quiz, setQuiz] = useState<Record<string, number>>({});
  const [self, setSelf] = useState<Record<string, SelfAnswer>>({});
  const [done, setDone] = useState(false);
  const [missing, setMissing] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const top = useRef<HTMLElement>(null);
  const t = tracks.find((x) => x.slug === slug);

  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Saved | null;
      const tr = s && tracks.find((x) => x.slug === s.slug);
      if (!s || !tr) return;
      const complete = tr.questions.every((q) => q.id in s.quiz) && SELF.every((x) => x.id in s.self);
      setSlug(s.slug); setQuiz(s.quiz); setSelf(s.self); setDone(s.done === true && complete);
    } catch {}
  }, [tracks]);
  useEffect(() => { if (slug) try { sessionStorage.setItem(KEY, JSON.stringify({ slug, quiz, self, done } satisfies Saved)); } catch {} }, [slug, quiz, self, done]);

  const show = () => requestAnimationFrame(() => { top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "start" }); });
  const reset = () => { try { sessionStorage.removeItem(KEY); } catch {} setSlug(""); setQuiz({}); setSelf({}); setDone(false); setMissing(0); show(); };

  if (t && done) {
    const r = readiness(t, quiz, self);
    return (
      <div className="stackx" ref={root}>
        <section className="score ready" ref={top} tabIndex={-1} aria-label="Your result">
          <div className="big">{r.right}/{r.total}</div>
          <div><h2>{r.headline}</h2><p>{r.strong.length} of {r.strong.length + r.weak.length} areas look strong. This is a self-check for you. It is not a certificate, and it does not decide who gets selected.</p></div>
        </section>
        {r.weak.length > 0 && <section><h2 className="sechead">Work on these next</h2><Areas list={r.weak} tone="work" /></section>}
        {r.strong.length > 0 && <section><h2 className="sechead">Strong already</h2><Areas list={r.strong} tone="good" /></section>}
        {r.missed.length > 0 && (
          <section><h2 className="sechead">Questions to go over</h2>
            <div className="miss">{r.missed.map((q) => <div className="qcard" key={q.id}><h3>{q.q}</h3><p className="explain"><b>{q.options[q.answer]}</b>{q.explain}</p></div>)}</div>
          </section>
        )}
        <section><h2 className="sechead">A 4-week plan</h2>
          <ul className="areas">{plan(t).map((w) => <li key={w.h}><b>{w.h}</b><p>{w.p}</p><Link href={w.href}>{w.link}</Link></li>)}</ul>
        </section>
        <p className="qacts"><Link className="btn or" href="/internships/">See internships and apply</Link><button className="btn gh" type="button" onClick={reset}>Start again</button></p>
      </div>
    );
  }

  const total = t ? t.questions.length + SELF.length : 0;
  return (
    <div className="quiz" ref={root}>
      <section className="qcard ready" ref={top} tabIndex={-1} aria-labelledby="rt-h">
        <h2 id="rt-h">Which track are you aiming for?</h2>
        <fieldset className="pick" aria-labelledby="rt-h"><div className="opts">
          {tracks.map((x) => <label key={x.slug}><input type="radio" name="track" checked={slug === x.slug} onChange={() => { setSlug(x.slug); setQuiz({}); setMissing(0); }} /><span>{x.title}</span></label>)}
        </div></fieldset>
        <noscript><p className="mut">This check needs JavaScript. The practice sets and guides linked below work without it.</p></noscript>
      </section>
      {t && (
        <form className="quiz" noValidate onSubmit={(e) => {
          e.preventDefault();
          const open = [...t.questions.filter((q) => !(q.id in quiz)).map((q) => q.id), ...SELF.filter((s) => !(s.id in self)).map((s) => s.id)];
          setMissing(open.length);
          if (open.length) { root.current?.querySelector<HTMLInputElement>(`input[name="r-${open[0]}"]`)?.focus(); return; }
          setDone(true); show();
          track("tool_used", { tool: "internship_readiness", page: location.pathname });
        }}>
          {t.questions.map((q, n) => (
            <div className="qcard" key={q.id}>
              <span className="qn">Question {n + 1} of {total}</span>
              <h2 id={`r-${q.id}`}>{q.q}</h2>
              <fieldset className="opts" aria-labelledby={`r-${q.id}`}>
                {[...q.options.map((o, i) => [o, i] as const), ["I'm not sure", NOT_SURE] as const].map(([o, i]) => (
                  <label key={i} className="opt"><input type="radio" name={`r-${q.id}`} checked={quiz[q.id] === i} onChange={() => setQuiz((a) => ({ ...a, [q.id]: i }))} />{o}</label>
                ))}
              </fieldset>
            </div>
          ))}
          {SELF.map((s, n) => (
            <div className="qcard" key={s.id}>
              <span className="qn">Question {t.questions.length + n + 1} of {total}</span>
              <h2 id={`r-${s.id}`}>{s.q}</h2>
              <fieldset className="opts" aria-labelledby={`r-${s.id}`}>
                {SELF_ANSWERS.map((o) => <label key={o} className="opt"><input type="radio" name={`r-${s.id}`} checked={self[s.id] === o} onChange={() => setSelf((a) => ({ ...a, [s.id]: o }))} />{o}</label>)}
              </fieldset>
            </div>
          ))}
          {missing > 0 && <p className="formerr ask" role="alert">{missing === 1 ? "One question still needs an answer." : `${missing} questions still need an answer.`} &quot;I&apos;m not sure&quot; and &quot;Not yet&quot; are fine.</p>}
          <p className="qacts"><button className="btn or" type="submit">See my result</button></p>
        </form>
      )}
    </div>
  );
}
