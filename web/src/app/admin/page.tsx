import type { Metadata } from "next";
import { AdminLeads } from "@/components/AdminLeads";
import { fact } from "@/lib/facts";
export const metadata: Metadata = { title: "Leads dashboard", robots: { index: false, follow: false } };
export default function Admin() {
  const target = fact("replyPromise");
  return (
    <section className="page"><div className="w">
      <h1 style={{ marginBottom: 24 }}>Leads</h1>
      <p className="mut" style={{ marginBottom: 56, maxWidth: "36em" }}>Every enquiry from the website, newest first. {target && <>The site promises a reply {target}. </>}Update the status as you call people back.</p>
      <AdminLeads replyTarget={target} />
    </div></section>
  );
}
