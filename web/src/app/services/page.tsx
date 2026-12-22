import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { Contact } from "@/components/Contact";
import { HowSteps } from "@/components/ServicePage";
import { Proof } from "@/components/Proof";
import { fact, has } from "@/lib/facts";
import { pageMeta } from "@/lib/meta";
import { services } from "@/lib/services";

export const metadata = pageMeta({
  title: "AI and Software Services in Bengaluru", path: "/services/",
  description: "Chatbots, document AI, workflow automation, custom software, websites and apps from Anzeyl Solutions in HSR Layout. See what each one includes.",
});

export default function Services() {
  const reply = fact("replyPromise");
  return (
    <>
      <PageHead title="AI and software services, starting from your problem" sub="Find the problem that sounds like yours. Each page shows how it works, what we need from you and when you should not hire us." crumbs={[["Services", "/services/"]]} />
      <section className="page svc"><div className="w stackx">
        <section aria-labelledby="problems">
          <h2 className="sechead" id="problems">Which problem is yours?</h2>
          <div className="grid3 svcards">
            {services.map((s) => (
              <Link className="ccard" key={s.slug} href={`/services/${s.slug}/`}><span className="t">{s.name}</span><h3>{s.problem}</h3><span className="more-l">See how it works</span></Link>
            ))}
            <Link className="ccard dk" href="/tools/project-brief/"><span className="t">Not sure?</span><h3>Answer six short questions and get a one-page brief</h3><span className="more-l">Open the brief builder</span></Link>
          </div>
        </section>
        <section aria-labelledby="also">
          <h2 className="sechead" id="also">You can also ask us about</h2>
          <dl className="pairs">
            <div><dt>Clinics</dt><dd>Bookings and reminders on WhatsApp, and a fixed list of things the bot must never answer. <Link href="/services/whatsapp-chatbot/clinics/">See the clinic chatbot</Link>.</dd></div>
            {has("sellsDigitalGrowth") && <div><dt>Digital growth</dt><dd>Search, your Google Business Profile and enquiry forms, for businesses that get too few calls. Nobody can promise a position on Google, and we don&apos;t.</dd></div>}
            <div><dt>Predictive analytics</dt><dd>Estimates of what may sell next month, worked out from your own sales records. It needs clean records first, so we start by looking at what you have.</dd></div>
          </dl>
        </section>
        <section aria-labelledby="how"><h2 className="sechead" id="how">How a project runs</h2><HowSteps /></section>
        <Proof />
      </div></section>
      <Contact heading="Tell us what is slowing you down." lead={`One line is enough.${reply ? ` We reply ${reply}.` : ""}`} />
    </>
  );
}
