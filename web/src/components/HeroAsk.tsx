"use client";
import { useVisible } from "./useVisible";
import { useEffect, useRef } from "react";
import { toEnquiry } from "@/lib/leadContext";

// The hero's "describe your problem" box. It stirs the orb while typing and carries the text
// into the enquiry form further down (or on /contact/ when there is no form on the page). Sent before the script
// loads, it goes to /contact/?q=, which the form there reads.
export { PREFILL } from "@/lib/leadContext";
export function HeroAsk() {
  const input = useRef<HTMLInputElement>(null);
  const visible = useVisible(input);
  useEffect(() => {
    if (!visible) return;
    const ai = input.current;
    if (!ai || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ex = ["e.g. Invoices typed in by hand", "e.g. Same customer questions all day", "e.g. Stock keeps running out", "e.g. Too many resumes to screen", "e.g. Reports take a whole day"];
    let k = 0, c = ex[0]!.length, del = true, tm = 0;
    const tick = () => {
      if (document.activeElement === ai || ai.value) { tm = window.setTimeout(tick, 800); return; }
      const t = ex[k]!;
      if (!del) { c++; ai.placeholder = t.slice(0, c); if (c >= t.length) { del = true; tm = window.setTimeout(tick, 1800); return; } }
      else { c--; ai.placeholder = t.slice(0, Math.max(c, 5)); if (c <= 5) { del = false; k = (k + 1) % ex.length; } }
      tm = window.setTimeout(tick, del ? 22 : 45);
    };
    ai.placeholder = ex[0]!;
    tm = window.setTimeout(tick, 2400);
    return () => clearTimeout(tm);
  }, [visible]);
  // The cycling examples stay, but with a visible label above the box (a placeholder alone is not a label).
  return (
    <>
    <label htmlFor="askIn" className="asklbl">What problem should AI solve for you?</label>
    <form className="askbox" action="/contact/" onSubmit={(e) => {
      e.preventDefault();
      toEnquiry(input.current?.value.trim() ?? "");
    }}>
      <input ref={input} id="askIn" name="q" maxLength={300} autoComplete="off" placeholder="e.g. Invoices typed in by hand" onInput={() => window.dispatchEvent(new Event("anzeyl:stir"))} />
      <button className="btn or" type="submit">Get my free plan</button>
    </form>
    </>
  );
}
