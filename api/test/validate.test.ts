import { describe, it, expect } from "vitest";
import { normPhone, okName, normEmail, clean, cleanText, validateLead, validateDetails, validateLeadPatch, validateEvent, sourceGroup } from "../src/validate.js";

describe("phone numbers", () => {
  it.each([
    ["9876543210", "+919876543210"], ["98765 43210", "+919876543210"], ["09876543210", "+919876543210"], ["0 98765 43210", "+919876543210"],
    ["+91 98765-43210", "+919876543210"], ["+91 098765 43210", "+919876543210"], ["00919876543210", "+919876543210"], ["919876543210", "+919876543210"], ["0919876543210", "+919876543210"],
    ["98765.43210", "+919876543210"], ["98765\u201343210", "+919876543210"], ["\u202a+91 98765 43210\u202c", "+919876543210"], ["(+91) 9876543210", "+919876543210"],
    ["9123456789", "+919123456789"], ["९८७६५४३२१०", "+919876543210"], ["೯೮೭೬೫೪೩೨೧೦", "+919876543210"], ["９８７６５４３２１０", "+919876543210"],
    ["080 41234567", "+918041234567"], ["+91 80 4123 4567", "+918041234567"], ["044-2345 6789", "+914423456789"], ["+91 44 2345 6789", "+914423456789"], ["+91 (0)44 2345 6789", "+914423456789"],
    ["+971 50 123 4567", "+971501234567"], ["00971501234567", "+971501234567"], ["+1 (415) 555-0123", "+14155550123"],
  ])("reads %s", (typed, saved) => expect(normPhone(typed)).toBe(saved));
  it.each(["", "12345", "98765432", "98765 43210 98765 43211", "+91 12345", "4412345678", "call me 9876543210", "+0123456789", "९८७६५"])("refuses %s", (v) => expect(normPhone(v)).toBeNull());
});

describe("names", () => {
  it.each(["S", "A/P Raj", "O\u2019Brien", "ರಾಜ್\u200cಕುಮಾರ್", "രാജ്\u200d", "Rahul (CSE)", "Ravi & Co", "Arun Kumar 2", "பிரியா ராஜ்"])("accepts %s", (v) => expect(okName(clean(v, 80))).toBe(true));
  it.each(["", "12345", "...", " "])("refuses %j", (v) => expect(okName(clean(v, 80))).toBe(false));
  it("keeps the joiners that Kannada and Malayalam need", () => expect(clean("ರಾಜ್\u200cಕುಮಾರ್", 80)).toBe("ರಾಜ್\u200cಕುಮಾರ್"));
});

describe("text and email", () => {
  it("keeps line breaks in messages only, and never joins two words", () => {
    expect(clean("one\ntwo\u202e", 80)).toBe("one two");
    expect(cleanText("one \r\n\r\n\r\n\r\n two\t<b>x</b>", 80)).toBe("one\n\ntwo bx/b");
    expect(clean("ab\ud83d\ude00", 3)).toBe("ab");
  });
  it("checks emails", () => {
    expect(normEmail(" Priya.S+x@Example.co.in ")).toBe("priya.s+x@example.co.in");
    for (const v of ["priya@gmail", "priya@gmail.com.", "priya@gmail,com", "प्रिया@gmail.com", "a b@c.com", "@x.com"]) expect(normEmail(v)).toBeNull();
  });
});

