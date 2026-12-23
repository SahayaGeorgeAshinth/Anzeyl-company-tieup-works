import Link from "next/link";
import { PageHead } from "@/components/PageHead";
import { Contact } from "@/components/Contact";
import { fact } from "@/lib/facts";
import { courses } from "@/lib/content";
import { pageMeta } from "@/lib/meta";

const path = "/work/learning-portal/";
export const metadata = pageMeta({
  title: "How We Built the Anzeyl Learning Portal", path,
  description: "A build story of our own product: practice questions, server-scored mock tests and dashboards, with the design choices, limits and what was hard.",
});

// Every line here can be checked by opening the portal or reading its code. Add nothing about users, results or uptime.
export default function LearningPortal() {
  const reply = fact("replyPromise");
  const questions = courses.reduce((n, c) => n + c.practice.length + c.mock.questions.length, 0);
  const test = courses[0]!.mock, practice = courses[0]!;
  return (
    <>
      <PageHead title="How we built the Anzeyl Learning Portal" sub="This is our own product, not a client project. You can open every part of it today without an account." crumbs={[["Our work", path]]}>
        <div className="ctas"><Link className="btn or" href={`/mock-tests/${test.slug}/`}>Try a mock test</Link><Link className="btn gh" href={`/practice/${practice.slug}/`}>Try practice questions</Link></div>
      </PageHead>
      <section className="page"><div className="w two-col">
        <article className="prose">
          <h2 style={{ marginTop: 0 }}>The problem</h2>
          <p>Notes in one app, question papers in another and marks in a sheet make it hard for a student to see where they stand. We wanted lessons, practice and timed tests in one place, on whatever phone the student has. We built this portal for our own students.</p>
          <h2>What it does</h2>
          <ul>
            <li>{courses.length} courses with lessons that open on any phone.</li>
            <li>{questions} questions in total. Each one comes with the reason for the right answer.</li>
            <li>Timed mock tests that our server marks.</li>
            <li>A dashboard that shows practice and test scores, for students who make an account.</li>
          </ul>
          <h2>Choices we made, and why</h2>
          <h3>Test answers never reach the page</h3>
          <p>A test is worth little if the answers are hidden in the page, because anyone can read a page&apos;s code. So the answers to mock tests stay on our server. Your browser sends what you picked, and the score and reasons come back. Our build stops if an answer is found in the public files.</p>
          <h3>Practice works the other way round</h3>
          <p>Practice is for learning, so the reason shows as soon as you check an answer. Those answers are in the page on purpose. It also means practice keeps working when the connection is slow.</p>
          <h3>Try first, sign up later</h3>
          <p>You can take a full test and see your score without an account. You need one only to save the score. If you sign up straight after a test, that test is saved too.</p>
          <h3>Small phones first</h3>
          <p>We check pages at 320 pixels wide, which is about the smallest phone still in use. Buttons are big enough for a thumb, everything works from a keyboard, and moving parts stop if your phone is set to reduce motion.</p>
          <h2>What went wrong</h2>
          <ul>
            <li><b>Time ran out while the internet was down.</b> The first version kept trying to send the test again and again. Now the answers are locked and kept on your phone, and you send them when you are back online.</li>
            <li><b>Practice marked answers too early.</b> People who use the arrow keys had the first option marked before they had chosen. We added a &quot;Check answer&quot; button.</li>
            <li><b>A whole class shares one connection.</b> Our limit on repeated sign-ups would have blocked a classroom. We raised the limits and now count failed logins, not all of them.</li>
          </ul>
          <h2>What it does not do yet</h2>
          <ul>
            <li>No screens for teachers to add questions. We add them ourselves.</li>
            <li>No live classes, video lessons or payments.</li>
            <li>No certificates. A test score here is only a practice result.</li>
            <li>English only.</li>
          </ul>
          <h2>What this means for your project</h2>
          <p>Accounts, scoring, dashboards and forms are the same parts many business systems need. If you want to know how we work, use the portal for ten minutes and note anything that annoys you. Then ask us about it.</p>
        </article>
        <aside className="side" aria-label="Try the portal">
          <h2>Try to break it</h2>
          <p className="mut">Reload the page halfway through a test, or press Back and return. Your answers should still be there, and the clock should not have stopped.</p>
          <Link className="btn pri" href={`/mock-tests/${test.slug}/`}>Start a mock test</Link>
          <Link className="btn gh" href="/services/custom-software/">Custom software</Link>
        </aside>
      </div></section>
      <Contact heading="Need something like this for your institute?" lead={`Tell us how you teach and test today.${reply ? ` We reply ${reply}.` : ""}`} area="Custom software" topic="Learning portal" />
    </>
  );
}
