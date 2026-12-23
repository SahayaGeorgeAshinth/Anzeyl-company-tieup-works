"use client";
import { useVisible } from "./useVisible";
import { useEffect, useRef, useState } from "react";

// A plan a student can follow with what is on this site. It promises no interview, place or result.
const STEPS = ["Lessons read", "Practice set finished", "Mock test reviewed", "First project finished"];
export function Pass() {
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const visible = useVisible(ref);
  const rounds = useRef(0);
  const progress = useRef(0);
  useEffect(() => {
    if (!visible || rounds.current >= 3) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(STEPS.length); return; }
    // Fills step by step, holds, then starts over. It holds while hovered, and stops complete after three
    // rounds so it doesn't run forever beside the headline.
    let tm = 0, held = false;
    const el = ref.current;
    const on = () => { held = true; }, off = () => { held = false; };
    el?.addEventListener("pointerenter", on); el?.addEventListener("pointerleave", off);
    const run = () => {
      if (held) { tm = window.setTimeout(run, 500); return; }
      if (progress.current < STEPS.length) { setN(++progress.current); tm = window.setTimeout(run, progress.current < STEPS.length ? 900 : 3500); return; }
      if (++rounds.current >= 3) return;
      progress.current = 0; setN(0); tm = window.setTimeout(run, 600);
    };
    tm = window.setTimeout(run, 900);
    return () => { clearTimeout(tm); el?.removeEventListener("pointerenter", on); el?.removeEventListener("pointerleave", off); };
  }, [visible]);
  const pct = Math.round((n / STEPS.length) * 100);
  return (
    <div ref={ref} className="pass" aria-label="Example study plan">
      <div className="top"><span>Anzeyl study plan</span><span className="ex">Example</span></div>
      <p className="nm">Priya S.</p><p className="tr">AI and machine learning track</p>
      <ul>{STEPS.map((s, i) => <li key={s} className={`${i === STEPS.length - 1 ? "last" : ""}${i < n ? " dn" : ""}`}>{s}<em>Done</em></li>)}</ul>
      <div className="pp"><span>Progress</span><span>{pct}%</span></div>
      <div className="pm"><i style={{ transform: `scaleX(${pct / 100})` }} /></div>
    </div>
  );
}