describe("leads", () => {
  const ok = { name: "Priya", phone: "9876543210", area: "AI software" };
  const errs = (b: object) => { const v = validateLead(b as Record<string, unknown>); return v.ok ? [] : Object.keys(v.errors); };
  const val = (b: object) => { const v = validateLead(b as Record<string, unknown>); if (!v.ok) throw new Error("not valid"); return v.value; };
  it("needs a phone or a valid email for business, and a phone for students", () => {
    expect(errs({ ...ok, phone: "", email: "priya@example.com" })).toEqual([]);
    expect(errs({ ...ok, phone: "" })).toEqual(["phone"]);
    expect(errs({ ...ok, phone: "", email: "priya@gmail" })).toEqual(["email"]);
    expect(errs({ ...ok, phone: "123", email: "priya@example.com" })).toEqual(["phone"]);
    for (const area of ["An internship", "A course", "Mock tests"]) expect(errs({ ...ok, area, phone: "", email: "priya@example.com" })).toEqual(["phone"]);
  });
  it("keeps a mistyped optional email in the message instead of blocking", () => {
    const v = val({ ...ok, email: "priya@gmail", problem: "Hello" });
    expect(v.email).toBe("");
    expect(v.problem).toBe("Hello\n(Email as typed, please check: priya@gmail)");
  });
  it("limits topic and message, and needs a real true for consent", () => {
    const v = val({ ...ok, topic: "t".repeat(200), problem: "p".repeat(5000), consentUpdates: "true" });
    expect([v.topic.length, v.problem.length, v.consentUpdates]).toEqual([80, 2000, false]);
    expect(val({ ...ok, consentUpdates: true }).consentUpdates).toBe(true);
  });
});

describe("optional questions, dashboard changes and taps", () => {
  it("accepts only listed answers", () => {
    expect(validateDetails({ year: "Final year", city: " Hubli ", callTime: "" })).toEqual({ ok: true, value: { year: "Final year", city: "Hubli" } });
    for (const b of [{}, { year: "" }, { year: "5th year" }, { budget: 5 }, { city: { a: 1 } }, { college: "123" }, { other: "x" }, { constructor: "x" }]) expect(validateDetails(b).ok).toBe(false);
    expect(validateDetails({ college: `a${"b".repeat(200)}` })).toMatchObject({ value: { college: `a${"b".repeat(79)}` } });
  });
  it("checks every dashboard field", () => {
    expect(validateLeadPatch({ owner: "Afsal", notes: "a\nb", nextFollowUp: "2027-02-28", status: "won" })).toEqual({ ok: true, value: { owner: "Afsal", notes: "a\nb", nextFollowUp: "2027-02-28", status: "won" } });
    expect(validateLeadPatch({ owner: "", notes: "", nextFollowUp: "" }).ok).toBe(true);
    for (const b of [{}, { id: "x" }, { status: "deleted" }, { status: null }, { owner: "x".repeat(61) }, { notes: "x".repeat(1001) }, { notes: 1 }, { nextFollowUp: "2027-02-30" }, { nextFollowUp: "tomorrow" }, { nextFollowUp: 5 }]) expect(validateLeadPatch(b).ok).toBe(false);
  });
  it("counts only known pages and types", () => {
    const ev = (page: unknown, type: unknown = "call") => validateEvent({ type, page, source: "https://www.google.com" });
    expect(ev("/services/document-ai?x=1#contact")).toEqual({ ok: true, value: { type: "call", page: "/services/document-ai/", source: "google" } });
    for (const p of ["/", "/contact/", "/guides/sql-for-beginners/", "/services/whatsapp-chatbot/clinics/", "/study-materials/ai/what/"]) expect(ev(p).ok).toBe(true);
    for (const p of ["", "contact", "/admin/", "/wp-login.php", "/guides/../x/", "/guides/a/b/c/", `/guides/${"a".repeat(81)}/`, "//evil.example/", 5, null]) expect(ev(p).ok).toBe(false);
    for (const t of ["", "lead:business", "click", null, ["call"]]) expect(ev("/", t).ok).toBe(false);
  });
  it("groups sources", () => {
    const m: Record<string, string> = { "": "direct", direct: "direct", "google / cpc / brand": "google ads", "www.google.com": "google", "gemini.google.com": "ai assistant", "l.facebook.com": "facebook", "www.webbing.com": "other", "justdial.com": "justdial" };
    for (const [k, v] of Object.entries(m)) expect(sourceGroup(k)).toBe(v);
  });
});
