"use client";
import { useState } from "react";
import { toEnquiry } from "@/lib/leadContext";
import { DAYS_MAX, MINUTES_MAX, fmtHours, fmtRate, fmtRupees, typingCost, typingText, type Typing } from "@/lib/typingCost";
import { fmtCount, readNumber } from "@/lib/waCost";
import { useToolUsed } from "./useToolUsed";

const FIELDS: { key: keyof Typing; label: string; hint: string; max?: number; decimals?: boolean }[] = [
  { key: "perDay", label: "Documents or tasks a day", hint: "for example 40" },
  { key: "minutes", label: "Minutes for each one", hint: "for example 3", max: MINUTES_MAX, decimals: true },
  { key: "days", label: "Working days a month", hint: "for example 26", max: DAYS_MAX },
  { key: "rate", label: "Staff cost an hour, in rupees", hint: "monthly pay divided by hours worked", decimals: true },
];

// The visitor's own cost from the visitor's own numbers. Starts empty: a filled-in example would look like a claim.
export function TypingCost() {
  const [v, setV] = useState<Record<keyof Typing, string>>({ perDay: "", minutes: "", days: "", rate: "" });
  const used = useToolUsed();
  const problem = (f: (typeof FIELDS)[number]) => {
    const n = readNumber(v[f.key], f.decimals);
    return n === null ? f.decimals ? "Use a number, like 2.5." : "Use a whole number, like 25." : f.max && n > f.max ? `Use ${f.max} or less.` : null;
  };
  const t = Object.fromEntries(FIELDS.map((f) => [f.key, readNumber(v[f.key], f.decimals) ?? 0])) as unknown as Typing;
  const c = FIELDS.some(problem) ? null : typingCost(t);
  return (
    <div className="tcost">
      <div className="tcin">
        {FIELDS.map((f) => {
          const bad = problem(f), id = `tc-${f.key}`;
          return (
            <div key={f.key}>
              <label htmlFor={id}>{f.label}<small id={`${id}-h`}>{f.hint}</small></label>
              <input id={id} inputMode={f.decimals ? "decimal" : "numeric"} autoComplete="off" maxLength={24} value={v[f.key]} aria-invalid={bad ? true : undefined} aria-describedby={`${id}-h${bad ? ` ${id}-e` : ""}`}
                onChange={(e) => { const x = e.target.value; setV((p) => ({ ...p, [f.key]: x })); used(); }} />
              {bad && <span className="err" id={`${id}-e`} style={{ display: "block" }}>{bad}</span>}
            </div>
          );
        })}
      </div>
      <div className="tcout" role="status">
        {c ? (
          <>
            <dl>
              <div><dt>A month</dt><dd>{fmtRupees(c.costMonth)}<small>{fmtHours(c.hoursMonth)}</small></dd></div>
              <div><dt>A year</dt><dd>{fmtRupees(c.costYear)}<small>{fmtHours(c.hoursYear)}</small></dd></div>
            </dl>
            <p>{fmtCount(t.perDay)} a day x {t.minutes.toLocaleString("en-IN")} minutes x {fmtCount(t.days)} days / 60 = {fmtHours(c.hoursMonth)}. Then x {fmtRate(t.rate)} an hour.</p>
          </>
        ) : <p>Fill in all four boxes with numbers above 0 to see the hours and rupees. The sum: number a day x minutes x days / 60 x cost an hour.</p>}
        <p>Automation will not remove all of this time. Someone still checks and approves.</p>
      </div>
      {c && <button type="button" className="btn gh" onClick={() => toEnquiry(typingText(t, c))}>Put these numbers in my enquiry</button>}
    </div>
  );
}
