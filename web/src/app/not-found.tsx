import Link from "next/link";
import type { Metadata } from "next";
export const metadata: Metadata = { title: "Page not found", robots: { index: false, follow: true } };
export default function NotFound() {
  return (
    <section className="auth"><div className="formcard" style={{ textAlign: "center" }}>
      <h1>That page isn&apos;t here.</h1>
      <p className="mut">It may have moved when we rebuilt the site.</p>
      <Link className="btn pri" href="/">Go to the home page</Link>
      <Link className="btn gh" href="/courses/">See courses</Link>
    </div></section>
  );
}
