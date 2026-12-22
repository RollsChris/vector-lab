import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import type { CatalogueEntry } from "../src/home/types";

/** Integrity of the static electronics pages: every link lands, and nothing private ships. */
const DIR = path.resolve(__dirname, "../public/electronics");
const pages = fs.readdirSync(DIR).filter((name) => name.endsWith(".html"));
const read = (name: string) => fs.readFileSync(path.join(DIR, name), "utf8");
const catalogue = JSON.parse(read("catalogue.json")) as CatalogueEntry[];

describe("electronics pages", () => {
  it("has all 19 public pages", () => {
    expect(pages).toHaveLength(19);
  });

  it.each(pages)("%s only links to files that exist", (page) => {
    const targets = [...read(page).matchAll(/["'`|]((?:\.\.\/)?[\w%.-]+\.(?:html|json|jpg))(?=[#"'`|])/g)].map((m) => m[1]);
    const missing = targets.filter((target) => !fs.existsSync(path.join(DIR, decodeURIComponent(target))));
    expect(missing).toEqual([]);
  });

  it.each(pages)("%s carries the shared site bar", (page) => {
    expect(read(page)).toContain('<body><script src="/site-bar.js"></script>');
  });

  it("keeps Chris's own bench out of the public site", () => {
    for (const file of fs.readdirSync(DIR)) expect(file).not.toMatch(/my.?bench/i);
    for (const page of pages) expect(read(page), page).not.toMatch(/my(%20|[ -])bench|window\.bench/i);
  });
});

describe("electronics catalogue", () => {
  it("lists every kind of page once", () => {
    const count = (test: RegExp) => catalogue.filter((entry) => test.test(entry.kind)).length;
    expect(count(/^Discovery/)).toBe(36);
    expect(count(/^Course/)).toBe(60);
    expect(count(/^Lookup/)).toBe(9);
    expect(new Set(catalogue.map((entry) => entry.kind + entry.name)).size).toBe(catalogue.length);
  });

  it("points every entry at a real page", () => {
    const missing = catalogue.filter((entry) => !pages.includes(entry.href.split("#")[0]));
    expect(missing).toEqual([]);
  });

  it("points discovery entries at steps the Discovery page defines", () => {
    const source = read("discovery.html");
    for (const entry of catalogue.filter((e) => e.kind.startsWith("Discovery"))) {
      expect(source).toMatch(new RegExp(`['"]${entry.href.split("#")[1]}['"]`));
    }
  });

  it("matches the lookup cards on the electronics home page", () => {
    const source = read("index.html");
    for (const entry of catalogue.filter((e) => e.kind === "Lookup")) {
      expect(source).toContain(`['${entry.href.split("#look-")[1]}','${entry.name}'`);
    }
  });
});
