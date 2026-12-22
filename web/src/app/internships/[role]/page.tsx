import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/PageHead";
import { Contact } from "@/components/Contact";
import { JsonLd } from "@/components/Text";
import { fmtDate } from "@/components/Rich";
import { DESC_MAX, TITLE_MAX, fit, plural, rupees } from "@/components/studentText";
import { fact } from "@/lib/facts";
import { openRoles, roles } from "@/lib/internships";
import { pageMeta } from "@/lib/meta";
import { addressLine } from "@/site";
import { CLOSED, checkRole, jobPosting } from "../data";
import { FactsTable } from "../FactsTable";

type P = { params: Promise<{ role: string }> };
export const dynamicParams = false;
// A static export fails on a dynamic route with no pages, so with no roles listed one plain "closed" page is built.
// Closed roles keep their address, so old links explain themselves instead of ending on a 404.
export const generateStaticParams = () => (roles.length ? roles.map((r) => ({ role: checkRole(r).slug })) : [{ role: CLOSED }]);
const isOpen = (slug: string) => openRoles.find((r) => r.slug === slug);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { role } = await params;
  const r = isOpen(role);
  if (!r) return pageMeta({ title: "This role is closed", description: "This internship role at Anzeyl Solutions is closed. See the internships page for open roles and how to get ready for the next one.", path: `/internships/${role}/`, noindex: true });
  const where = r.remote ? "online" : `in ${r.location}`;
  return pageMeta({
    title: fit([`${r.title} internship in Bengaluru`, `${r.title} internship`, r.title], TITLE_MAX),
    description: fit([`${r.title} internship at Anzeyl Solutions, ${where}. Stipend, hours, tasks and selection steps are all stated. Apply by ${fmtDate(r.validThrough)}.`, `${r.title} internship at Anzeyl Solutions. Stipend, hours, tasks and selection steps are all stated before you apply.`], DESC_MAX),
    path: `/internships/${r.slug}/`,
  });
}

export default async function RolePage({ params }: P) {
  const { role } = await params;
  const listed = roles.find((r) => r.slug === role);
  if (!listed && role !== CLOSED) notFound();
  const r = isOpen(role);
  const crumbs = (name: string): [string, string][] => [["Internships", "/internships/"], [name, `/internships/${role}/`]];

  if (!r) return (
    <>
      <PageHead title="This role is closed" sub={listed ? `We are no longer taking applications for ${listed.title}.` : "We are no longer taking applications for this role."} crumbs={crumbs(listed?.title ?? "Closed role")} />
      <section className="page"><div className="w"><p className="qacts"><Link className="btn pri" href="/internships/">See internships</Link><Link className="btn gh" href="/tools/internship-readiness/">Check if you&apos;re ready</Link></p></div></section>
    </>
  );

  const reply = fact("replyPromise");
  const rows: [string, string][] = [
    ["Fee to apply", "No fee"],
    ["Fee to join", rupees(r.feeToJoin, "No fee")],
    ["Stipend", r.stipend],
    ["Length", plural(r.durationWeeks, "week")],
    ["Hours a week", r.hoursPerWeek],
    ["Where", r.remote ? "Online" : r.location],
    ["Places", String(r.places)],
    ["Apply by", fmtDate(r.validThrough)],
    ...(r.mentor ? [["Mentor", r.mentor] as [string, string]] : []),
  ];
  return (
    <>
      <PageHead title={`${r.title} internship`} sub={`Posted ${fmtDate(r.datePosted)}. Apply by ${fmtDate(r.validThrough)}. You do not need an account.`} crumbs={crumbs(r.title)} />
      <section className="page"><div className="w two-col">
        <div className="stackx">
          <section aria-labelledby="ro-facts"><h2 className="sechead" id="ro-facts">The facts first</h2><FactsTable rows={rows} label={`${r.title} internship facts`} /></section>
          <section className="prose" aria-labelledby="ro-do"><h2 id="ro-do">What you will do</h2><ul>{r.tasks.map((t) => <li key={t}>{t}</li>)}</ul></section>
          <section className="prose" aria-labelledby="ro-sk"><h2 id="ro-sk">Skills you need</h2><ul>{r.skills.map((t) => <li key={t}>{t}</li>)}</ul></section>
          <section className="prose" aria-labelledby="ro-se"><h2 id="ro-se">How selection works</h2><ol className="steps-l">{r.selection.map((t) => <li key={t}>{t}</li>)}</ol></section>
        </div>
        <aside className="side" aria-label="Apply">
          <h2>Apply for this role</h2>
          <p className="mut">{r.remote ? "Send the form with a link to one project." : `Send the form with a link to one project. The office is at ${addressLine}.`}</p>
          <a className="btn or" href="#contact">Go to the form</a>
          <Link className="btn gh" href="/tools/internship-readiness/">Check if you&apos;re ready</Link>
          <Link className="mut tapl" href="/internships/">Check us before you apply</Link>
        </aside>
      </div></section>
      <Contact variant="student" area="An internship" topic={r.title} heading={`Apply: ${r.title}.`} lead={`Tell us your year and share a link to one project.${reply ? ` We reply ${reply}.` : ""}`} />
      {r.feeToJoin === 0 && <JsonLd data={jobPosting(r)} />}
    </>
  );
}
