import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { site } from "@/site";
export const metadata: Metadata = { title: "Privacy policy", description: "How Anzeyl Solutions collects, uses and protects the personal data you share through enquiries and student accounts, and how to ask us to see or delete it.", alternates: { canonical: "/privacy/" } };
export default function Privacy() {
  return (
    <>
      <PageHead title="Privacy policy" sub="Last updated 21 December 2026." crumbs={[["Privacy policy", "/privacy/"]]} sample="Draft for Anzeyl to review with its legal adviser" />
      <section className="page"><div className="w"><article className="prose">
        <p>{site.name} (&quot;we&quot;, &quot;us&quot;) runs this website. This policy explains what personal data we collect, why, and the choices you have, in line with India&apos;s Digital Personal Data Protection Act, 2023.</p>
        <h2>What we collect</h2>
        <ul>
          <li><b>Enquiries:</b> your name, phone number and, if you give them, your email, company and a short description of your problem or interest. We also note the page you sent it from and how you found us (for example a Google search).</li>
          <li><b>Student accounts:</b> your name, email, optional mobile number, a scrambled (hashed) form of your password, your practice answers and mock test scores.</li>
          <li><b>Analytics:</b> if enabled, Google Analytics records anonymous usage such as pages viewed and buttons tapped.</li>
          <li><b>On your device only:</b> if you tick &quot;remember my first name&quot;, your first name is stored in your browser so the site can greet you. It is never sent to us. Tap &quot;Not you?&quot; to remove it.</li>
        </ul>
        <h2>Why we use it</h2>
        <p>To reply to your enquiry, run your student account and show your progress, keep the site secure (for example limiting repeated attempts), and understand which pages help visitors. We do not sell your data.</p>
        <h2>Where it is stored</h2>
        <p>Enquiries and accounts are stored on Amazon Web Services in the Mumbai region. Enquiry alerts are emailed to our team inbox. Data is kept for as long as needed to respond and run your account, and deleted on request.</p>
        <h2>Your rights</h2>
        <p>You can ask to see, correct or delete your data, or withdraw consent, by writing to <a href={`mailto:${site.email}`}>{site.email}</a>. We reply within 30 days.</p>
        <h2>Contact</h2>
        <p>{site.name}, {site.address.street}, {site.address.city}, {site.address.region} {site.address.postal}. Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </article></div></section>
    </>
  );
}
