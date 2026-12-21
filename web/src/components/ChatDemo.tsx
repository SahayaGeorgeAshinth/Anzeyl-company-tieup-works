"use client";
import { useEffect, useRef, useState } from "react";

const MSGS: [string, string][] = [
  ["u", "Do you have the blue kurta in size L? Need it by Friday."],
  ["t", "Checked stock and delivery"],
  ["a", "Yes, size L is in stock. Order today and it arrives Thursday. Shall I send the payment link?"],
  ["u", "Yes please"],
  ["a", "Done. Your link is on its way."],
];
export function ChatDemo({ status = "Online" }: { status?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [n, setN] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setN(MSGS.length); return; }
    let tm = 0, k = 0;
    const step = () => {
      if (k < MSGS.length) { k++; setN(k); tm = window.setTimeout(step, k === 1 ? 600 : 1300); }
      else tm = window.setTimeout(() => { k = 0; setN(0); tm = window.setTimeout(step, 700); }, 4200);
    };
    const io = new IntersectionObserver((es) => { if (es[0]?.isIntersecting) { step(); io.disconnect(); } });
    io.observe(el);
    return () => { io.disconnect(); clearTimeout(tm); };
  }, []);
  return (
    <div className="chat" ref={ref} aria-label="Sample AI agent conversation">
      <div className="hd"><b aria-hidden="true" /><span>Store assistant<small>{status}</small></span></div>
      {MSGS.map(([k, t], i) => <p key={i} className={`bub ${k}${i < n ? " in" : ""}`}>{t}</p>)}
    </div>
  );
}
