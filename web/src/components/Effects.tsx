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

    // Counts call and WhatsApp taps anywhere on the page. The footer's WhatsApp link gets this page's text,
    // worked out on every tap because the footer stays while the pages change.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element)?.closest?.("[data-ev]");
      if (!a) return;
      if (a.hasAttribute("data-wa-page")) a.setAttribute("href", waLink(waText(location.pathname)));
      track(a.getAttribute("data-ev")!, { page: location.pathname });
    };
    document.addEventListener("click", onClick);
    offs.push(() => document.removeEventListener("click", onClick));

    // Reveal bars when seen.
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
    offs.push(() => io.disconnect());

    // Reveal once, independently of scroll speed. Never hide content already in the viewport.
    if (!RM) {
      const sel = ".shead h2,.shead p,.band h2,.connect h2,.statement,.gridx>*,.bento .card,.rows div,.courses a,.step,.steps,.wave,.faq details";
      const ro = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("seen"); ro.unobserve(e.target); } }), { threshold: 0, rootMargin: "0px 0px 36px 0px" });
      const targets = Array.from(document.querySelectorAll(sel));
      const onscreen = targets.filter(el => el.getBoundingClientRect().top < innerHeight);
      onscreen.forEach(el => el.classList.add("seen"));
      document.documentElement.classList.add("io");
      targets.forEach(el => { if (!el.classList.contains("seen")) ro.observe(el); });
      offs.push(() => { ro.disconnect(); document.documentElement.classList.remove("io"); });
    }

    // Count-up numbers.
    document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
      const to = Number(el.dataset.count);
      if (RM) { el.textContent = `${to}%`; return; }
      const o = new IntersectionObserver((es) => {
        if (!es[0]?.isIntersecting) return;
        o.disconnect();
        const t0 = performance.now();
        let id = 0;
        const f = (n: number) => {
          const p = Math.min((n - t0) / 900, 1);
          const text = `${Math.round(to * (1 - Math.pow(1 - p, 3)))}%`;
          if (text !== el.textContent) el.textContent = text;
          if (p < 1) id = requestAnimationFrame(f);
        };
        id = requestAnimationFrame(f);
        offs.push(() => cancelAnimationFrame(id));
      }, { threshold: 0.5 });
      o.observe(el);
      offs.push(() => o.disconnect());
    });

    if (hover && !RM) {
      // Glow that follows the pointer on dark tiles.
      document.querySelectorAll<HTMLElement>(".card.dk,.chat").forEach((el) => {
        let frame = 0, x = 0, y = 0;
        const m = (e: PointerEvent) => {
          x = e.clientX; y = e.clientY;
          if (!frame) frame = requestAnimationFrame(() => {
            frame = 0;
            const r = el.getBoundingClientRect();
            el.style.setProperty("--x", `${x - r.left}px`);
            el.style.setProperty("--y", `${y - r.top}px`);
          });
        };
        el.addEventListener("pointermove", m, { passive: true });
        offs.push(() => { cancelAnimationFrame(frame); el.removeEventListener("pointermove", m); });
      });
      // The hero orb leans toward the pointer.
      const m = (e: PointerEvent) => { const w = window as unknown as { __px: number; __py: number }; w.__px = e.clientX / innerWidth - 0.5; w.__py = e.clientY / innerHeight - 0.5; };
      addEventListener("pointermove", m, { passive: true });
      offs.push(() => removeEventListener("pointermove", m));
    }
    return () => offs.forEach((f) => f());
  }, [path]);
  return site.gaId ? <AnalyticsChoice /> : null;
}
