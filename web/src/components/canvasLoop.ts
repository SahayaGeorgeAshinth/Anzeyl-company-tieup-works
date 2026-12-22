"use client";

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number, time: number, dt: number) => void;

// Prepare the particle field as it approaches the viewport, after the initial page render.
export function nearCanvas(canvas: HTMLCanvasElement, start: () => () => void) {
  let stop: (() => void) | undefined;
  const io = new IntersectionObserver(entries => {
    if (!stop && entries.some(entry => entry.isIntersecting)) {
      io.disconnect();
      stop = start();
    }
  }, { rootMargin: "280px 0px" });
  io.observe(canvas);
  return () => { io.disconnect(); stop?.(); };
}

export function canvasLoop(cv: HTMLCanvasElement, draw: Draw): () => void {
  const ctx = cv.getContext("2d");
  if (!ctx) return () => {};
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let w = 0, h = 0, time = 0, last = 0, frame = 0, visible = false;
  const tick = (now: number) => {
    frame = 0;
    if (!visible || document.hidden || !w || !h) return;
    // Use CSS pixels for physics. Bound the backing store even on large Retina screens.
    const dpr = Math.min(devicePixelRatio || 1, 1.75, Math.sqrt(950000 / (w * h)));
    const width = Math.round(w * dpr), height = Math.round(h * dpr);
    if (cv.width !== width || cv.height !== height) {
      cv.width = width;
      cv.height = height;
      ctx.setTransform(width / w, 0, 0, height / h, 0, 0);
    }
    const dt = last ? Math.min(0.04, Math.max(0, now - last) / 1000) : 0;
    last = now;
    time += dt;
    draw(ctx, w, h, time, dt);
    if (!reduce.matches) frame = requestAnimationFrame(tick);
  };
  const sync = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = last = 0;
    if (visible && !document.hidden && w && h) frame = requestAnimationFrame(tick);
  };
  const size = new ResizeObserver(entries => {
    const rect = entries[0]?.contentRect;
    if (!rect || (w === rect.width && h === rect.height)) return;
    w = rect.width;
    h = rect.height;
    sync();
  });
  const io = new IntersectionObserver(entries => {
    visible = !!entries.at(-1)?.isIntersecting;
    sync();
  });
  size.observe(cv);
  io.observe(cv);
  reduce.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    io.disconnect();
    reduce.removeEventListener("change", sync);
    document.removeEventListener("visibilitychange", sync);
  };
}
