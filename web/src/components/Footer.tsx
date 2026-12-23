import Link from "next/link";
import { Logo } from "./Logo";
import { fact, has } from "@/lib/facts";
import { isLive } from "@/lib/guides";
import { services } from "@/lib/services";
import { site, waLink } from "@/site";

const STUDENTS: [string, string][] = [
  ["Courses", "/courses/"], ["Study guides", "/guides/"], ["Study materials", "/study-materials/"], ["Practice questions", "/practice/"],
  ["Mock tests", "/mock-tests/"], ["Internships", "/internships/"], ["Internship readiness check", "/tools/internship-readiness/"], ["Student login", "/login/"],
];
const BUSINESS: [string, string][] = [
  ["Our work", "/work/learning-portal/"], ["Business guides", "/business-guides/"], ["Project brief builder", "/tools/project-brief/"], ["WhatsApp cost calculator", "/tools/whatsapp-cost-calculator/"],
];
const Group = ({ title, links, children }: { title: string; links: [string, string][]; children?: React.ReactNode }) => (
  <div><h2>{title}</h2><ul>{links.map(([n, h]) => <li key={h}><Link href={h}>{n}</Link></li>)}{children}</ul></div>
);

export function Footer() {
  const founders = fact<string[]>("founders");
  return (
    <footer>
      <div className="w">
        <div className="fgrid">
          <div>
            <Link className="logo" href="/" aria-label="Anzeyl home"><Logo light />anzeyl</Link>
            <p>AI software for every business problem. Tell us the problem, we&apos;ll build the AI.</p>
            <p>{founders && <>Founded by {founders.join(" and ")}. </>}{has("udyamRegistered") && "Udyam-registered, "}HSR Layout, Bengaluru.</p>
          </div>
          <Group title="Services" links={[["All services", "/services/"], ...services.map((s): [string, string] => [s.name, `/services/${s.slug}/`])]} />
          <Group title="Students" links={STUDENTS} />
          <Group title="For business" links={BUSINESS.filter(([, h]) => isLive(h))} />
          <Group title="About and contact" links={[["About us", "/about/"], ["How we make guides", "/how-we-make-guides/"], ["Send an enquiry", "/contact/"]]}>
            <li><a href={`tel:${site.phone}`} data-ev="click_call">Call us</a></li>
            <li><a href={waLink()} data-ev="click_whatsapp" data-wa-page="" rel="noopener">WhatsApp us</a></li>
            <li><a href={`mailto:${site.email}`}>Email us</a></li>
          </Group>
        </div>
        <div className="legal">
          <span>© {new Date().getFullYear()} {site.name}. HSR Layout, Bengaluru.</span>
          <div><Link href="/privacy/">Privacy policy</Link><Link href="/terms/">Terms</Link></div>
        </div>
      </div>
    </footer>
  );
}
