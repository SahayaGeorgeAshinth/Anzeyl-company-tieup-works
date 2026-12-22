"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { has } from "@/lib/facts";
import { waText, type Variant } from "@/lib/leadContext";
import { site, waLink, phoneIsPlaceholder, phoneDisplay, addressLine } from "@/site";
import { LeadForm } from "./LeadForm";

// Line icons for the contact cards (the old Unicode symbols rendered tiny and differently on every device).
const I = {
  call: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z" />,
  wa: <><path d="M3.5 20.5l1.3-4A8.5 8.5 0 1 1 8 19.3z" /><path d="M9.2 8.6c-.3 2.9 3 6.4 6.1 6.2l.9-1.6-1.9-.9-.9.7a3.6 3.6 0 0 1-2.1-2.1l.7-.9-.9-1.9z" /></>,
  mail: <><rect x="2.5" y="4.5" width="19" height="15" rx="2.5" /><path d="m3 7 9 6 9-6" /></>,
  pin: <><path d="M19.5 10c0 5.5-7.5 11.5-7.5 11.5S4.5 15.5 4.5 10a7.5 7.5 0 0 1 15 0z" /><circle cx="12" cy="10" r="2.6" /></>,
};
const Ic = ({ k, bg, fg }: { k: keyof typeof I; bg?: string; fg?: string }) => (
  <b aria-hidden="true" style={bg ? { background: bg, color: fg } : undefined}>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{I[k]}</svg>
  </b>
);

export interface ContactProps { variant?: Variant; heading: string; lead: string; area?: string; topic?: string; switchable?: boolean }
export function Contact({ variant = "business", heading, lead, area, topic, switchable }: ContactProps) {
  const path = usePathname() ?? "/";
  const [side, setSide] = useState<Variant>(variant);
  const student = side === "student";
  // Keeps a side tapped before this script ran.
  const who = useRef<HTMLFieldSetElement>(null);
  useEffect(() => { const v = who.current?.querySelector<HTMLInputElement>(":checked")?.value as Variant | undefined; if (v && v !== variant) setSide(v); }, [variant]);
  const call = !phoneIsPlaceholder && <a key="call" href={`tel:${site.phone}`} data-ev="click_call"><Ic k="call" /><span>Call<small>{phoneDisplay}</small></span></a>;
  const wa = !phoneIsPlaceholder && <a key="wa" href={waLink(waText(path, topic, student))} data-ev="click_whatsapp" rel="noopener"><Ic k="wa" bg="var(--or)" /><span>WhatsApp<small>Chat with the team</small></span></a>;
  const head = <><h2>{heading}</h2><p className="lead">{lead}</p></>;
  const ways = (
    <div className="ways" key="ways">
      {/* Owners tend to call. Students mostly prefer to write. */}
      {student ? [wa, call] : [call, wa]}
      <a href={`mailto:${site.email}`}><Ic k="mail" bg="var(--vi)" /><span>Email<small>{site.email}</small></span></a>
      <div><Ic k="pin" bg="var(--ink2)" /><span>{has("officeVisits") ? "Visit" : "Address"}<small>{addressLine}</small></span></div>
    </div>
  );
  const form = <LeadForm key="form" variant={side} defaultArea={area} topic={topic} onVariant={switchable ? setSide : undefined} />;
  return (
    <section className="sec" id="contact" style={{ paddingTop: 40 }}>
      <div className="w">
        {switchable ? (
          <div className="connect sw">
            <div className="chead">
              {head}
              <fieldset className="pick who" ref={who}>
                <legend>Which are you?</legend>
                <div className="opts">{([["business", "I run a business"], ["student", "I am a student"]] as const).map(([v, label]) => (
                  <label key={v}><input type="radio" name="who" value={v} checked={side === v} onChange={() => setSide(v)} /><span>{label}</span></label>
                ))}</div>
              </fieldset>
            </div>
            {/* On phones this is the reading order: owners see Call and WhatsApp first, students the form. */}
            {student ? [form, ways] : [ways, form]}
          </div>
        ) : <div className="connect"><div>{head}{ways}</div>{form}</div>}
      </div>
    </section>
  );
}
