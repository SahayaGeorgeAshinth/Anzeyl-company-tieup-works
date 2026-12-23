import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { isLive } from "@/lib/guides";

// Plain text with inline [text](/path/) links, **bold** and `code`, also inside each other. Links to articles that are not live yet show as words.
export function Rich({ text }: { text: string }) {
  return <>{text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|`[^`]+`)/g).map((p, i): ReactNode => {
    const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p);
    if (m) {
      const label = <Rich text={m[1]!} />, href = m[2]!;
      if (!href.startsWith("/")) return <a key={i} href={href} rel="noopener">{label}</a>;
      return isLive(href) ? <Link key={i} href={href}>{label}</Link> : <Fragment key={i}>{label}</Fragment>;
    }
    if (/^\*\*[^*]+\*\*$/.test(p)) return <strong key={i}><Rich text={p.slice(2, -2)} /></strong>;
    if (/^`[^`]+`$/.test(p)) return <code key={i}>{p.slice(1, -1)}</code>;
    return <Fragment key={i}>{p}</Fragment>;
  })}</>;
}
/** The same text without markup, for JSON-LD. */
export const plain = (s: string) => s.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*([^*]+)\*\*/g, "$1").replace(/`([^`]+)`/g, "$1");

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
