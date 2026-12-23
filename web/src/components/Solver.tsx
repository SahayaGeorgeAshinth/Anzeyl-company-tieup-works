"use client";
import { useVisible } from "./useVisible";
import { useEffect, useRef, useState } from "react";

const SC: [string, string, string][] = [
  ["Our team answers the same customer questions all day.", "A WhatsApp and website AI agent", "Customers get answers in seconds, day and night"],
  ["We type every supplier invoice in by hand.", "Document AI that files invoices", "Books stay up to date on their own"],
  ["Our best sellers keep running out of stock.", "A demand forecasting model", "Reorder alerts before stock runs out"],
  ["We get hundreds of resumes for every opening.", "An AI resume screener", "A ranked shortlist in minutes"],
  ["Our weekly reports take a whole day to make.", "An automated reporting workflow", "Reports ready every Monday morning"],
];

// Every example sits invisibly in the same grid cell as the live text, so each box is exactly as tall as its
// longest example at the current width: no page jump between examples and no fixed blank space under short ones.
const sizer = (c: 0 | 1 | 2) => SC.map((s, j) => <span key={j} className="vs" aria-hidden="true">{s[c]}</span>);

// "Your problem in. Working AI out." The problem types itself, then the AI and the result light up.
export function Solver() {
  const [i, setI] = useState(0);
  const typed = useRef<HTMLSpanElement>(null);
  const last = useRef(0);
  const [stage, setStage] = useState(2);
  const [shown, setShown] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const visible = useVisible(root);
  const auto = useRef(0);
  const RM = useRef(false);
  // WCAG 2.2.2 and Baymard: auto-rotation gets a pause control, pauses while the pointer or focus is on it,
  // and stops once the visitor picks an example themselves (Play starts it again).
  const [playing, setPlaying] = useState(true);
  const held = useRef(false);

  useEffect(() => {
    RM.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const s = SC[i]!;
    const text = typed.current;
    if (!text) return;
    const changed = last.current !== i;
    last.current = i;
    if (!visible || !playing || RM.current || !changed) {
      text.textContent = s[0]; setShown(i); setStage(2); return;
    }
    setStage(0);
    text.textContent = "";
    let n = 0;
    // Only the text node changes. The example cards and controls stay mounted.
    const typer = window.setInterval(() => {
      text.textContent = s[0].slice(0, ++n);
      if (n >= s[0].length) clearInterval(typer);
    }, 32);
    const d = s[0].length * 32 + 250;
    const a = window.setTimeout(() => { setShown(i); setStage(1); }, d);
    const b = window.setTimeout(() => setStage(2), d + 900);
    return () => { clearInterval(typer); clearTimeout(a); clearTimeout(b); };
  }, [i, visible, playing]);

  // Reduced motion starts paused. Play still works, without the typing.
  useEffect(() => { if (matchMedia("(prefers-reduced-motion: reduce)").matches) setPlaying(false); }, []);
  useEffect(() => {
    if (!playing || !visible) return;
    const tick = () => { if (!held.current && !document.hidden) setI((x) => (x + 1) % SC.length); };
    auto.current = window.setInterval(tick, 7000);
    return () => clearInterval(auto.current);
  }, [playing, visible]);

  const pick = (j: number) => { setPlaying(false); setI(j); };
  const hold = (v: boolean) => () => { held.current = v; };
  const cur = SC[shown]!;
  return (
    <>
      <div ref={root} className={`solver${stage >= 1 ? " s1" : ""}${stage >= 2 ? " s2" : ""}`} aria-live={playing ? "off" : "polite"} onPointerEnter={hold(true)} onPointerLeave={hold(false)} onFocus={hold(true)} onBlur={hold(false)}>
        <div className="ask"><div className="k">Your problem</div><div className="v"><span className="vt" ref={typed}>{SC[0]![0]}</span>{sizer(0)}</div></div>
        <div className="arr" aria-hidden="true"><span>→</span></div>
        <div className="ai"><div className="k">AI we build</div><div className="v"><span className="vt">{cur[1]}</span>{sizer(1)}</div></div>
        <div className="arr" aria-hidden="true"><span>→</span></div>
        <div className="res"><div className="k">Result</div><div className="v"><span className="vt">{cur[2]}</span>{sizer(2)}</div></div>
      </div>
      <div className="sfoot">
        <span>Example problems and solutions</span>
        <div className="dots" role="group" aria-label="Examples">
          <button type="button" className="pp-btn" aria-label={playing ? "Pause examples" : "Play examples"} aria-pressed={!playing} onClick={() => setPlaying((p) => !p)}>{playing ? "❚❚" : "▶"}</button>
          {SC.map((_, j) => <button key={j} type="button" aria-current={j === i ? "true" : undefined} aria-label={`Example ${j + 1}: ${SC[j]![0]}`} onClick={() => pick(j)}><i /></button>)}
        </div>
      </div>
    </>
  );
}
