import { afterEach, describe, it, expect, vi } from "vitest";
import { estimate, readNumber, whatsappText, type Usage } from "../src/lib/waCost";
import { waRates, ratesProblem } from "../src/lib/waRates";
import { EMPTY, LIMITS, STEPS, briefRows, briefText, leadMessage, openRows, readSaved, MESSAGE_MAX, type Brief } from "../src/lib/brief";
import { countEvents, isLate, mergeLeads, needsConsent, notStale, tabOf, toCsv, type Lead } from "../src/components/AdminLeads";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { LeadForm } from "../src/components/LeadForm";
import { setAddress } from "../src/lib/address";
import { afterPress } from "../src/lib/afterPress";
import { PREFILL, toEnquiry } from "../src/lib/leadContext";

const use = (u: Partial<Usage> = {}): Usage => ({ marketing: 0, utility: 0, authentication: 0, service: [0], providerFee: 0, ...u });
const service = (...n: number[]) => estimate(use({ service: n })).lines.find((l) => l.key === "service")!;

describe("WhatsApp cost", () => {
  it("gives the first 1,000 service messages free on each number", () => {
    expect(service(0)).toMatchObject({ charged: 0, amount: 0 });
    expect(service(1000)).toMatchObject({ charged: 0, free: 1000, amount: 0 });
    expect(service(1001)).toMatchObject({ charged: 1, free: 1000, amount: 0.12 });
    // One busy number can't use the other number's free messages.
    expect(service(2000, 0)).toMatchObject({ charged: 1000, free: 1000, amount: 115 });
    expect(service(1000, 1000)).toMatchObject({ charged: 0, free: 2000, amount: 0 });
    expect(service(1500, 1200)).toMatchObject({ count: 2700, charged: 700, amount: 80.5 });
  });
  it("charges every other message, then adds the provider fee and 18% GST", () => {
    const e = estimate(use({ marketing: 2000, utility: 1000, authentication: 500, service: [1500], providerFee: 2500 }));
    expect(e.lines.map((l) => l.amount)).toEqual([1726.2, 115, 57.5, 57.5]);
    expect(e).toMatchObject({ meta: 1956.2, beforeTax: 4456.2, gst: 802.12, total: 5258.32 });
  });
  it("rounds an exact half paisa up, on every line and in the tax", () => {
    expect(estimate(use({ marketing: 350 }))).toMatchObject({ meta: 302.09, gst: 54.38, total: 356.47 });
    expect(estimate(use({ utility: 263 }))).toMatchObject({ meta: 30.25, gst: 5.45 });
    // Checked against whole-number sums, up to the largest count the page accepts.
    const half = (n: bigint, d: bigint) => Number((2n * n + d) / (2n * d)) / 100;
    for (const from of [0, 1_000_000, 99_990_000]) for (let m = from; m < from + 9999; m++) {
      const n = BigInt(m), meta = (2n * n * 8631n + 100n) / 200n, e = estimate(use({ marketing: m }));
      if (e.meta !== Number(meta) / 100 || e.gst !== half(meta * 18n, 100n)) expect.fail(`${m} messages: ${e.meta}, GST ${e.gst}`);
    }
  });
  it("is zero when nothing is sent", () => expect(estimate(use()).total).toBe(0));
  it("reads numbers the way people type them", () => {
    expect(readNumber("")).toBe(0);
    expect(readNumber("10,000")).toBe(10000);
    expect(readNumber("1,00,000")).toBe(100000);
    expect(readNumber("Rs 2,500.50", true)).toBe(2500.5);
    expect(readNumber("2,500.00")).toBe(2500);
    expect(readNumber("2.", true)).toBe(2);
    expect(readNumber(".5", true)).toBe(0.5);
    for (const bad of [".", "2.555", "1.2.3"]) expect(readNumber(bad, true), bad).toBeNull();
    for (const bad of ["1.5", "-5", "ten", "999999999"]) expect(readNumber(bad), bad).toBeNull();
  });
  it("puts the totals in the WhatsApp message", () => {
    const u = use({ marketing: 1000, service: [0, 0] }), t = whatsappText(u, estimate(u));
    expect(t).toContain("Marketing: 1,000");
    expect(t).toContain("Phone numbers: 2");
    expect(t).toContain("Rs 1,018.46");
    expect(t).not.toContain("Provider fee");
  });
  it("blocks missing, future and old rate dates", () => {
    expect(ratesProblem(waRates.checkedOn, waRates.checkedOn)).toBeNull();
    expect(ratesProblem("2026-12-22", "2027-02-20")).toBeNull();
    for (const [c, t] of [["", "2026-12-22"], ["2026-12-22", "2027-02-21"], ["2027-03-01", "2026-12-22"]] as const) expect(ratesProblem(c, t)).not.toBeNull();
  });
});

