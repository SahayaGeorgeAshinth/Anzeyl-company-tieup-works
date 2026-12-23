import Link from "next/link";
import { PageHead } from "./PageHead";
import { NO_GUIDE } from "@/lib/guides";

// A static export fails on a dynamic route with no pages, so while a side has no live articles one plain page is built.
export function NoGuides({ business }: { business?: boolean }) {
  const hub = business ? "/business-guides/" : "/guides/";
  return (
    <>
      <PageHead title="No guides here yet" sub="The first ones are being checked." crumbs={[[business ? "Business guides" : "Study guides", hub], ["Not here yet", `${hub}${NO_GUIDE}/`]]} />
      <section className="page"><div className="w"><NoGuidesLinks business={business} /></div></section>
    </>
  );
}
export function NoGuidesLinks({ business }: { business?: boolean }) {
  const links = business
    ? [["Work out what WhatsApp will cost you", "/tools/whatsapp-cost-calculator/"], ["Write a one-page software brief", "/tools/project-brief/"], ["See each service, with its costs and limits", "/services/"]]
    : [["Read the free lessons", "/study-materials/"], ["Try the practice questions", "/practice/"], ["Take a timed mock test", "/mock-tests/"]];
  return <><h2 className="sechead" style={{ marginBottom: 24 }}>Our first guides are still being checked. Try these until then.</h2><ul className="list">{links.map(([n, h]) => <li key={h}><Link href={h!}>{n}</Link></li>)}</ul></>;
}
