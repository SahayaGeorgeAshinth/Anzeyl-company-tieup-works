import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { BriefBuilder } from "@/components/BriefBuilder";
import { CopyBlock } from "@/components/CopyBlock";
import { pageMeta } from "@/lib/meta";
import { STEPS, VENDOR_QUESTIONS } from "@/lib/brief";
import "../../styles/tools.css";

const path = "/tools/project-brief/";
export const metadata = pageMeta({
  title: "Free Software Project Brief Builder", path,
  description: "Answer six short questions and get a one-page software brief you can copy, print and send to any vendor, plus ten questions to ask before you pay.",
});

export default function Page() {
  return (
    <>
      <PageHead title="Write a clear software brief in five minutes" sub="Six short questions. You get a one-page brief to send to any vendor, not only us. No phone number asked." crumbs={[["Project brief builder", path]]} />
      <section className="page tl-page"><div className="w">
        <BriefBuilder />
        <div className="prose tl-notes">
          <div className="bf-vendor">
            <h2>Questions to ask any vendor</h2>
            <p>Send these with your brief. Ask every vendor the same ones, so you can compare the answers.</p>
            <CopyBlock label="Ten questions" text={VENDOR_QUESTIONS.map((q, i) => `${i + 1}. ${q}`).join("\n")} />
          </div>
          <div className="noprint">
            <h2>What goes in a good brief</h2>
            <p>A vendor needs to understand the work before the software. These six questions cover that:</p>
            <ol>{STEPS.map((s) => <li key={s.key}><strong>{s.q}</strong> {s.help}</li>)}</ol>
            <p>Leave out screen designs and technical choices for now. If you name a solution too early, vendors will price that and may not tell you about a simpler one.</p>
            <p>Planning something for WhatsApp? <Link href="/tools/whatsapp-cost-calculator/">Work out the monthly message cost</Link>. Not sure what kind of software you need? <Link href="/services/">See the problems we work on</Link>.</p>
          </div>
        </div>
      </div></section>
    </>
  );
}
