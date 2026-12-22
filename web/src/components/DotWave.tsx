"use client";
import { useEffect, useRef } from "react";
import { canvasLoop, nearCanvas } from "./canvasLoop";

// The dark section's sign-off: a rolling field of dots ("scattered data") that gathers into the Anzeyl mark,
// a white "A" with the orange swoosh, as the section scrolls into view, then breathes gently. Once formed it's
// interactive: dots scatter away from the cursor or finger and spring back, a tap or click sends a ripple
// through the mark, and a soft light sweeps across it every few seconds.
// Same outline as components/Logo.tsx (100 x 100 units).
const A_PATH = "M50.6 17.5 L89 80.5 L75.6 80.5 L50.2 37.5 L24.8 80.5 L11.4 80.5 Z";
const SWOOSH = "M10.6 84.4 C21 72 35.5 58.5 50.5 51.2 C63.5 45 78 39.5 93.8 34.6 C89.5 37.5 87 42.5 85.2 47 C75.5 51.5 62 58.5 48.4 69 C40.5 75 34.5 80.5 29.8 84.4 Z";

export function DotWave() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    return nearCanvas(cv, () => setupWave(cv));
  }, []);
  return <div className="wave" aria-hidden="true"><canvas ref={ref} className="dw" /></div>;
}

