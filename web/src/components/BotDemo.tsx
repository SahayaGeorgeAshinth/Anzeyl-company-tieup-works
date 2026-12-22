"use client";
import { useEffect, useRef, useState } from "react";
import type { Script } from "@/app/services/_content/bot";
import { useToolUsed } from "./useToolUsed";

type Line = { k: "u" | "a" | "t"; x: string };
const lines = (s: Script, at: string): Line[] => {
  const n = s.nodes[at]!;
  return [...(n.sys ? [{ k: "t" as const, x: n.sys }] : []), ...n.bot.map((x) => ({ k: "a" as const, x })), ...(n.end ? [{ k: "t" as const, x: "The bot stops here and a person takes over" }] : [])];
};

// Visitors pick from set replies and see a bot answer, refuse or hand over. Nothing is typed, generated or sent.
export function BotDemo({ script }: { script: Script }) {
  const [log, setLog] = useState(() => lines(script, "start"));
  const [at, setAt] = useState("start");
  const box = useRef<HTMLDivElement>(null), first = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  const used = useToolUsed();
  const go = (label: string, to: string) => { moved.current = true; used(); setLog((l) => [...l, { k: "u", x: label }, ...lines(script, to)]); setAt(to); };
  const restart = () => { moved.current = true; setLog(lines(script, "start")); setAt("start"); };
  // The tapped button goes away, so focus moves to the first new one. Only the chat box scrolls, never the page.
  useEffect(() => {
    if (!moved.current) return;
    box.current?.scrollTo({ top: box.current.scrollHeight });
    first.current?.focus({ preventScroll: true });
  }, [log]);
  return (
    <div className="botd" role="group" aria-label={`Chatbot demo: ${script.name}`}>
      <div className="chat">
        <div className="hd"><b aria-hidden="true" /><span>{script.name}<small>Scripted demo</small></span><button type="button" className="replay" onClick={restart}>Restart</button></div>
        <div className="blog" ref={box} role="log" aria-label="Conversation" tabIndex={0}>
          {log.map((l, i) => <p key={i} className={`bub in ${l.k}`}>{l.k !== "t" && <span className="vh">{l.k === "u" ? "You: " : "Bot: "}</span>}{l.x}</p>)}
        </div>
        <div className="brep" role="group" aria-label="Choose a reply">
          {script.nodes[at]!.replies.map(([label, to], i) => <button key={`${log.length}-${label}`} ref={i ? undefined : first} type="button" onClick={() => go(label, to)}>{label}</button>)}
        </div>
      </div>
      <p className="note">Scripted demo. No AI is running and nothing you tap is sent.</p>
    </div>
  );
}
