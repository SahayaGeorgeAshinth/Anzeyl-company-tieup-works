"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { getAnalytics, setAnalytics } from "@/lib/visitor";

// Google Analytics loads only after a yes. Rendered only in builds that have a GA id. Both buttons look the same on
// purpose, and nothing on the page is blocked while it waits. `inline` is the version on the privacy page, for a change of mind.
export function AnalyticsChoice({ inline }: { inline?: boolean }) {
  const [choice, setChoice] = useState<"yes" | "no" | null | undefined>(undefined);
  useEffect(() => {
    const read = () => setChoice(getAnalytics());
    read();
    window.addEventListener("anzeyl:analytics", read);
    return () => window.removeEventListener("anzeyl:analytics", read);
  }, []);
  if (choice === undefined || (!inline && choice)) return null;
  const buttons = (
    <span className="gabtns">
      <button type="button" className="btn gh" aria-pressed={inline ? choice === "yes" : undefined} onClick={() => setAnalytics(true)}>Allow</button>
      <button type="button" className="btn gh" aria-pressed={inline ? choice === "no" : undefined} onClick={() => setAnalytics(false)}>Don&apos;t allow</button>
    </span>
  );
  if (inline) return <div className="gainline"><p role="status">Google Analytics is {choice === "yes" ? "allowed" : "off"} on this device.</p>{buttons}</div>;
  return (
    <section className="gabar" aria-label="Analytics choice">
      <p>May we use Google Analytics cookies to see which pages help visitors? The site works the same either way. <Link href="/privacy/">Privacy policy</Link></p>
      {buttons}
    </section>
  );
}
