"use client";
import { usePathname } from "next/navigation";
import { waText } from "@/lib/leadContext";
import { site, waLink } from "@/site";
// Sticky Call and WhatsApp buttons on phones, on every page (plan: lead capture everywhere). The WhatsApp text says
// which page the chat came from. The 404 page is built once for every address, hence suppressHydrationWarning.
export function Dock() {
  const path = usePathname() ?? "/";
  if (path.startsWith("/admin")) return null; // the team's own page
  return (
    <div className="dock" role="complementary" aria-label="Quick contact">
      <a href={`tel:${site.phone}`} data-ev="click_call">Call us</a>
      <a href={waLink(waText(path))} data-ev="click_whatsapp" rel="noopener" suppressHydrationWarning>WhatsApp</a>
    </div>
  );
}
