"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "./Logo";

const BUSINESS = [
  { href: "/#ai", label: "AI solutions" },
  { href: "/#services", label: "Services" },
  { href: "/#how", label: "How we work" },
  { href: "/students/", label: "Students" },
  { href: "/contact/", label: "Contact" },
];
const STUDENT = [
  { href: "/", label: "For business" },
  { href: "/courses/", label: "Courses" },
  { href: "/study-materials/", label: "Study materials" },
  { href: "/practice/", label: "Practice" },
  { href: "/mock-tests/", label: "Mock tests" },
  { href: "/students/#internships", label: "Internships" },
];
const STUDENT_AREA = /^\/(students|courses|study-materials|practice|mock-tests|dashboard|login|signup)\//;

export function Nav() {
  const path = usePathname() ?? "/";
  const [open, setOpen] = useState(false);
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => { try { setSignedIn(localStorage.getItem("anz_li") === "1"); } catch {} }, [path]);
  useEffect(() => setOpen(false), [path]);
  const student = STUDENT_AREA.test(path);
  const links = student ? STUDENT : BUSINESS;
  const cta = student
    ? signedIn ? { href: "/dashboard/", label: "My dashboard" } : { href: "/login/", label: "Student login" }
    : { href: "/contact/", label: "Talk to us" };
  return (
    <nav aria-label="Main">
      <div className="w">
        <Link className="logo" href="/" aria-label="Anzeyl home"><Logo />anzeyl</Link>
        <ul id="navlist" className={open ? "open" : undefined}>
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} aria-current={path === l.href ? "page" : undefined} onClick={() => setOpen(false)}>{l.label}</Link>
            </li>
          ))}
          <li className="mcta"><Link href={cta.href} onClick={() => setOpen(false)}>{cta.label}</Link></li>
        </ul>
        <Link className="btn pri" href={cta.href}>{cta.label}</Link>
        <button className="menu" type="button" aria-expanded={open} aria-controls="navlist" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen((o) => !o)}><span /></button>
      </div>
    </nav>
  );
}
