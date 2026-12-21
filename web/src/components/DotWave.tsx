"use client";
import { useEffect, useRef } from "react";
import { canvasLoop } from "./canvasLoop";

export function DotWave() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => ref.current ? canvasLoop(ref.current, (c, w, h, t) => {
    c.clearRect(0, 0, w, h);
    const cols = 90, rows = 26;
    for (let j = 0; j < rows; j++) {
      const z = j / (rows - 1);
      for (let i = 0; i < cols; i++) {
        const x = i / (cols - 1);
        const y = Math.sin(x * 6 + t * 0.9 + z * 2) * 0.5 + Math.sin(x * 11 - t * 0.6 + z * 5) * 0.25 + Math.cos(z * 4 + t * 0.5) * 0.3;
        const p = 0.45 + z * 0.55, px = w / 2 + (x - 0.5) * w * 1.25 * p, py = h * 0.18 + z * h * 0.62 - y * h * 0.16 * p;
        const a = 0.08 + z * 0.75, sz = 0.6 + z * 1.6;
        c.fillStyle = y > 0.55 && z > 0.5 ? `rgba(255,106,43,${a})` : `rgba(255,255,255,${a * 0.85})`;
        c.fillRect(px, py, sz, sz);
      }
    }
  }) : undefined, []);
  return <div className="wave" aria-hidden="true"><canvas ref={ref} className="dw" /></div>;
}
