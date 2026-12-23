import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { ReadinessCheck } from "@/components/ReadinessCheck";
import { QUESTIONS, SELF, type ReadyTrack } from "@/components/readiness";
import { spread } from "@/components/studentText";
import { courses } from "@/lib/content";
import { getGuide, guidesFor, guidePath } from "@/lib/guides";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({
  title: "Internship Readiness Check for Students",
  description: "Answer a few questions on your track and your projects. See what is strong, what to work on and a free 4-week plan. No sign-up and no phone number.",
  path: "/tools/internship-readiness/",
});

const tracks: ReadyTrack[] = courses.map((c) => {
  const g = guidesFor(c.slug)[0];
  return {
    slug: c.slug, title: c.title, questions: spread(c.practice, QUESTIONS),
    lessons: c.lessons.map((l) => ({ title: l.title, href: `/study-materials/${c.slug}/${l.slug}/` })),
    practice: `/practice/${c.slug}/`, mock: `/mock-tests/${c.mock.slug}/`,
    guide: g ? { title: g.title, href: guidePath(g) } : null,
  };
});

export default function Readiness() {
  const guide = getGuide("how-to-get-an-internship");
  return (
    <>
      <PageHead title="Are you ready for an internship?" sub="Pick a track and answer a few honest questions. You get your strong areas, what to work on and a free plan, straight away." crumbs={[["Internships", "/internships/"], ["Readiness check", "/tools/internship-readiness/"]]} />
      <section className="page"><div className="w" style={{ maxWidth: 900, display: "grid", gap: 72 }}>
        <ReadinessCheck tracks={tracks} />
        <div className="prose">
          <h2 style={{ marginTop: 0 }}>What this check looks at</h2>
          <ul><li>Short questions from the free practice set for your track.</li>{SELF.map((s) => <li key={s.id}>{s.q}</li>)}</ul>
          <p>Nothing you answer here is sent to us. We never ask for your phone number to show the result.</p>
          <h2>Start with a practice set instead</h2>
          <ul className="list">{tracks.map((t) => <li key={t.slug}><Link href={t.practice}>{t.title}<small>Practice questions</small></Link></li>)}</ul>
          {guide && <p>Applying soon? Read <Link href={guidePath(guide)}>{guide.title}</Link>.</p>}
        </div>
      </div></section>
    </>
  );
}
