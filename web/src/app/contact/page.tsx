import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { Contact } from "@/components/Contact";
import { fact, has } from "@/lib/facts";
import { hoursLine } from "@/lib/leadContext";
import { pageMeta } from "@/lib/meta";
import { addressLine, site } from "@/site";

export const metadata = pageMeta({
  title: "Contact Anzeyl Solutions, HSR Layout", path: "/contact/",
  description: "Call, WhatsApp or write to Anzeyl Solutions in HSR Layout, Bengaluru. Businesses: tell us the problem. Students: ask about internships and courses.",
});

export default function ContactPage() {
  const hours = hoursLine(fact<unknown>("workingHours")), reply = fact("replyPromise");
  return (
    <>
      <PageHead title="Contact Anzeyl Solutions" sub="Tell us the problem." crumbs={[["Contact", "/contact/"]]} />
      <Contact switchable heading="How can we help?" lead={`One line is enough to start.${reply ? ` We reply ${reply}.` : ""}`} />
      <section className="sec" style={{ paddingTop: 96 }}><div className="w cinfo">
        <div>
          <h2 id="find">Find us</h2>
          <p>{site.name}<br />{addressLine}</p>
          {hours && <p>Open {hours}.</p>}
          <p>{has("officeVisits") ? "You can visit us here. Call first so someone is in." : "Please call before you travel to us."}</p>
          <p><a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine)}`} rel="noopener">Open the address in Google Maps</a></p>
        </div>
        <div>
          <h2 id="next">What happens after you send</h2>
          <ol>
            <li>You see a reference number on the screen. Keep it if you plan to call.</li>
            <li>You can answer a few optional questions with one tap each. Skip them if you like.</li>
            <li>Your enquiry goes to our team.{reply ? ` We reply ${reply}.` : " We reply by phone, WhatsApp or email."}</li>
          </ol>
          <p><span>We use your details to answer you. The <Link href="/privacy/">privacy policy</Link> says what we keep and how to have it deleted.</span></p>
        </div>
      </div></section>
    </>
  );
}
