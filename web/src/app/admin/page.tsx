import type { Metadata } from "next";
import { AdminLeads } from "@/components/AdminLeads";
export const metadata: Metadata = { title: "Leads dashboard", robots: { index: false, follow: false } };
export default function Admin() {
  return (
    <section className="page"><div className="w">
      <h1 style={{ marginBottom: 24 }}>Leads</h1>
      <p className="mut" style={{ marginBottom: 72, maxWidth: "36em" }}>Every enquiry from the website, with the page it came from and its source. Update the status as you call people back.</p>
      <AdminLeads />
    </div></section>
  );
}
