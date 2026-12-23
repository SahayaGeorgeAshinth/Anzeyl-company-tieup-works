"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { fact } from "@/lib/facts";
import { replyLine } from "@/lib/leadContext";
import { site, waLink } from "@/site";
import { LeadDetails } from "./LeadDetails";

export interface Sent { id: string; ref: string; student: boolean; about: string; area: string; path: string }

// One useful thing to do next, by what they asked about.
function nextStep(s: Sent): [string, string] {
  if (s.area === "An internship") return ["/tools/internship-readiness/", "Check if you are ready for an internship"];
  if (s.area === "Mock tests") return ["/practice/", "Try a practice set"];
  if (s.student) return ["/guides/", "Read a free study guide"];
  return s.path.startsWith("/tools/project-brief/") ? ["/services/", "See each service, with its costs and limits"] : ["/tools/project-brief/", "Write a one-page brief of your project"];
}

export function LeadSent({ sent }: { sent: Sent }) {
  const card = useRef<HTMLDivElement>(null);
  // The form it replaces is much taller, so without this the card ends up above the screen on a phone.
  useEffect(() => {
    const el = card.current!;
    el.focus({ preventScroll: true });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ block: el.offsetHeight < innerHeight - 170 ? "center" : "start", behavior: still ? "instant" : "smooth" });
  }, []);
  const when = replyLine(fact<unknown>("workingHours"), fact("replyPromise"), new Date());
  const [href, label] = nextStep(sent);
  return (
    <div id="lead" className="sentcard" ref={card} tabIndex={-1} role="group" aria-labelledby="sent-h">
      <h3 id="sent-h">Thanks, we have your enquiry.</h3>
      <p>Your reference is <b className="ref">{sent.ref}</b></p>
      <p className="mut">{when ? `${when} ` : ""}We will use the phone number or email you gave us. If it can&apos;t wait, call or WhatsApp us and mention the reference.</p>
      <div className="acts">
        <a className="btn pri" href={`tel:${site.phone}`} data-ev="click_call">Call</a>
        <a className="btn gh" href={waLink(`Hi Anzeyl, I just sent an enquiry about: ${sent.about}. My reference is ${sent.ref}.`)} data-ev="click_whatsapp" rel="noopener">WhatsApp</a>
      </div>
      <LeadDetails id={sent.id} student={sent.student} />
      <p className="nextl"><span className="mut">While you wait:</span> <Link href={href}>{label}</Link></p>
    </div>
  );
}
