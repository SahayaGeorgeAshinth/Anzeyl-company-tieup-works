"use client";
import { useState } from "react";

// Code, prompts and templates readers can copy in one tap. The text is in the page, so it works without JavaScript too.
export function CopyBlock({ text, label, code = false }: { text: string; label?: string; code?: boolean }) {
  const [done, setDone] = useState<"" | "Copied" | "Press and hold to copy">("");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setDone("Copied"); } catch { setDone("Press and hold to copy"); }
    setTimeout(() => setDone(""), 2500);
  };
  return (
    <div className={`copyb${code ? " code" : ""}`}>
      <div className="cph"><span>{label ?? (code ? "Code" : "Copy and use")}</span><button type="button" onClick={copy} aria-live="polite">{done || "Copy"}</button></div>
      <pre tabIndex={0} aria-label={label ?? "Text to copy"}><code>{text}</code></pre>
    </div>
  );
}
