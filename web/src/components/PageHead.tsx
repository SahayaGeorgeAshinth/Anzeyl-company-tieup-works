import type { ReactNode } from "react";
import Link from "next/link";
import { JsonLd } from "./Text";
import { site } from "@/site";

export function PageHead({ title, sub, crumbs = [], children }: { title: string; sub?: string; crumbs?: [string, string][]; children?: ReactNode }) {
  const all: [string, string][] = [["Home", "/"], ...crumbs];
  return (
    <section className="phead">
      <div className="w">
        <div role="navigation" aria-label="Breadcrumb"><ol className="crumbs">
          {all.map(([n, h], i) => <li key={h}>{i === all.length - 1 ? <span aria-current="page">{n}</span> : <Link href={h}>{n}</Link>}</li>)}
        </ol></div>
        <h1>{title}</h1>
        {sub && <p className="sub">{sub}</p>}
        {children}
      </div>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: all.map(([name, h], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${site.url}${h}` })) }} />
    </section>
  );
}
