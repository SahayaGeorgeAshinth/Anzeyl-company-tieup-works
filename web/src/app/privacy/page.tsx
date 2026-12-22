import { PageHead } from "@/components/PageHead";
import { AnalyticsChoice } from "@/components/AnalyticsChoice";
import { pageMeta } from "@/lib/meta";
import { addressLine, site } from "@/site";

export const metadata = pageMeta({ title: "Privacy policy", path: "/privacy/", description: "What personal data Anzeyl Solutions collects through enquiries and student accounts, why we need it, and how to see, correct or delete yours." });

// Keep this in step with the code: api/src/validate.ts (what a lead holds), api/src/app.ts (limits, emails, counters),
// api/src/dynamo.ts and infra/api.tf (how long counters, logs and backups last),
// and every localStorage or sessionStorage key in web/src.
export default function Privacy() {
  return (
    <>
      <PageHead title="Privacy policy" sub="Last updated 22 December 2026." crumbs={[["Privacy policy", "/privacy/"]]} />
      <section className="page"><div className="w"><article className="prose">
        <p>{site.name} (&quot;we&quot;, &quot;us&quot;) runs this website. This policy explains what personal data we collect, why, and the choices you have under India&apos;s Digital Personal Data Protection Act, 2023.</p>
        <h2>What we collect</h2>
        <h3>When you send an enquiry</h3>
        <ul>
          <li>Your name, and a phone number or email address so we can reply.</li>
          <li>What you are asking about, your message, and your company if you give it.</li>
          <li>The page you sent it from, and how you reached the site, for example a Google search or a link with a campaign name.</li>
          <li>Your answers to the optional questions after you send, such as your year of study, city, college, budget, start date or a good time to call. You can skip all of them.</li>
          <li>If you tick the box for later messages: that you agreed, when, and the exact words you agreed to.</li>
        </ul>
        <h3>When you make a student account</h3>
        <ul>
          <li>Your name, email address and, if you give it, your mobile number.</li>
          <li>Your password in a scrambled (hashed) form. We can&apos;t read it.</li>
          <li>Your practice totals, and your mock test scores with their dates. You can use practice and mock tests without an account, and then we save neither.</li>
        </ul>
        <h3>When you use the site</h3>
        <ul>
          <li><b>Daily totals.</b> We count how many times people tap Call or WhatsApp, start or send a form, or use a tool, by page and by where visitors came from. These are only totals. They hold no names, numbers or addresses, and are deleted after about 13 months.</li>
          <li><b>Limits against abuse.</b> To stop repeated attempts we keep a scrambled code made from your internet address, phone number or email address. It is deleted within a few days. We don&apos;t store your internet address with your enquiry.</li>
          {site.gaId && <li><b>Google Analytics, only if you allow it.</b> If you say yes, Google sets cookies and receives the pages you view, what you tap, and details of your device and rough location. If you say no, or don&apos;t answer, it is not loaded.</li>}
        </ul>
        {site.gaId && <><h2>Your choice about Google Analytics</h2><AnalyticsChoice inline /></>}
        <h2>What stays on your own device</h2>
        <ul>
          <li>Your first name, if you tick the box to be greeted by it. Tap &quot;Not you?&quot; to remove it.</li>
          <li>A mock test you are taking, your readiness check answers, a project brief you are writing, text on its way to the enquiry form, and how you reached the site. These are cleared when you close the tab.</li>
          <li>Whether you are logged in{site.gaId ? ", and your answer about Google Analytics" : ""}. A login uses one cookie that lasts 7 days.</li>
        </ul>
        <h2>Why we use it</h2>
        <p>To reply to your enquiry, run your student account, show your progress, keep the site secure and see which pages help visitors. We send news about internships, courses or guides only if you ticked the box for it, and you can stop it at any time. We don&apos;t sell your data.</p>
        <h2>Where it is kept, and who can see it</h2>
        <p>Enquiries and accounts are stored with Amazon Web Services in its Mumbai region. New enquiries are also emailed to our team. If you gave an email address, we may send you one message to confirm that your enquiry arrived. If you contact us on WhatsApp, WhatsApp&apos;s own privacy policy applies as well.</p>
        <p>We keep enquiries and accounts for as long as we need them to answer you or run your account, and we delete them when you ask. Backup copies are erased up to 35 days later. Our server&apos;s technical logs are kept for 30 days. They note that an enquiry arrived and what it was about, but not your name, number or email address.</p>
        <h2>Your rights</h2>
        <p>You can ask to see, correct or delete your data, or take back your consent, by writing to <a href={`mailto:${site.email}`}>{site.email}</a>. Tell us the phone number or email address you used, so we can find it. We reply within 30 days.</p>
        <h2>Contact</h2>
        <p>{site.name}, {addressLine}. Email <a href={`mailto:${site.email}`}>{site.email}</a>.</p>
      </article></div></section>
    </>
  );
}
