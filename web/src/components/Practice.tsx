"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import type { Question } from "@/lib/content";
import { api } from "@/lib/api";

// Arrow keys select a radio as they move, so picking never marks the answer. "Check answer" (or Enter) does.
export function Practice({ course, questions }: { course: string; questions: Question[] }) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState<Record<string, number>>({});
  const [loggedOut, setLoggedOut] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const done = Object.keys(checked).length;
  const right = questions.filter((q) => checked[q.id] === q.answer).length;
  const check = (q: Question) => {
    const i = picked[q.id];
    if (i === undefined || q.id in checked) return;
    setChecked((p) => ({ ...p, [q.id]: i }));
    // The button that was pressed is gone now, so focus moves to the explanation.
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-x="${q.id}"]`)?.focus({ preventScroll: true }));
    let li = false;
    try { li = localStorage.getItem("anz_li") === "1"; } catch {}
    if (li && !loggedOut) void api("/practice", { body: { course, correct: i === q.answer } }).then((r) => { if (!r.ok && r.status === 401) setLoggedOut(true); });
  };
  const login = `/login/?next=${encodeURIComponent(`/practice/${course}/`)}`;
  return (
    <div className="quiz" ref={root}>
      <p className="mut" aria-live="polite">{done ? `${right} of ${done} right so far.` : "Pick an answer, then check it to see the reason. No account needed. Log in if you want to save your progress."}</p>
      {loggedOut && <p className="formerr ask" role="alert">You have been logged out. <Link href={login}>Log in to save your progress</Link>.</p>}
      {questions.map((q, n) => {
        const has = q.id in checked;
        return (
          <form className="qcard" key={q.id} onSubmit={(e) => { e.preventDefault(); check(q); }}>
            <span className="qn">Question {n + 1} of {questions.length}</span>
            <h2 id={`q-${q.id}`}>{q.q}</h2>
            <fieldset className="opts" aria-labelledby={`q-${q.id}`}>
              {q.options.map((o, i) => {
                const cls = has ? (i === q.answer ? " right" : checked[q.id] === i ? " wrong" : "") : "";
                return (
                  <label key={i} className={`opt${cls}`}>
                    <input type="radio" name={q.id} checked={picked[q.id] === i} disabled={has && picked[q.id] !== i} onChange={() => { if (!has) setPicked((p) => ({ ...p, [q.id]: i })); }} />{o}
                  </label>
                );
              })}
            </fieldset>
            {has
              ? <p className="explain" data-x={q.id} tabIndex={-1}><b>{checked[q.id] === q.answer ? "Right." : `Not quite. The answer is "${q.options[q.answer]}".`}</b>{q.explain}</p>
              : <button className="btn gh qcheck" type="submit" disabled={!(q.id in picked)}>Check answer</button>}
          </form>
        );
      })}
      {done === questions.length && <div className="score"><div className="big">{right}/{questions.length}</div><p>Practice complete. Ready for the timed mock test?</p></div>}
    </div>
  );
}
