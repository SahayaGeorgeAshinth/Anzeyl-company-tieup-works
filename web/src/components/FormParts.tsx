"use client";
import { useEffect, useState } from "react";
import { site, waLink, phoneDisplay } from "@/site";

/** False until the page's script runs. Submit stays disabled until then: sent any earlier, a form would go nowhere. */
export function useReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}
export const NoScript = ({ what }: { what: string }) => (
  <noscript><p className="formerr ask">{what} needs JavaScript, which is off in this browser. You can call us on <a href={`tel:${site.phone}`}>{phoneDisplay}</a> or <a href={waLink()} rel="noopener">WhatsApp us</a> instead.</p></noscript>
);
/** Moves to the first field with an error, in the order they appear on the form. True if there was one. */
export function focusFirst(form: HTMLFormElement | null, errors: Record<string, string | undefined>) {
  const el = form && [...form.querySelectorAll<HTMLInputElement>("input[name],textarea[name]")].find((x) => errors[x.name]);
  el?.focus();
  return !!el;
}
