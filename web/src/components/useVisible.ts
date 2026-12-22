"use client";
import { useEffect, useState, type RefObject } from "react";

// Timers for demos should sleep when their section or the tab is hidden.
export function useVisible(ref: RefObject<Element | null>) {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let seen = false;
    const sync = () => setVisible(seen && !document.hidden);
    const io = new IntersectionObserver(entries => {
      seen = !!entries.at(-1)?.isIntersecting;
      sync();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, [ref]);
  return visible;
}
