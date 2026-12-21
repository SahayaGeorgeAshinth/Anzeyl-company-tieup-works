"use client";
import { useEffect, useRef } from "react";
import { canvasLoop } from "./canvasLoop";

// The dark section's sign-off: a rolling field of dots ("scattered data") that gathers into the Anzeyl mark,
// a white "A" with the orange swoosh, as the section scrolls into view, then breathes gently.
// Same outline as components/Logo.tsx (100 x 100 units).
const A_PATH = "M50.6 17.5 L89 80.5 L75.6 80.5 L50.2 37.5 L24.8 80.5 L11.4 80.5 Z";
const SWOOSH = "M10.6 84.4 C21 72 35.5 58.5 50.5 51.2 C63.5 45 78 39.5 93.8 34.6 C89.5 37.5 87 42.5 85.2 47 C75.5 51.5 62 58.5 48.4 69 C40.5 75 34.5 80.5 29.8 84.4 Z";

export function DotWave({ caption = "Scattered data in. One working system out." }: { caption?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const cv = ref.current, wrap = box.current;
    if (!cv || !wrap) return;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cols = 90, rows = 26, N = cols * rows;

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

    let prog = RM ? 1 : 0;
    const ease = (v: number) => 1 - Math.pow(1 - v, 3);
    return canvasLoop(cv, (c, w, h, t) => {
      if (!RM) {
        const r = cv.getBoundingClientRect();
        const want = Math.min(1, Math.max(0, (innerHeight * 0.92 - r.top) / (r.height * 1.15)));
        prog += (want - prog) * 0.06;
      }
      wrap.style.setProperty("--p", prog.toFixed(3));
      c.clearRect(0, 0, w, h);
      const size = Math.min(h * 0.96, w * 0.62), cx = w / 2, cy = h / 2;
      for (let j = 0; j < rows; j++) {
        const z = j / (rows - 1);
        for (let i = 0; i < cols; i++) {
          const k = j * cols + i, x = i / (cols - 1);
          const y = Math.sin(x * 6 + t * 0.9 + z * 2) * 0.5 + Math.sin(x * 11 - t * 0.6 + z * 5) * 0.25 + Math.cos(z * 4 + t * 0.5) * 0.3;
          const p = 0.45 + z * 0.55;
          const wx = w / 2 + (x - 0.5) * w * 1.25 * p, wy = h * 0.18 + z * h * 0.62 - y * h * 0.16 * p;
          const a0 = 0.08 + z * 0.75, s0 = 0.6 + z * 1.6;
          const tg = target[k];
          const local = ease(Math.min(1, Math.max(0, prog * 1.35 - delay[k]! * 0.35)));
          if (!tg) {
            // Dots with no place in the mark fade away as it forms.
            const a = a0 * (1 - local);
            if (a < 0.01) continue;
            c.fillStyle = y > 0.55 && z > 0.5 ? `rgba(255,106,43,${a})` : `rgba(255,255,255,${a * 0.85})`;
            c.fillRect(wx, wy, s0, s0);
            continue;
          }
          const breathe = Math.sin(t * 1.6 + delay[k]! * 12) * 0.6 * local;
          const tx = cx + (tg.x - 50) / 100 * size + breathe, ty = cy + (tg.y - 50) / 100 * size;
          const px = wx + (tx - wx) * local, py = wy + (ty - wy) * local;
          const sz = s0 + (2.3 - s0) * local, a = a0 + (0.97 - a0) * local;
          c.fillStyle = local > 0.5 ? (tg.sw ? `rgba(255,${Math.round(116 + 30 * Math.sin(tg.x / 14))},43,${a})` : `rgba(255,255,255,${a})`) : (y > 0.55 && z > 0.5 ? `rgba(255,106,43,${a})` : `rgba(255,255,255,${a * 0.85})`);
          c.fillRect(px - sz / 2, py - sz / 2, sz, sz);
        }
      }
    });
  }, []);
  return (
    <div className="wave" ref={box} aria-hidden="true">
      <canvas ref={ref} className="dw" />
      <p className="wavecap">{caption}</p>
    </div>
  );
}
