"use client";
import { useEffect, useRef, type ReactNode } from "react";
import { canvasLoop } from "./canvasLoop";
import { getName } from "@/lib/visitor";

/** Hero particle orb from the v14 preview. Move through it and particles scatter; type a problem
 *  (an "anzeyl:stir" event) and it turns to chaos, then the "AI" pulls it back into order. */
// Plum to rose, worked out once: building 2,200 colour strings a frame kept phones busy.
const SHADES = Array.from({ length: 321 }, (_, i) => { const m = i / 256 - 0.25; return `rgb(${Math.round(90 + 136 * m)},${Math.round(22 + 48 * m)},${Math.round(72 + 52 * m)})`; });
export function Orb({ k = 1.25, caption = false, id, className = "orb", children }: { k?: number; caption?: boolean; id?: string; className?: string; children?: ReactNode }) {
  const cv = useRef<HTMLCanvasElement>(null);
  const cap = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const orb = cv.current;
    if (!orb) return;
    const box = orb.parentElement!;
    const RM = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = matchMedia("(max-width: 640px)").matches;
    const N = small ? 1200 : 2000, g = Math.PI * (3 - Math.sqrt(5));
    type P = { b: number[]; d: number[]; s: number; ox: number; oy: number; vx: number; vy: number };
    const P: P[] = [];
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = g * i;
      const u = Math.random() * 2 - 1, v = Math.random() * Math.PI * 2, w = Math.sqrt(1 - u * u);
      P.push({ b: [Math.cos(th) * r, y, Math.sin(th) * r], d: [w * Math.cos(v), u, w * Math.sin(v)], s: 0.4 + Math.random() * 0.9, ox: 0, oy: 0, vx: 0, vy: 0 });
    }
    let chaos = 0, target = 0, pulse = 0, idle = 0, mx = -1e4, my = -1e4, reset = 0, leanX = 0, leanY = 0;
    let state: "idle" | "busy" | "solving" | "solved" = "idle";
    let capState = "";
    const say = (t: string, force = false) => {
      const el = cap.current;
      if (!el || (!force && capState === t)) return;
      capState = t;
      const n = getName();
      el.textContent = ({
        idle: n ? `Hi ${n}. Type today's problem and watch it get solved.` : "Move through it. Type a problem and watch it get solved.",
        busy: n ? `Reading your problem, ${n}` : "Reading your problem",
        solved: n ? `Solved, ${n}. That is what we do.` : "Solved. That is what we do.",
      } as Record<string, string>)[t] ?? "";
    };
    say("idle");
    const onName = () => say(capState || "idle", true);
    const stir = (amt: number) => {
      if (RM) return; // the orb is still, so its caption would stay on "Reading your problem"
      clearTimeout(reset);
      target = Math.min(1, target + amt); state = "busy"; say("busy");
      clearTimeout(idle); idle = window.setTimeout(() => { target = 0; state = "solving"; }, 900);
    };
    const onStir = () => stir(0.22);
    let point: PointerEvent | null = null;
    const onMove = (e: PointerEvent) => { point = e; };
    const onLeave = () => { point = null; mx = my = -1e4; };
    const onDown = () => stir(0.9);
    window.addEventListener("anzeyl:name", onName);
    window.addEventListener("anzeyl:stir", onStir);
    box.addEventListener("pointermove", onMove, { passive: true });
    box.addEventListener("pointerleave", onLeave);
    box.addEventListener("pointerdown", onDown);
    const W = window as unknown as { __px?: number; __py?: number };

    const stop = canvasLoop(orb, (c, w, h, t, dt) => {
      if (point) {
        const r = orb.getBoundingClientRect();
        mx = (point.clientX - r.left) * w / (r.width || w);
        my = (point.clientY - r.top) * h / (r.height || h);
        point = null;
      }
      const follow = 1 - Math.exp(-9 * dt);
      leanX += ((W.__px ?? 0) - leanX) * follow;
      leanY += ((W.__py ?? 0) - leanY) * follow;
      const step = Math.min(2, dt * 60), damp = Math.pow(0.86, step);
      chaos += (target - chaos) * Math.min(1, dt * (target > chaos ? 8 : 2.2));
      if (state === "solving" && chaos < 0.04) { state = "solved"; pulse = 1; say("solved"); reset = window.setTimeout(() => { if (state === "solved") { state = "idle"; say("idle"); } }, 3200); }
      pulse = Math.max(0, pulse - dt * 0.9);
      c.clearRect(0, 0, w, h);
      const R = (Math.min(w, h) * 0.34) / 1.5 * k, cx = w / 2, cy = h / 2;
      const a = t * 0.25 + leanX * 0.8, ca = Math.cos(a), sa = Math.sin(a), tl = 0.35 + leanY * 0.5, ct = Math.cos(tl), st = Math.sin(tl);
      if (pulse > 0) { c.beginPath(); c.arc(cx, cy, R * (1.1 + (1 - pulse) * 0.9), 0, Math.PI * 2); c.strokeStyle = `rgba(156,28,80,${pulse * 0.5})`; c.lineWidth = 2; c.stroke(); }
      for (const q of P) {
        const p = q.b as [number, number, number], d = q.d as [number, number, number];
        const n = 1 + 0.11 * Math.sin(p[0] * 3 + t * 1.1) * Math.cos(p[1] * 4 - t * 0.8) + 0.08 * Math.sin(p[2] * 5 + t * 1.4);
        const kk = chaos < 0.001 ? 0 : chaos * q.s * (0.9 + 0.25 * Math.sin(t * 3 + q.s * 9));
        const x = p[0] * n + d[0] * kk, y = p[1] * n + d[1] * kk, z = p[2] * n + d[2] * kk;
        const x1 = x * ca - z * sa, z1 = x * sa + z * ca, y2 = y * ct - z1 * st, z2 = y * st + z1 * ct;
        const s = 1 / (1.9 - z2 * 0.5);
        let px = cx + x1 * R * s * 2.05, py = cy + y2 * R * s * 2.05;
        const dx = px + q.ox - mx, dy = py + q.oy - my, d2 = dx * dx + dy * dy, rad = 90;
        if (d2 < rad * rad) { const dd = Math.sqrt(d2) || 1, f = (1 - dd / rad) * 900 * dt; q.vx += (dx / dd) * f; q.vy += (dy / dd) * f; }
        if (q.vx || q.vy || q.ox || q.oy) {
          q.vx = (q.vx - q.ox * 0.2 * step) * damp;
          q.vy = (q.vy - q.oy * 0.2 * step) * damp;
          q.ox += q.vx * step;
          q.oy += q.vy * step;
          if (Math.abs(q.vx) + Math.abs(q.vy) + Math.abs(q.ox) + Math.abs(q.oy) < 0.01)
            q.vx = q.vy = q.ox = q.oy = 0;
          px += q.ox; py += q.oy;
        }
        const dep = (z2 + 1.2) / 2.4, mix = Math.min(1, (x1 + 1) / 2 + chaos * 0.6 + pulse * 0.4);
        c.fillStyle = SHADES[Math.max(0, Math.round((mix + 0.25) * 256))]!; c.globalAlpha = Math.min(1, Math.max(0, 0.28 + dep * 0.72));
        const sz = 0.8 + dep * 2;
        c.fillRect(px - sz / 2, py - sz / 2, sz, sz);
      }
      c.globalAlpha = 1;
    });
    return () => {
      stop(); clearTimeout(idle); clearTimeout(reset);
      window.removeEventListener("anzeyl:name", onName); window.removeEventListener("anzeyl:stir", onStir);
      box.removeEventListener("pointermove", onMove); box.removeEventListener("pointerleave", onLeave); box.removeEventListener("pointerdown", onDown);
    };
  }, [k]);

  return (
    <div className={className} id={id}>
      <canvas ref={cv} aria-hidden="true" />
      {caption && <p className="orbcap" ref={cap} aria-live="polite" />}
      {children}
    </div>
  );
}
