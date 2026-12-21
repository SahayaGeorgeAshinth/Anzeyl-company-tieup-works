"use client";
import { useEffect, useState } from "react";

const STEPS = ["Course enrolled", "128 questions practised", "3 mock tests above 80%", "Internship interview"];
export function Pass() {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(STEPS.length); return; }
    let k = 0, tm = 0;
    const run = () => { setN(k); k++; tm = window.setTimeout(k <= STEPS.length ? run : () => { k = 0; run(); }, k <= STEPS.length ? 900 : 3500); };
    tm = window.setTimeout(run, 600);
    return () => clearTimeout(tm);
  }, []);
  const pct = Math.round((n / STEPS.length) * 100);
  return (
    <div className="pass" aria-label="Sample internship pass">
      <div className="top"><span>Anzeyl</span><span>Internship pass</span></div>
      <p className="nm">Priya S.</p><p className="tr">AI and machine learning track</p>
      <ul>{STEPS.map((s, i) => <li key={s} className={`${i === STEPS.length - 1 ? "last" : ""}${i < n ? " dn" : ""}`}>{s}<em>{i === STEPS.length - 1 ? "Unlocked" : "Done"}</em></li>)}</ul>
      <div className="pp"><span>Progress</span><span>{pct}%</span></div>
      <div className="pm"><i style={{ width: `${pct}%` }} /></div>
    </div>
  );
}
