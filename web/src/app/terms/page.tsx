import type { Metadata } from "next";
import { PageHead } from "@/components/PageHead";
import { site } from "@/site";
export const metadata: Metadata = { title: "Terms of use", description: "The terms for using the Anzeyl Solutions website and learning portal: student accounts, study materials, practice questions, mock tests and enquiries.", alternates: { canonical: "/terms/" } };
export default function Terms() {
  return (
    <>
      <PageHead title="Terms of use" sub="Last updated 21 December 2026." crumbs={[["Terms", "/terms/"]]} sample="Draft for Anzeyl to review with its legal adviser" />
      <section className="page"><div className="w"><article className="prose">
        <p>By using this website and the {site.name} learning portal you agree to these terms.</p>
        <h2>Your account</h2>
        <p>Keep your password private and tell us if you think someone else has used your account. One account per person. We may suspend accounts used to abuse the site, for example automated sign-ups or attempts to break the mock tests.</p>
        <h2>Learning content</h2>
        <p>Study materials, practice questions and mock tests are for your personal learning. Please do not copy or republish them. Mock test scores are practice results, not certificates, unless we tell you otherwise in writing.</p>
        <h2>Courses and internships</h2>
        <p>Course fees, batch dates and internship selection are confirmed separately in writing. Information on this site may change.</p>
        <h2>Liability</h2>
        <p>We work to keep the site available and accurate, but provide it as is. To the extent the law allows, we are not liable for indirect losses from using it.</p>
        <h2>Law</h2>
        <p>These terms are governed by the laws of India, with courts in Bengaluru having jurisdiction.</p>
        <h2>Contact</h2>
        <p><a href={`mailto:${site.email}`}>{site.email}</a></p>
      </article></div></section>
    </>
  );
}
