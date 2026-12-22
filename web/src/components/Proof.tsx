import Link from "next/link";
import { fact, has } from "@/lib/facts";

/** What a buyer can check about a new company. The same block on every business page. */
export function Proof() {
  const number = fact("udyamNumber"), founders = fact<string[]>("founders");
  return (
    <section className="proof" aria-labelledby="proof-h">
      <h2 id="proof-h">We are new. Check us first.</h2>
      <p>We are a small, new team, so we do not have client case studies to show yet. You can check these instead:</p>
      <ul>
        <li><Link href="/work/learning-portal/">The learning portal we built and run</Link></li>
        {has("udyamRegistered") && <li><Link href="/about/#check">Our Udyam registration{number ? `, ${number}` : ""}</Link></li>}
        <li><Link href="/contact/#find">Our address in HSR Layout</Link></li>
        {founders && <li><Link href="/about/#people">The people who run the company</Link></li>}
      </ul>
    </section>
  );
}
