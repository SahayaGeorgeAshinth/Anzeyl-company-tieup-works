"use client";
import { useState } from "react";

// The scrolling strip, with a pause control (WCAG 2.2.2). It also pauses while hovered or focused.
// The visible track is decorative; a hidden list carries the same items for screen readers and search.
export function MarqueeTrack({ items }: { items: string[] }) {
  const [paused, setPaused] = useState(false);
  return (
    <>
      <div className={`mq${paused ? " paused" : ""}`} aria-hidden="true"><div>{[...items, ...items].map((t, i) => <span key={i} className={i < items.length ? undefined : "again"}>{t}</span>)}</div></div>
      <ul className="vh">{items.map((t) => <li key={t}>{t}</li>)}</ul>
      <button type="button" className="mq-pp" aria-label={paused ? "Play the scrolling list" : "Pause the scrolling list"} onClick={() => setPaused((p) => !p)}>{paused ? "▶\uFE0E" : "❚❚"}</button>
    </>
  );
}
