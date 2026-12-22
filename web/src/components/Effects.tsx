"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureSource, track } from "@/lib/visitor";
import { waText } from "@/lib/leadContext";
import { site, waLink } from "@/site";
import { AnalyticsChoice } from "./AnalyticsChoice";

// Page-wide progressive enhancements from the v14 preview. Everything still reads fine without JS.
export function Effects() {
  const path = usePathname();
  useEffect(() => {
    captureSource();
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hover = matchMedia("(hover:hover)").matches;
    const offs: (() => void)[] = [];

    // Counts call and WhatsApp taps anywhere on the page. A WhatsApp link with no text (the footer's) gets this page's.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element)?.closest?.("[data-ev]");
      if (!a) return;
      if (a.getAttribute("href") === waLink()) a.setAttribute("href", waLink(waText(location.pathname)));
      track(a.getAttribute("data-ev")!, { page: location.pathname });
    };
    document.addEventListener("click", onClick);
    offs.push(() => document.removeEventListener("click", onClick));

    // Reveal bars when seen.
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
    offs.push(() => io.disconnect());

    // Scroll animations: CSS scroll-driven animations (animation-timeline: view()) only run in recent
    // Chrome, Edge and Safari. Elsewhere (Firefox, older Safari) none of the section animations played.
    // Fallback: reveal the same elements with transitions when they scroll into view.
    if (!RM && !CSS.supports("animation-timeline: view()")) {
      document.documentElement.classList.add("io");
      const sel = ".shead h2,.shead p,.band h2,.connect h2,.statement,.gridx>*,.bento .card,.rows div,.courses a,.step,.steps,.wave,.faq details";
      const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); ro.unobserve(e.target); } }), { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
      document.querySelectorAll(sel).forEach((el) => ro.observe(el));
      offs.push(() => ro.disconnect());
    }

    // Count-up numbers.
    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const to = Number(el.dataset.count);
      if (RM) { el.textContent = `${to}%`; return; }
      const o = new IntersectionObserver((es) => {
        if (!es[0]?.isIntersecting) return;
        o.disconnect();
        const t0 = performance.now();
        const f = (n: number) => { const p = Math.min((n - t0) / 1200, 1); el.textContent = `${Math.round(to * (1 - Math.pow(1 - p, 3)))}%`; if (p < 1) requestAnimationFrame(f); };
        requestAnimationFrame(f);
      }, { threshold: 0.5 });
      o.observe(el);
      offs.push(() => o.disconnect());
    });

    if (hover) {
      // Glow that follows the pointer on dark tiles.
      document.querySelectorAll<HTMLElement>(".card.dk,.chat").forEach((el) => {
        const m = (e: PointerEvent) => { const r = el.getBoundingClientRect(); el.style.setProperty("--x", `${e.clientX - r.left}px`); el.style.setProperty("--y", `${e.clientY - r.top}px`); };
        el.addEventListener("pointermove", m, { passive: true });
        offs.push(() => el.removeEventListener("pointermove", m));
      });
      // The hero orb leans toward the pointer.
      if (!RM) {
        const m = (e: PointerEvent) => { const w = window as unknown as { __px: number; __py: number }; w.__px = e.clientX / innerWidth - 0.5; w.__py = e.clientY / innerHeight - 0.5; };
        addEventListener("pointermove", m, { passive: true });
        offs.push(() => removeEventListener("pointermove", m));
      }
    }
    return () => offs.forEach((f) => f());
  }, [path]);
  return site.gaId ? <AnalyticsChoice /> : null;
}
