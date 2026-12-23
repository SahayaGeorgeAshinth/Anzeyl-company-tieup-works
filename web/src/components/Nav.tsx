"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SESSION_ENDED } from "@/lib/api";
import { Logo } from "./Logo";

const BUSINESS = [
  { href: "/services/", label: "Services" },
  { href: "/work/learning-portal/", label: "Our work" },
  { href: "/business-guides/", label: "Business guides" },
  { href: "/about/", label: "About" },
  { href: "/students/", label: "Students" },
  { href: "/contact/", label: "Contact" },
];
const STUDENT = [
  { href: "/", label: "For business" },
  { href: "/courses/", label: "Courses" },
  { href: "/guides/", label: "Study guides" },
  { href: "/practice/", label: "Practice" },
  { href: "/mock-tests/", label: "Mock tests" },
  { href: "/internships/", label: "Internships" },
];
const STUDENT_AREA = /^\/(students|internships|courses|guides|study-materials|practice|mock-tests|tools\/internship-readiness|dashboard|login|signup|forgot-password|reset-password)\//;

const noSub = () => () => {};
export function Nav({ bizGuides }: { bizGuides: boolean }) {
  const here = usePathname() ?? "/";
  // 404.html is one file served at any missing address, so the first render has to match what was built, not the address.
  const path = useSyncExternalStore(noSub, () => here, () => (typeof document !== "undefined" && document.getElementById("not-found") ? "/" : here));
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  // Read again when the session ends on this page, and when another tab logs in or out.
  useEffect(() => {
    const read = () => { try { setSignedIn(localStorage.getItem("anz_li") === "1"); } catch {} };
    read();
    window.addEventListener(SESSION_ENDED, read); window.addEventListener("storage", read);
    return () => { window.removeEventListener(SESSION_ENDED, read); window.removeEventListener("storage", read); };
  }, [path]);
  useEffect(() => setOpen(false), [path]);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menu.current?.focus(); } };
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [open]);
  const student = STUDENT_AREA.test(path);
  const links = student ? STUDENT : BUSINESS.filter((l) => bizGuides || l.href !== "/business-guides/");
  const cta = student
    ? signedIn ? { href: "/dashboard/", label: "My dashboard" } : { href: "/login/", label: "Student login" }
    : { href: "/contact/", label: "Talk to us" };
  // Focus moving on to the page closes the menu, which would cover it. A tap that focuses nothing (Safari) does not count.
  const left = (e: React.FocusEvent<HTMLElement>) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setOpen(false); };
  return (
    <nav aria-label="Main" onBlur={left}>
      <div className="w">
        <Link className="logo" href="/" aria-label="Anzeyl home"><Logo />anzeyl</Link>
        {/* Before the list, so the next Tab goes into the open menu. CSS puts it last on the screen. */}
        <button ref={menu} className="menu" type="button" aria-expanded={open} aria-controls="navlist" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}><span /></button>
        <ul id="navlist" className={open ? "open" : undefined}>
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={path === l.href ? "page" : undefined} onClick={() => setOpen(false)}>{l.label}</Link>
            </li>
          ))}
          <li className="mcta"><Link href={cta.href} onClick={() => setOpen(false)}>{cta.label}</Link></li>
        </ul>
        <Link className="btn pri" href={cta.href}>{cta.label}</Link>
      </div>
    </nav>
  );
}
