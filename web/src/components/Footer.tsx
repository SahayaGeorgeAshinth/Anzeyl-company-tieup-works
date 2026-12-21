import Link from "next/link";
import { Logo } from "./Logo";
import { site, waLink } from "@/site";

export function Footer() {
  return (
    <footer>
      <div className="w">
        <div className="fgrid">
          <div>
            <Link className="logo" href="/" style={{ color: "#fff" }}><Logo light />anzeyl</Link>
            <p>AI software for every business problem. Tell us the problem, we&apos;ll build the AI.</p>
            <p>Founded by {site.founders.join(" and ")}. Udyam-registered, HSR Layout, Bengaluru.</p>
          </div>
          <div><h4>Company</h4><Link href="/#ai">AI solutions</Link><Link href="/#services">Services</Link><Link href="/#how">How we work</Link><Link href="/contact/">Contact</Link></div>
          <div><h4>Students</h4><Link href="/courses/">Courses</Link><Link href="/study-materials/">Study materials</Link><Link href="/guides/">Study guides</Link><Link href="/practice/">Practice questions</Link><Link href="/mock-tests/">Mock tests</Link><Link href="/students/#internships">Internships</Link><Link href="/login/">Student login</Link></div>
          <div><h4>Contact</h4><a href={`tel:${site.phone}`} data-ev="click_call">Call</a><a href={waLink()} data-ev="click_whatsapp" rel="noopener">WhatsApp</a><a href={`mailto:${site.email}`}>{site.email}</a><Link href="/contact/">Send an enquiry</Link></div>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} {site.name}. HSR Layout, Bengaluru.</span>
          <span style={{ display: "flex", gap: 24 }}><Link href="/privacy/">Privacy policy</Link><Link href="/terms/">Terms</Link></span>
        </div>
      </div>
    </footer>
  );
}
