"use client";
import { useEffect, useRef, useState } from "react";

const MSGS: [string, string][] = [
  ["u", "Do you have the blue kurta in size L? Need it by Friday."],
  ["t", "Checked stock and delivery"],
  ["a", "Yes, size L is in stock. Order today and it arrives Thursday. Shall I send the payment link?"],
  ["u", "Yes please"],
  ["a", "Done. Your link is on its way."],
];
// Starts when scrolled into view and loops, with a Pause/Play control (WCAG 2.2.2). Labelled as a demo, not "Online".
export function ChatDemo({ status = "Demo conversation" }: { status?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  const [paused, setPaused] = useState(false);
  const [seen, setSeen] = useState(false);
  const k = useRef(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(MSGS.length); setPaused(true); return; }
    const io = new IntersectionObserver((es) => { if (es[0]?.isIntersecting) { setSeen(true); io.disconnect(); } });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!seen || paused) return;
    let tm = 0;
    const step = () => {
      if (k.current < MSGS.length) { k.current++; setN(k.current); tm = window.setTimeout(step, k.current === 1 ? 600 : 1300); }
      else tm = window.setTimeout(() => { k.current = 0; setN(0); tm = window.setTimeout(step, 700); }, 4200);
    };
    tm = window.setTimeout(step, 300);
    return () => clearTimeout(tm);
  }, [seen, paused]);
  return (
    <div className="chat" ref={ref} aria-label="Example AI agent conversation">
      <div className="hd"><b aria-hidden="true" /><span>Store assistant<small>{status}</small></span>
        <button type="button" className="replay" aria-pressed={paused} onClick={() => setPaused((p) => !p)}>{paused ? "Play" : "Pause"}</button>
      </div>
      {MSGS.map(([kk, t], i) => <p key={i} className={`bub ${kk}${i < n ? " in" : ""}`}>{t}</p>)}
    </div>
  );
}
