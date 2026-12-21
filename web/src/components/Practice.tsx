"use client";
import { useState } from "react";
import type { Question } from "@/lib/content";
import { api } from "@/lib/api";

export function Practice({ course, questions }: { course: string; questions: Question[] }) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const done = Object.keys(picked).length;
  const right = questions.filter((q) => picked[q.id] === q.answer).length;
  const choose = (q: Question, i: number) => {
    if (q.id in picked) return;
    setPicked((p) => ({ ...p, [q.id]: i }));
    try { if (localStorage.getItem("anz_li") === "1") void api("/practice", { body: { course, correct: i === q.answer } }); } catch {}
  };
  return (
    <div className="quiz">
      <p className="mut" aria-live="polite">{done ? `${right} of ${done} right so far.` : "Pick an answer to see if you got it. Log in to save your progress."}</p>
      {questions.map((q, n) => {
        const has = q.id in picked;
        return (
          <div className="qcard" key={q.id}>
            <span className="qn">Question {n + 1} of {questions.length}</span>
            <h3 id={`q-${q.id}`}>{q.q}</h3>
            <fieldset className="opts" aria-labelledby={`q-${q.id}`}>
              {q.options.map((o, i) => {
                const cls = has ? (i === q.answer ? " right" : picked[q.id] === i ? " wrong" : "") : "";
                return (
                  <label key={i} className={`opt${cls}`}>
                    <input type="radio" name={q.id} checked={picked[q.id] === i} disabled={has && picked[q.id] !== i} onChange={() => choose(q, i)} />{o}
                  </label>
                );
              })}
            </fieldset>
            {has && <p className="explain" role="status"><b>{picked[q.id] === q.answer ? "Right." : `Not quite. The answer is "${q.options[q.answer]}".`}</b>{q.explain}</p>}
          </div>
        );
      })}
      {done === questions.length && <div className="score"><div className="big">{right}/{questions.length}</div><p>Practice complete. Ready for the timed mock test?</p></div>}
    </div>
  );
}
