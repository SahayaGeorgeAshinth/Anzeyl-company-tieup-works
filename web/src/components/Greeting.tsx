"use client";
import { useEffect, useState } from "react";
import { getName, forgetName } from "@/lib/visitor";

// The orb "talks" to the visitor: a small chat beside it, typing dots first, then a time-of-day greeting
// (first name only if the visitor chose to save it on this device), then a second line.
// Rendered only after mount, so the server HTML never disagrees with the visitor's clock.
export function Greeting({ line }: { line: string }) {
  const [hello, setHello] = useState<{ part: string; name: string | null } | null>(null);
  const [stage, setStage] = useState(0); // 0 typing, 1 first bubble, 2 typing again, 3 both bubbles
  useEffect(() => {
    const paint = () => {
      const h = new Date().getHours();
      setHello({ part: h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening", name: getName() });
    };
    paint();
    window.addEventListener("anzeyl:name", paint);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setStage(3); return () => window.removeEventListener("anzeyl:name", paint); }
    const t = [window.setTimeout(() => setStage(1), 1100), window.setTimeout(() => setStage(2), 1700), window.setTimeout(() => setStage(3), 2900)];
    return () => { t.forEach(clearTimeout); window.removeEventListener("anzeyl:name", paint); };
  }, []);
  const typing = <p className="gb gtyping" aria-label="Typing"><i /><i /><i /></p>;
  return (
    <div className="gchat" aria-live="polite" data-line={line}>
      <div className="ghead" aria-hidden="true"><span className="gav" /><b>Anzeyl AI</b><small>just now</small></div>
      <div className="gmsgs">
        {hello && (stage === 0 ? typing : (
          <p className="gb">
            {hello.name ? <>{hello.part}, {hello.name}.<button type="button" onClick={forgetName}>Not you?</button></> : `${hello.part}.`}
          </p>
        ))}
        {hello && stage === 2 && typing}
        {hello && stage >= 3 && <p className="gb">{line}</p>}
      </div>
    </div>
  );
}