const full: Brief = { problem: "Orders are lost.", who: "Two office staff", often: "Every day", tools: "Excel, WhatsApp", success: "No order is typed twice.", deadline: "In 1 to 3 months", budget: "Not sure yet" };
describe("project brief", () => {
  it("shows answers and lists what is still open", () => {
    expect(briefRows(full)).toHaveLength(7);
    expect(openRows(full)).toEqual([]);
    const part = { ...EMPTY, problem: "Orders are lost." };
    expect(briefRows(part)).toEqual([["The problem", "Orders are lost."]]);
    expect(openRows(part)).not.toContain("Budget");
    expect(briefText(part)).toContain("Still to decide: Who does it today");
  });
  it("always fits the enquiry form", () => {
    const x = (n: number) => "x".repeat(n);
    const b = { ...full, problem: x(LIMITS.problem), who: x(LIMITS.who), tools: x(LIMITS.tools), success: x(LIMITS.success), often: "Many times a day", deadline: "Later than 3 months", budget: "Rs 50,000 to 2 lakh" };
    const m = leadMessage(b);
    expect(m.length).toBeLessThan(MESSAGE_MAX);
    expect(m.endsWith("Budget: Rs 50,000 to 2 lakh")).toBe(true);
  });
  it("ignores broken saved progress", () => {
    for (const bad of [null, "", "{", "null", "[]"]) expect(readSaved(bad)?.b.problem ?? "").toBe("");
    expect(readSaved(JSON.stringify({ step: 99, b: full }))).toEqual({ step: STEPS.length, b: full });
    expect(readSaved(JSON.stringify({ step: 4, b: { problem: 5 } }))).toEqual({ step: 0, b: EMPTY });
  });
});

describe("leads dashboard", () => {
  const T = "the same working day";
  const lead = (o: Partial<Lead> = {}): Lead => ({ id: "abcdef12-0000-4000-8000-000000000000", createdAt: "2026-12-22T06:00:00.000Z", status: "new", name: "Asha", phone: "+919876543210", email: "", company: "", area: "AI software", problem: "", page: "/", source: "", ...o });
  const at = (s: string) => Date.parse(s);
  it("files each enquiry under one tab", () => {
    expect(tabOf(lead())).toBe("business");
    expect(tabOf(lead({ area: "A course" }))).toBe("student");
    expect(tabOf(lead({ area: "A course", flagged: "volume" }))).toBe("check");
  });
  it("marks a new enquiry late once its working day in India is over", () => {
    expect(isLate(lead(), at("2026-12-22T18:00:00Z"), T)).toBe(false); // 11:30 pm the same day in India
    expect(isLate(lead(), at("2026-12-22T18:31:00Z"), T)).toBe(true);
    expect(isLate(lead({ status: "contacted" }), at("2026-12-25T00:00:00Z"), T)).toBe(false);
    expect(isLate(lead(), at("2026-12-25T00:00:00Z"), null)).toBe(false);
    const sunday = lead({ createdAt: "2026-12-20T06:00:00.000Z" });
    expect(isLate(sunday, at("2026-12-21T12:00:00Z"), T)).toBe(false);
    expect(isLate(sunday, at("2026-12-22T06:00:00Z"), T)).toBe(true);
  });
  it("warns after seven days unless they agreed", () => {
    const later = at("2026-12-29T06:00:01Z");
    expect(needsConsent(lead(), at("2026-12-29T05:59:00Z"))).toBe(false);
    expect(needsConsent(lead(), later)).toBe(true);
    expect(needsConsent(lead({ consentUpdates: true }), later)).toBe(false);
  });
  it("never repeats an enquiry, and keeps the newer copy", () => {
    const a = lead(), b = lead({ id: "b", createdAt: "2026-12-23T06:00:00.000Z" });
    expect(mergeLeads([a, b], [{ ...a, status: "won" }]).map((l) => [l.id, l.status])).toEqual([["b", "new"], [a.id, "won"]]);
  });
  it("keeps a change saved here when an older copy arrives after it", () => {
    const a = lead(), b = lead({ id: "b" }), c = lead({ id: "c" });
    const saves = new Map([["b", 50], ["c", Infinity]]); // b was saved at 50, c is still saving
    expect(notStale([a, b, c], saves, 40).map((l) => l.id)).toEqual([a.id]);
    expect(notStale([a, b, c], saves, 60).map((l) => l.id)).toEqual([a.id, "b"]);
  });
  it("exports every column and disarms formulas", () => {
    const [head, row] = toCsv([lead({ name: "=HYPERLINK(1)", topic: "WhatsApp chatbot", notes: 'Said "yes"' })]).split("\r\n");
    expect(head!.split(",")).toHaveLength(25);
    expect(row).toContain(`"'=HYPERLINK(1)"`);
    expect(row).toContain('"Said ""yes"""');
    expect(row!.startsWith('"ABCDEF"')).toBe(true);
  });
  it("adds up taps by page and by source", () => {
    const e = [{ type: "call", page: "/", source: "google", count: 2 }, { type: "call", page: "/", source: "", count: 1 }, { type: "whatsapp", page: "/contact/", source: "google", count: 9 }];
    expect(countEvents(e, "page")).toEqual([["/contact/", { whatsapp: 9 }], ["/", { call: 3 }]]);
    expect(countEvents(e, "source")).toEqual([["google", { call: 2, whatsapp: 9 }], ["direct", { call: 1 }]]);
  });
});

