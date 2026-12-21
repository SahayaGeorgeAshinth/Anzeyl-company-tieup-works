import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { Contact } from "@/components/Contact";
export const metadata: Metadata = { title: "Contact", description: "Call, WhatsApp or send an enquiry to Anzeyl Solutions, HSR Layout, Bengaluru. We reply the same working day.", alternates: { canonical: "/contact/" } };
export default function ContactPage() {
  return (
    <>
      <PageHead title="Tell us the problem." sub="Call, WhatsApp or send an enquiry. We reply the same working day." crumbs={[["Contact", "/contact/"]]} />
      <Contact heading="Let's talk." lead="Businesses: describe the problem in a line. Students: ask about a course or an internship." />
    </>
  );
}
