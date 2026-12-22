import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { mathsCatalogue } from "../build/mathsCatalogue";
import { CURRICULUM_ORDER } from "../src/curriculum/stages";
import { BRIDGES } from "../src/home/bridges";
import { absolute, search, type Hit } from "../src/home/search";
import type { CatalogueEntry, Subject } from "../src/home/types";

const ROOT = path.resolve(__dirname, "..");

/** Runs the real site-bar.js against a stub page, so the test reads the list the site uses. */
function siteSubjects(): Subject[] {
  const element = () => ({ setAttribute() {}, append() {}, replaceWith() {} });
  const window: { siteSubjects?: Subject[] } = {};
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, "public/site-bar.js"), "utf8"), {
    window,
    location: { pathname: "/" },
    document: { createElement: element, currentScript: element(), head: element() },
  });
  return window.siteSubjects!;
}

const subjects = siteSubjects();
const catalogueOf = (subject: Subject): CatalogueEntry[] =>
  subject.id === "maths"
    ? mathsCatalogue(ROOT)
    : JSON.parse(fs.readFileSync(path.join(ROOT, "public", absolute(subject, "catalogue.json")), "utf8"));
const all: Hit[] = subjects.flatMap((subject) =>
  catalogueOf(subject).map((entry) => ({ ...entry, subject: subject.name, href: absolute(subject, entry.href) })),
);

describe("subjects", () => {
  it("starts with maths and electronics, each with its own id", () => {
    expect(subjects.slice(0, 2).map((s) => s.name)).toEqual(["Maths", "Electronics"]);
    expect(new Set(subjects.map((s) => s.id)).size).toBe(subjects.length);
  });

  it("gives every subject a page and complete catalogue entries that land", () => {
    for (const subject of subjects) {
      const base = subject.id === "maths" ? ROOT : path.join(ROOT, "public");
      expect(fs.existsSync(path.join(base, subject.href)), subject.href).toBe(true);
      for (const entry of catalogueOf(subject)) {
        for (const key of ["kind", "name", "words", "href"] as const) expect(typeof entry[key], entry.name).toBe("string");
        const file = absolute(subject, entry.href).split("#")[0].replace(/^\//, "");
        // A page is either static (public/) or built, and a built one has to be named in the Vite config.
        const built = fs.existsSync(path.join(ROOT, file)) && fs.readFileSync(path.join(ROOT, "vite.config.ts"), "utf8").includes(`"${file}"`);
        expect(built || fs.existsSync(path.join(ROOT, "public", file)), entry.href).toBe(true);
      }
    }
  });
});

describe("maths catalogue", () => {
  it("leaves old lesson numbers out of the names", () => {
    expect(mathsCatalogue(ROOT).filter((e) => /^\d+[a-z]?\s*·/.test(e.name))).toEqual([]);
  });
  it("lists every lesson in teaching order", () => {
    expect(mathsCatalogue(ROOT).map((e) => e.href)).toEqual(CURRICULUM_ORDER.map((id) => `index.html#${id}`));
  });
});

describe("search", () => {
  it("finds pages in both subjects at once", () => {
    const found = new Set(search(all, "resonance").concat(search(all, "wave")).map((hit) => hit.subject));
    expect(found).toEqual(new Set(["Maths", "Electronics"]));
  });
  it("puts a match in the name first", () => {
    expect(search(all, "voltage divider")[0].name).toBe("Voltage divider");
    expect(search(all, "pythagoras")[0].href).toBe("/maths/index.html#pythagoras");
  });
  it("ignores accents, apostrophes and case", () => {
    expect(search(all, "OHMS LAW").map((hit) => hit.name)).toContain("Ohm’s law");
    expect(search(all, "thevenin").length).toBeGreaterThan(0);
  });
  it("finds nothing for blank or unknown words", () => {
    expect(search(all, "  ")).toEqual([]);
    expect(search(all, "zzzz")).toEqual([]);
  });
});

describe("bridges", () => {
  it("only joins pages that are in a catalogue", () => {
    const known = new Set(all.map((entry) => entry.href));
    expect(BRIDGES.flatMap((b) => [b.from, b.to]).filter((href) => !known.has(href))).toEqual([]);
  });
});
