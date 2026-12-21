import { describe, it, expect } from "vitest";
import { rules } from "../src/lib/rules";
import { safeNext } from "../src/lib/api";
import data from "../src/generated/content.json";

describe("form rules (mirror of the API)", () => {
  it("accepts Indian mobile numbers in common formats", () => {
    for (const p of ["9876543210", "98765 43210", "+91 98765 43210", "+91-98765-43210"]) expect(rules.phone!(p)).toBe(true);
    for (const p of ["12345", "5876543210", "98765"]) expect(rules.phone!(p)).not.toBe(true);
  });
  it("accepts names with Indian scripts and initials", () => {
    for (const n of ["Nagoor Meeran I", "Afsal Rahuman R.", "பிரியா", "D'Souza"]) expect(rules.name!(n)).toBe(true);
    expect(rules.name!("<b>x</b>")).not.toBe(true);
  });
});

describe("login redirect", () => {
  it("only allows same-site paths", () => {
    expect(safeNext("/mock-tests/x/")).toBe("/mock-tests/x/");
    for (const bad of ["//evil.example", "https://evil.example", "javascript:alert(1)", null]) expect(safeNext(bad)).toBe("/dashboard/");
  });
});

describe("public content", () => {
  it("never contains mock test answers", () => {
    for (const c of data.courses) for (const q of c.mock.questions) {
      expect(q).not.toHaveProperty("answer");
      expect(q).not.toHaveProperty("explain");
    }
  });
});
