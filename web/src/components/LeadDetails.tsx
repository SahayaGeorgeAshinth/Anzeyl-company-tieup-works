"use client";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { api } from "@/lib/api";

// Optional questions after the enquiry is saved, so the first form stays short. The options match DETAIL_OPTIONS in
// api/src/validate.ts. Skipping them changes nothing.
type Q = { key: string; label: string; options: string[] };
export const QUESTIONS: Record<"student" | "business", Q[]> = {
  student: [
    { key: "year", label: "Which year are you in?", options: ["1st year", "2nd year", "3rd year", "Final year", "Graduated"] },
    { key: "startMonth", label: "When would you like to start?", options: ["This month", "Next month", "In 2 to 3 months", "Not sure"] },
  ],
  business: [
    { key: "budget", label: "Budget", options: ["Under Rs 50,000", "Rs 50,000 to 2 lakh", "Rs 2 to 5 lakh", "Above Rs 5 lakh", "Not sure yet"] },
    { key: "timeline", label: "When do you need it?", options: ["As soon as possible", "In 1 to 3 months", "Just exploring"] },
    { key: "callTime", label: "Best time to reach you", options: ["Morning", "Afternoon", "Evening", "WhatsApp is better"] },
  ],
};

export function LeadDetails({ id, student }: { id: string; student: boolean }) {
  const [state, setState] = useState<"ask" | "sending" | "done">("ask");
  const [any, setAny] = useState(false);
  const [msg, setMsg] = useState("");
  const done = useRef<HTMLParagraphElement>(null);
  useEffect(() => { if (state === "done") done.current?.focus({ preventScroll: true }); }, [state]);

  const answers = (f: HTMLFormElement) => Object.fromEntries([...new FormData(f)].map(([k, v]) => [k, String(v).trim()]).filter(([, v]) => v));
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state !== "ask") return;
    const body = answers(e.currentTarget);
    if (!Object.keys(body).length) return;
    setState("sending"); setMsg("");
    const r = await api(`/leads/${id}/details`, { body });
    if (r.ok) { setState("done"); return; }
    setState("ask");
    setMsg(`${Object.values(r.errors ?? {})[0] ?? (r.error || "We couldn't add this.")} Your enquiry itself is saved.`);
  }

  if (state === "done") return <p className="ok more" ref={done} tabIndex={-1}>Thanks. We added that to your enquiry.</p>;
  return (
    <form className="more" method="post" noValidate onSubmit={submit} onInput={(e) => setAny(Object.keys(answers(e.currentTarget)).length > 0)}>
      <p className="mh">A few quick taps help us reply better <span className="opt-l">(optional)</span></p>
      {QUESTIONS[student ? "student" : "business"].map((q) => (
        <fieldset className="pick" key={q.key}>
          <legend>{q.label}</legend>
          <div className="opts">{q.options.map((o) => <label key={o}><input type="radio" name={q.key} value={o} /><span>{o}</span></label>)}</div>
        </fieldset>
      ))}
      {student && <div className="two">
        <label>City<input name="city" autoComplete="address-level2" maxLength={80} /></label>
        <label>College<input name="college" autoComplete="off" maxLength={80} /></label>
      </div>}
      {msg && <p className="formerr" role="alert">{msg}</p>}
      <button className="btn gh" type="submit" disabled={!any || state === "sending"}>{state === "sending" ? "Sending" : "Add to my enquiry"}</button>
    </form>
  );
}
