"use client";
import { useEffect, useRef, useState } from "react";

// Code, prompts and templates readers can copy in one tap. The text is in the page, so it works without JavaScript too.
export function CopyBlock({ text, label, code = false }: { text: string; label?: string; code?: boolean }) {
  const [done, setDone] = useState<"" | "Copied" | "Selected">("");
  const pre = useRef<HTMLPreElement>(null);
  const tm = useRef(0);
  useEffect(() => () => clearTimeout(tm.current), []);
  const copy = async () => {
    // Without clipboard access, select the text so the reader's own copy command works.
    try { await navigator.clipboard.writeText(text); setDone("Copied"); } catch { getSelection()?.selectAllChildren(pre.current!); setDone("Selected"); }
    clearTimeout(tm.current); tm.current = window.setTimeout(() => setDone(""), 2500);
  };
  const name = label ?? (code ? "Code" : "Copy and use");
  return (
    <div className={`copyb${code ? " code" : ""}`}>
      <div className="cph"><span>{name}</span><button type="button" onClick={copy}>{done || "Copy"}<span className="vh">: {name}</span></button></div>
      {/* Code scrolls sideways, so it needs keyboard focus; other text wraps. */}
      <pre ref={pre} {...(code ? { tabIndex: 0, role: "region", "aria-label": name } : {})}><code>{text}</code></pre>
      <span className="vh" role="status">{done === "Selected" ? "Text selected, ready to copy" : done}</span>
    </div>
  );
}
