import Link from "next/link";
import { Fragment } from "react";

// Renders plain text with inline [text](/path/) links as Next links (internal) or plain anchors (external).
export function Rich({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\))/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(p);
        if (!m) return <Fragment key={i}>{p}</Fragment>;
        const [, label, href] = m;
        return href!.startsWith("/") ? <Link key={i} href={href!}>{label}</Link> : <a key={i} href={href} rel="noopener">{label}</a>;
      })}
    </>
  );
}

export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const fmtDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
