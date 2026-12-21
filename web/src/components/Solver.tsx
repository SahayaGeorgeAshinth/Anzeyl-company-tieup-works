"use client";
import { useEffect, useRef, useState } from "react";

const SC: [string, string, string][] = [
  ["Our team answers the same customer questions all day.", "A WhatsApp and website AI agent", "Customers get answers in seconds, day and night"],
  ["We type every supplier invoice in by hand.", "Document AI that reads and files them", "Books stay up to date on their own"],
  ["Our best sellers keep running out of stock.", "A demand forecasting model", "Reorder alerts before stock runs out"],
  ["We get hundreds of resumes for every opening.", "An AI resume screener", "A ranked shortlist in minutes"],
  ["Our weekly reports take a whole day to make.", "An automated reporting workflow", "Reports ready every Monday morning"],
];

// "Your problem in. Working AI out." The problem types itself, then the AI and the result light up.
export function Solver() {
  const [i, setI] = useState(0);
  const [typed, setTyped] = useState(SC[0]![0]);
  const [stage, setStage] = useState(2);
  const [shown, setShown] = useState(0);
  const auto = useRef(0);
  const RM = useRef(false);

  useEffect(() => {
    RM.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = SC[i]!;
    if (RM.current) { setTyped(s[0]); setShown(i); setStage(2); return; }
    setStage(0); setTyped("");
    let n = 0;
    const typer = window.setInterval(() => { n++; setTyped(s[0].slice(0, n)); if (n >= s[0].length) clearInterval(typer); }, 26);
    const d = s[0].length * 26 + 250;
    const a = window.setTimeout(() => { setShown(i); setStage(1); }, d);
    const b = window.setTimeout(() => setStage(2), d + 900);
    return () => { clearInterval(typer); clearTimeout(a); clearTimeout(b); };
  }, [i]);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = () => { clearInterval(auto.current); auto.current = window.setInterval(() => setI((x) => (x + 1) % SC.length), 6500); };
    const vis = () => (document.hidden ? clearInterval(auto.current) : start());
    start();
    document.addEventListener("visibilitychange", vis);
    return () => { clearInterval(auto.current); document.removeEventListener("visibilitychange", vis); };
  }, []);

  const pick = (j: number) => {
    setI(j);
    clearInterval(auto.current);
    if (!RM.current) auto.current = window.setInterval(() => setI((x) => (x + 1) % SC.length), 6500);
  };
  const cur = SC[shown]!;
  return (
    <>
      <div className={`solver${stage >= 1 ? " s1" : ""}${stage >= 2 ? " s2" : ""}`} aria-live="polite">
        <div className="ask"><div className="k">Your problem</div><div className="v">{typed}</div></div>
        <div className="arr" aria-hidden="true"><span>→</span></div>
        <div className="ai"><div className="k">AI we build</div><div className="v">{cur[1]}</div></div>
        <div className="arr" aria-hidden="true"><span>→</span></div>
        <div className="res"><div className="k">Result</div><div className="v">{cur[2]}</div></div>
      </div>
      <div className="sfoot">
        <span>Sample problems and solutions</span>
        <div className="dots" role="tablist" aria-label="Examples">
          {SC.map((_, j) => <button key={j} type="button" role="tab" aria-selected={j === i} aria-label={`Example ${j + 1}`} onClick={() => pick(j)}><i /></button>)}
        </div>
      </div>
    </>
  );
}