function setupWave(cv: HTMLCanvasElement) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 640px)").matches;
  const cols = compact ? 54 : 90, rows = compact ? 20 : 26, N = cols * rows;

  // Sample points inside the mark.
  const probe = document.createElement("canvas").getContext("2d")!;
  const A = new Path2D(A_PATH), S = new Path2D(SWOOSH);
  const marks: { x: number; y: number; sw: boolean }[] = [];
  for (let y = 14; y <= 88; y += 1.55) for (let x = 8; x <= 96; x += 1.55) {
    const sw = probe.isPointInPath(S, x, y);
    if (sw || probe.isPointInPath(A, x, y)) marks.push({ x, y, sw });
  }
  // Give each dot a target (or none) and a delay, from a fixed seed so it looks the same on every visit.
  let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const order = marks.map((_, i) => i).sort(() => rnd() - 0.5);
  const step = Math.max(1, marks.length / N);
  const target = Array.from({ length: N }, (_, i) => (i * step < marks.length ? marks[order[Math.floor(i * step)]!]! : null));
  const delay = Array.from({ length: N }, () => rnd());

  let prog = reduce.matches ? 1 : 0;
  let dirty = true, want = prog;
  const measure = () => { dirty = true; };
  window.addEventListener("scroll", measure, { passive: true });
  window.addEventListener("resize", measure, { passive: true });
  const orange = Array.from({length: 24}, (_, i) => `rgb(255,${90 + i * 5},${43 + Math.max(0, i - 10) * 6})`);
  const ease = (v: number) => 1 - Math.pow(1 - v, 3);

  // Interaction: each dot has a spring offset (ox, oy) pushed by the pointer and by tap ripples.
  const ox = new Float32Array(N), oy = new Float32Array(N), vx = new Float32Array(N), vy = new Float32Array(N);
  let mx = -1e4, my = -1e4, mOn = false;
  const ripples: { x: number; y: number; t0: number }[] = [];
  const at = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
  let pending: PointerEvent | null = null;
  const move = (e: PointerEvent) => { pending = e; mOn = true; };
  const leave = () => { pending = null; mOn = false; };
  const down = (e: PointerEvent) => { at(e); mOn = e.pointerType === "mouse"; ripples.push({ x: mx, y: my, t0: performance.now() / 1000 }); if (ripples.length > 4) ripples.shift(); };
  const up = (e: PointerEvent) => { if (e.pointerType !== "mouse") mOn = false; };
  cv.addEventListener("pointermove", move); cv.addEventListener("pointerdown", down); cv.addEventListener("pointerup", up);
  cv.addEventListener("pointerleave", leave); cv.addEventListener("pointercancel", leave);
  const R = 95;

  const stop = canvasLoop(cv, (c, w, h, t, dt) => {
    if (pending) { at(pending); pending = null; }
    const now = performance.now() / 1000;
    while (ripples.length && now - ripples[0]!.t0 > 1.4) ripples.shift();
    const sweep = ((t % 6) / 6) * 1.8 - 0.4; // a light band crossing the mark left to right every 6 s
    if (dirty || !dt) {
      want = Math.min(1, Math.max(0, (innerHeight * 0.92 - cv.getBoundingClientRect().top) / (h * 1.15)));
      dirty = false;
    }
    const step = Math.min(2, dt * 60), damp = Math.pow(0.84, step);
    prog = reduce.matches ? 1 : prog + (want - prog) * (1 - Math.exp(-4.8 * dt));
    if (Math.abs(want - prog) < 0.001 && !reduce.matches) prog = want;
    c.clearRect(0, 0, w, h);
    const size = Math.min(h * 0.96, w * 0.62), cx = w / 2, cy = h / 2;
    for (let j = 0; j < rows; j++) {
      const z = j / (rows - 1), baseY = Math.cos(z * 4 + t * 0.5) * 0.3;
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i, x = i / (cols - 1);
        const tg = target[k];
        const local = ease(Math.min(1, Math.max(0, prog * 1.35 - delay[k]! * 0.35)));
        if (!tg && local > 0.99) continue;
        const y = local === 1 ? 0 : Math.sin(x * 6 + t * 0.9 + z * 2) * 0.5 + Math.sin(x * 11 - t * 0.6 + z * 5) * 0.25 + baseY;
        const p = 0.45 + z * 0.55;
        const wx = w / 2 + (x - 0.5) * w * 1.25 * p, wy = h * 0.18 + z * h * 0.62 - y * h * 0.16 * p;
        const a0 = 0.08 + z * 0.75, s0 = 0.6 + z * 1.6;
        if (!tg) {
          // Dots with no place in the mark fade away as it forms.
          const a = a0 * (1 - local);
          if (a < 0.01) continue;
          const warm = y > 0.55 && z > 0.5;
          c.fillStyle = warm ? "#ff6a2b" : "#fff";
          c.globalAlpha = warm ? a : a * 0.85;
          c.fillRect(wx, wy, s0, s0);
          continue;
        }
        const breathe = Math.sin(t * 1.6 + delay[k]! * 12) * 0.6 * local;
        const tx = cx + (tg.x - 50) / 100 * size + breathe, ty = cy + (tg.y - 50) / 100 * size;
        const px = wx + (tx - wx) * local, py = wy + (ty - wy) * local;
        // Forces: away from the pointer, and outward from each ripple's ring as it passes.
        let fx = 0, fy = 0;
        if (local > 0.3) {
          const qx = px + ox[k]!, qy = py + oy[k]!;
          if (mOn) {
            const dx = qx - mx, dy = qy - my, d = Math.hypot(dx, dy) || 1;
            if (d < R) { const f = (1 - d / R) ** 2 * 2.4; fx += (dx / d) * f; fy += (dy / d) * f; }
          }
          for (const rp of ripples) {
            const age = now - rp.t0, ring = age * 380, dx = px - rp.x, dy = py - rp.y, d = Math.hypot(dx, dy) || 1, off = Math.abs(d - ring);
            if (off < 36) { const f = (1 - off / 36) * 3.2 * (1 - age / 1.4); fx += (dx / d) * f; fy += (dy / d) * f; }
          }
        }
        let push = 0;
        if (fx || fy || ox[k] || oy[k]) {
          vx[k] = (vx[k]! + (fx - ox[k]! * 0.07) * step) * damp;
          vy[k] = (vy[k]! + (fy - oy[k]! * 0.07) * step) * damp;
          ox[k] = ox[k]! + vx[k]! * step;
          oy[k] = oy[k]! + vy[k]! * step;
          push = Math.min(1, Math.hypot(ox[k]!, oy[k]!) / 14);
          if (push < 0.001 && Math.abs(vx[k]!) + Math.abs(vy[k]!) < 0.01)
            ox[k] = oy[k] = vx[k] = vy[k] = 0;
        }
        const glow = Math.max(0, 1 - Math.abs((tg.x + (100 - tg.y) * 0.45) / 145 - sweep) / 0.09) * local;
        const sz = (s0 + (2.3 - s0) * local) * (1 + push * 0.7 + glow * 0.45), a = Math.min(1, a0 + (0.97 - a0) * local);
        const warm = local <= 0.5 && y > 0.55 && z > 0.5;
        c.globalAlpha = local > 0.5 || warm ? a : a * 0.85;
        c.fillStyle = warm ? "#ff6a2b" : "#fff";
        if (local > 0.5 && tg.sw) {
          const g = 116 + 30 * Math.sin(tg.x / 14) + 60 * Math.max(push, glow);
          c.fillStyle = orange[Math.min(23, Math.max(0, Math.round((g - 90) / 5)))]!;
        }
        c.fillRect(px + ox[k]! - sz / 2, py + oy[k]! - sz / 2, sz, sz);
      }
    }
  });
  return () => {
    stop();
    window.removeEventListener("scroll", measure);
    window.removeEventListener("resize", measure);
    cv.removeEventListener("pointermove", move); cv.removeEventListener("pointerdown", down); cv.removeEventListener("pointerup", up);
    cv.removeEventListener("pointerleave", leave); cv.removeEventListener("pointercancel", leave);
  };
}
