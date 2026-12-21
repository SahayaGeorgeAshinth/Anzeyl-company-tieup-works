import { LeadForm } from "./LeadForm";
import { site, waLink, phoneIsPlaceholder, phoneDisplay } from "@/site";

export function Contact({ variant = "business", heading, lead }: { variant?: "business" | "student"; heading: string; lead: string }) {
  return (
    <section className="sec" id="contact" style={{ paddingTop: 40 }}>
      <div className="w">
        <div className="connect">
          <div>
            <h2>{heading}</h2>
            <p className="lead">{lead}</p>
            <div className="ways">
              <a href={`tel:${site.phone}`} data-ev="click_call"><b aria-hidden="true">✆</b><span>Call<small>{phoneIsPlaceholder ? "Number to confirm with Anzeyl" : phoneDisplay}</small></span></a>
              <a href={waLink()} data-ev="click_whatsapp" rel="noopener"><b aria-hidden="true" style={{ background: "#1fa855" }}>◍</b><span>WhatsApp<small>Chat with the team</small></span></a>
              <a href={`mailto:${site.email}`}><b aria-hidden="true" style={{ background: "var(--vi)" }}>@</b><span>Email<small>{site.email}</small></span></a>
              <div><b aria-hidden="true" style={{ background: "var(--or)", color: "var(--ink)" }}>⌖</b><span>Visit<small>HSR Layout, Sector 6, Bengaluru 560102</small></span></div>
            </div>
          </div>
          <LeadForm variant={variant} />
        </div>
        {phoneIsPlaceholder && <p className="note">Phone and WhatsApp numbers are placeholders until Anzeyl confirms them.</p>}
      </div>
    </section>
  );
}
