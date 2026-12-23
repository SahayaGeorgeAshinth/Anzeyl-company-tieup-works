"use client";
import { useCallback, useRef } from "react";
import { track } from "@/lib/visitor";

/** Counts one use of a tool per visit to its page. Nothing the visitor typed is sent. */
export function useToolUsed() {
  const sent = useRef(false);
  return useCallback(() => { if (!sent.current) { sent.current = true; track("tool_used", { page: location.pathname }); } }, []);
}
