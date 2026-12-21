"use client";
// Runs a canvas draw loop only while the canvas is on screen and the tab is visible.
export type Draw = (c: CanvasRenderingContext2D, w: number, h: number, t: number) => void;
export function canvasLoop(cv: HTMLCanvasElement, draw: Draw): () => void {
  const ctx = cv.getContext("2d");
  if (!ctx) return () => {};
  const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w = 0, h = 0, seen = false, raf = 0, rt = 0;
  const t0 = performance.now();
  const size = () => {
    const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio ?? 1, 2);
    w = r.width; h = r.height; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    ctx.setTransform(d, 0, 0, d, 0, 0); draw(ctx, w, h, (performance.now() - t0) / 1000);
  };
  const onResize = () => { clearTimeout(rt); rt = window.setTimeout(size, 150); };
  size();
  addEventListener("resize", onResize, { passive: true });
  const run = () => seen && !document.hidden && !RM;
  const tick = (now: number) => { draw(ctx, w, h, (now - t0) / 1000); if (run()) raf = requestAnimationFrame(tick); };
  const sync = () => { cancelAnimationFrame(raf); if (run()) raf = requestAnimationFrame(tick); };
  const io = new IntersectionObserver((es) => { seen = !!es[0]?.isIntersecting; sync(); });
  io.observe(cv);
  document.addEventListener("visibilitychange", sync);
  return () => { cancelAnimationFrame(raf); io.disconnect(); removeEventListener("resize", onResize); document.removeEventListener("visibilitychange", sync); clearTimeout(rt); };
}
