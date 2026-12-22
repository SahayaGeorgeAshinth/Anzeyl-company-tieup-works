import Link from "next/link";
import type { Metadata } from "next";
import { isLive } from "@/lib/guides";
import { waLink } from "@/site";

export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };

const GROUPS: { id: string; title: string; text: string; links: [string, string][] }[] = [
  { id: "nf-b", title: "For your business", text: "Chatbots, document AI, automation, custom software and websites.", links: [["See all services", "/services/"], ["Read the business guides", "/business-guides/"], ["Write a project brief", "/tools/project-brief/"], ["Send an enquiry", "/contact/"]] },
  { id: "nf-s", title: "For students", text: "Free practice, mock tests and guides, plus courses and internships.", links: [["See courses", "/courses/"], ["Read the study guides", "/guides/"], ["Take a mock test", "/mock-tests/"], ["See internships", "/internships/"]] },
];
// The id tells Nav that this is the shared 404 file (see Nav.tsx).
export default function NotFound() {
  return (
    <>
      <section className="phead" id="not-found"><div className="w">
        <h1>That page isn&apos;t here.</h1>
        <p className="sub">The address may be old or mistyped. Pick where you want to go, or <a href={waLink("Hi Anzeyl, a page on your website is missing.")} data-ev="click_whatsapp" rel="noopener">tell us on WhatsApp</a>.</p>
      </div></section>
      <section className="page"><div className="w nf">
        {GROUPS.map((g) => (
          <div className="card" key={g.id}>
            <h2 id={g.id}>{g.title}</h2>
            <p>{g.text}</p>
            <ul className="list" aria-labelledby={g.id}>{g.links.filter(([, h]) => isLive(h)).map(([n, h]) => <li key={h}><Link href={h}>{n}</Link></li>)}</ul>
          </div>
        ))}
        <p><Link className="btn gh" href="/">Go to the home page</Link></p>
      </div></section>
    </>
  );
}