describe("the enquiry form in the browser", () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.useRealTimers(); });
  const pointer = (type: string, button = 0) => Object.assign(new Event(type), { button });
  it("checks a field left by pressing send only after the click, so the button doesn't move away", () => {
    vi.useFakeTimers();
    const page = new EventTarget(), p = afterPress(page), done: string[] = [];
    p.run(() => done.push("tab key"));
    expect(done).toEqual(["tab key"]);
    // With a mouse the field is left on the way down, on a touch screen only after the finger is up.
    page.dispatchEvent(pointer("pointerdown"));
    p.run(() => done.push("mouse"));
    page.dispatchEvent(pointer("pointerup"));
    p.run(() => done.push("touch"));
    vi.advanceTimersByTime(100);
    done.push("click");
    page.dispatchEvent(pointer("click"));
    vi.advanceTimersByTime(0);
    expect(done).toEqual(["tab key", "click", "mouse", "touch"]);
    page.dispatchEvent(pointer("pointerdown")); p.run(() => done.push("slid off")); page.dispatchEvent(pointer("pointerup")); vi.runAllTimers();
    expect(done.at(-1)).toBe("slid off");
    p.run(() => done.push("later"));
    expect(done.at(-1)).toBe("later");
  });
  it("isn't held up by a right click or a cancelled touch, and stops when the form goes", () => {
    vi.useFakeTimers();
    const page = new EventTarget(), p = afterPress(page), job = vi.fn();
    page.dispatchEvent(pointer("pointerdown", 2)); p.run(job);
    expect(job).toHaveBeenCalledTimes(1);
    page.dispatchEvent(pointer("pointerdown")); p.run(job); page.dispatchEvent(pointer("pointercancel")); vi.runAllTimers();
    expect(job).toHaveBeenCalledTimes(2);
    p.stop(); page.dispatchEvent(pointer("pointerdown")); p.run(job);
    expect(job).toHaveBeenCalledTimes(3);
  });
  it("changes the address only once Next looks after history.state, so Back still works", () => {
    vi.useFakeTimers();
    const early = vi.fn(), patched = vi.fn(), history = { replaceState: early };
    vi.stubGlobal("history", history);
    setAddress("/contact/");
    history.replaceState = patched; // what Next does at the end of the page's first effects
    vi.runAllTimers();
    expect(early).not.toHaveBeenCalled();
    expect(patched).toHaveBeenCalledWith(null, "", "/contact/");
  });
  it("puts a finished brief in the message box without using storage", () => {
    expect(renderToStaticMarkup(createElement(LeadForm, { message: leadMessage(full) }))).toMatch(/<textarea[^>]*name="problem"[^>]*>The problem: Orders are lost\./);
  });
  it("carries text to the Contact page, in the address when storage is blocked or full", () => {
    const go = (setItem: (k: string, v: string) => void, text: string) => {
      const location = { href: "" };
      vi.stubGlobal("document", { querySelector: () => null }); vi.stubGlobal("location", location); vi.stubGlobal("sessionStorage", { setItem });
      toEnquiry(text);
      return location.href;
    };
    const full = () => { throw new Error("QuotaExceededError"); }, kept = vi.fn();
    expect(go(kept, "Orders & bills")).toBe("/contact/");
    expect(kept).toHaveBeenCalledWith(PREFILL, "Orders & bills");
    expect(new URL(go(full, "Orders & bills"), "https://x.in").searchParams.get("q")).toBe("Orders & bills");
    expect(go(full, "")).toBe("/contact/");
    // Kannada takes nine characters a letter in an address, and servers refuse very long ones.
    expect(go(full, "\u0c95".repeat(2000)).length).toBeLessThan(6000);
  });
});
