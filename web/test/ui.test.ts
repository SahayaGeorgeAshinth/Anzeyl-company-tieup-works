// The shared parts of every page: menu, colours, focus and the modes a browser can be in. There is no browser here, so
// these read the markup and the styles.
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, it, expect } from "vitest";
import { MarqueeTrack } from "../src/components/MarqueeTrack";
import { Nav } from "../src/components/Nav";

const css = (f: string) => readFileSync(new URL(`../src/app/${f}`, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
const main = css("globals.css"), forms = css("styles/forms.css"), all = main + forms + css("styles/tools.css");
/** Everything inside the @media blocks with this condition. */
const media = (cond: string, text = main) => {
  let out = "";
  for (let i = text.indexOf(`@media(${cond}){`); i >= 0; i = text.indexOf(`@media(${cond}){`, i + 1)) {
    let depth = 0, j = text.indexOf("{", i);
    const from = j + 1;
    do { if (text[j] === "{") depth++; else if (text[j] === "}") depth--; j++; } while (depth && j < text.length);
    out += `${text.slice(from, j - 1)}\n`;
  }
  return out;
};
const token = (n: string) => main.match(new RegExp(`--${n}:(#[0-9a-f]{6})`))![1]!;
const light = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i]!, 0);
const contrast = (a: string, b: string) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05); };

describe("the menu on phones", () => {
  it("has its button before the links, so Tab goes from one into the other", () => {
    const html = renderToStaticMarkup(createElement(Nav, { bizGuides: true }));
    expect(html.indexOf('class="menu"')).toBeGreaterThan(0);
    expect(html.indexOf('class="menu"')).toBeLessThan(html.indexOf('id="navlist"'));
    expect(main).toMatch(/\.menu\{[^}]*order:1/);
  });
  it("is not covered by the bars at the bottom", () => {
    expect(media("max-width:640px")).toContain("body:has(nav ul.open) .dock{display:none}");
    expect(media("max-width:900px")).toContain("body:has(nav ul.open) .gabar{display:none}");
    expect(readFileSync(new URL("../../scripts/preview/build.mjs", import.meta.url), "utf8")).toContain("body:has(nav ul.open) .pvbar{display:none}");
  });
});

describe("keyboard focus", () => {
  it("is not left under the call bar when the page scrolls to it", () => expect(media("max-width:640px")).toMatch(/html\{scroll-padding-bottom:calc\(\d+px \+ env\(safe-area-inset-bottom\)\)\}/));
  it("shows on dark sections", () => {
    expect(all).not.toMatch(/\.btn\.or:focus-visible/); // more specific than the dark rule, so it would win there
    const tile = main.match(/\.dark \.cell\.cta:focus-visible\{outline-color:(#[0-9a-f]{6})\}/)![1]!;
    expect(contrast(tile, token("dk"))).toBeGreaterThan(3);
  });
});

describe("small text", () => {
  it("has a contrast of 4.5 or more", () => {
    expect(contrast(main.match(/\.mq span\{[^}]*?color:(#[0-9a-f]{6})/)![1]!, token("bg"))).toBeGreaterThan(4.5);
    expect(main).toMatch(/(^|\n)::placeholder\{color:var\(--grey\);opacity:1\}/);
    for (const ground of ["paper", "sf"]) expect(contrast(token("grey"), token(ground)), ground).toBeGreaterThan(4.5);
  });
});

describe("other ways a page is shown", () => {
  it("reduced motion: the industry strip shows each item once", () => {
    const html = renderToStaticMarkup(createElement(MarqueeTrack, { items: ["Retail", "Clinics"] }));
    expect(html.match(/<span>/g)).toHaveLength(2);
    expect(html.match(/<span class="again">/g)).toHaveLength(2);
    const rm = media("prefers-reduced-motion:reduce");
    expect(rm).toMatch(/\.mq div\{flex-wrap:wrap;width:auto/);
    expect(rm).toMatch(/\.mq \.again,[^{]*\.mq-pp\{display:none\}/);
  });
  it("no JavaScript: chat messages show, and the dead menu button gives way to the links", () => {
    for (const [, sel] of main.matchAll(/([^{}]*\.bub[^{}]*)\{[^}]*opacity:0/g)) expect(sel!.trim()).toMatch(/^\.js /);
    expect(main).toMatch(/html:not\(\.js\) :is\(\.menu,[^)]*\)\{display:none\}/);
    expect(media("max-width:900px")).toMatch(/html:not\(\.js\) nav ul\{display:flex/);
  });
  it("forced colours: parts drawn with a background get system colours", () => {
    const fc = media("forced-colors:active");
    for (const part of [".menu span", ".dots i", ".pick input:checked+span"]) expect(fc).toContain(part);
    expect(fc).toMatch(/\.pick input:checked\+span[^{]*\{forced-color-adjust:none;background:Highlight/);
  });
  it("print: the brief has no analytics question on it", () => expect(css("styles/tools.css")).toMatch(/body:has\(\.bf-brief\) :is\([^)]*\.gabar/));
});
