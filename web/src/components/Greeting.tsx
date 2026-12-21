"use client";
import { useEffect, useState } from "react";
import { getName, forgetName } from "@/lib/visitor";

// Time-of-day greeting for everyone; first name only if the visitor chose to save it on this device.
export function Greeting() {
  const [state, setState] = useState<{ part: string; name: string | null } | null>(null);
  useEffect(() => {
    const paint = () => {
      const h = new Date().getHours();
      setState({ part: h < 5 ? "Good evening" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening", name: getName() });
    };
    paint();
    window.addEventListener("anzeyl:name", paint);
    return () => window.removeEventListener("anzeyl:name", paint);
  }, []);
  return (
    <p className="greet" aria-live="polite">
      {state && (state.name ? <>Hi {state.name}, {state.part.toLowerCase()}.<button type="button" onClick={forgetName}>Not you?</button></> : `${state.part}.`)}
    </p>
  );
}
