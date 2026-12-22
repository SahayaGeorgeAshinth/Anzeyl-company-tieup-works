import Link from "next/link";
import { Logo } from "./Logo";
import { fact, has } from "@/lib/facts";
import { services } from "@/lib/services";
import { site, waLink } from "@/site";

export function Footer() {
  const founders = fact<string[]>("founders");
  return (
    <footer>
      <div className="w">
        <div className="fgrid">
          <div>
            <Link className="logo" href="/" style={{ color: "#fff" }}><Logo light />anzeyl</Link>
            <p>AI software for every business problem. Tell us the problem, we&apos;ll build the AI.</p>
            <p>{founders && <>Founded by {founders.join(" and ")}. </>}{has("udyamRegistered") && "Udyam-registered, "}HSR Layout, Bengaluru.</p>
          </div>
          <div><h4>For business</h4><Link href="/services/">Services</Link>{services.map((s) => <Link key={s.slug} href={`/services/${s.slug}/`}>{s.name}</Link>)}<Link href="/tools/project-brief/">Project brief builder</Link><Link href="/tools/whatsapp-cost-calculator/">WhatsApp cost calculator</Link><Link href="/business-guides/">Business guides</Link></div>
          <div><h4>Students</h4><Link href="/courses/">Courses</Link><Link href="/study-materials/">Study materials</Link><Link href="/guides/">Study guides</Link><Link href="/practice/">Practice questions</Link><Link href="/mock-tests/">Mock tests</Link><Link href="/internships/">Internships</Link><Link href="/tools/internship-readiness/">Internship readiness check</Link><Link href="/login/">Student login</Link></div>
          <div><h4>Contact</h4><a href={`tel:${site.phone}`} data-ev="click_call">Call</a><a href={waLink()} data-ev="click_whatsapp" rel="noopener">WhatsApp</a><a href={`mailto:${site.email}`}>{site.email}</a><Link href="/contact/">Send an enquiry</Link><Link href="/about/">About us</Link><Link href="/work/learning-portal/">Our work</Link><Link href="/how-we-make-guides/">How we make guides</Link></div>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} {site.name}. HSR Layout, Bengaluru.</span>
          <span style={{ display: "flex", gap: 24 }}><Link href="/privacy/">Privacy policy</Link><Link href="/terms/">Terms</Link></span>
        </div>
      </div>
    </footer>
  );
}
