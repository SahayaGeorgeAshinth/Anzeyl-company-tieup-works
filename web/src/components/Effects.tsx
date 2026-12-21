"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureSource, track } from "@/lib/visitor";

// Page-wide progressive enhancements from the v14 preview. Everything still reads fine without JS.
export function Effects() {
  const path = usePathname();
  useEffect(() => {
    captureSource();
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hover = matchMedia("(hover:hover)").matches;
    const offs: (() => void)[] = [];

    // GA4 events for call and WhatsApp taps anywhere on the page.
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element)?.closest?.("[data-ev]");
      if (a) track(a.getAttribute("data-ev")!, { page: location.pathname });
    };
    document.addEventListener("click", onClick);
    offs.push(() => document.removeEventListener("click", onClick));

    // Reveal bars when seen.
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.12 });
    document.querySelectorAll(".rv").forEach((el) => io.observe(el));
    offs.push(() => io.disconnect());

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
  return null;
}
