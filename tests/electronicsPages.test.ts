import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { publicParts } from "../scripts/sync-parts.mjs";
import type { CatalogueEntry } from "../src/home/types";

/** Integrity of the static electronics pages: every link lands, and nothing private ships. */
const DIR = path.resolve(__dirname, "../public/electronics");
const pages = fs.readdirSync(DIR).filter((name) => name.endsWith(".html"));
const read = (name: string) => fs.readFileSync(path.join(DIR, name), "utf8");
const catalogue = JSON.parse(read("catalogue.json")) as CatalogueEntry[];

describe("electronics pages", () => {
  it("has all 28 public pages", () => {
    expect(pages).toHaveLength(28);
  });

  it.each(pages)("%s only links to files that exist", (page) => {
    const targets = [...read(page).matchAll(/["'`|]((?:\.\.\/)?[\w%.-]+\.(?:html|json|jpg))(?=[#"'`|])/g)].map((m) => m[1]);
    // Built pages (3D ones) live in electronics/, and are served from the same address.
    const missing = targets.filter((target) => ![DIR, path.resolve(__dirname, "../electronics")].some((dir) => fs.existsSync(path.join(dir, decodeURIComponent(target)))));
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

interface Part { id: string; name: string; type: string; qty: number | null; seen: boolean; note?: string; pic?: boolean }
interface Need { part?: string; qty: number; name?: string; value?: boolean }
interface Guide { id: string; page?: string; name: string; picture?: string; fitting?: { picture: string }; mount?: { picture: string }; scope?: { picture: string }; needs: Need[]; wires: string[][]; vary: [string, number, number, number, number, (x: number) => string] }
interface KitCheck { builds: Record<string, Need[]>; state(need: Need): [string, string] }

/** Runs the real data and kit-check scripts against a stub page. */
function loadKit() {
  const window = {} as { partsList: Part[]; buildGuides: Guide[]; kitCheck: KitCheck };
  const document = { createElement: () => ({}), head: { append() {} }, getElementById: () => null, querySelectorAll: () => [] };
  const context = vm.createContext({ window, document, location: { pathname: "/electronics/parts.html" } });
  for (const file of ["parts-data.js", "bench-builds.js", "kit-check.js"]) vm.runInContext(read(file), context);
  return window;
}

describe("parts list and build guides", () => {
  const { partsList, buildGuides, kitCheck } = loadKit();

  it("publishes only what a build needs", () => {
    const [part] = publicParts({
      parts: [
        { id: "a", name: "A", type: "Boards", qty: 1, where: "Loft", sure: 80, check: "count them", note: "Runs on 5 V. Set aside for the Hermes desk robot.", link: "x" },
        { id: "b", name: "B", type: "Unidentified", qty: 1 },
      ],
    });
    expect(part).toEqual({ id: "a", name: "A", type: "Boards", qty: 1, seen: true, note: "Runs on 5 V." });
    const allowed = ["id", "name", "type", "qty", "seen", "note", "words", "pic"];
    for (const p of partsList) {
      expect(Object.keys(p).filter((key) => !allowed.includes(key)), p.id).toEqual([]);
      expect(JSON.stringify(p)).not.toMatch(/chris|hermes/i);
    }
    expect(partsList.some((p) => p.type === "Unidentified")).toBe(false);
  });

  it("publishes a photo only for the parts that say so, with no hidden camera details", () => {
    const pictures = fs.readdirSync(path.join(DIR, "part-photos"));
    expect(pictures.sort()).toEqual(partsList.filter((p) => p.pic).map((p) => `${p.id}.jpg`).sort());
    for (const name of pictures) {
      const bytes = fs.readFileSync(path.join(DIR, "part-photos", name)).toString("latin1");
      expect(bytes, name).not.toMatch(/Exif\0|ns\.adobe\.com|Photoshop 3/);
    }
    const [own, card, booklet] = publicParts({
      parts: [
        { id: "a", name: "A", type: "Boards", qty: 1, pic: "photo" },
        { id: "b", name: "B", type: "Boards", qty: 1, pic: "card" },
        { id: "c", name: "C", type: "Boards", qty: 1, pic: "photo", note: "Only the booklet is on the bench." },
      ],
    });
    expect([own.pic, card.pic, booklet.pic]).toEqual([true, undefined, undefined]);
  });

  it("only asks for parts the list knows", () => {
    const ids = new Set(partsList.map((p) => p.id));
    expect(ids.size).toBe(partsList.length);
    for (const [id, needs] of Object.entries(kitCheck.builds))
      for (const need of needs) expect(need.part ? ids.has(need.part) : !!need.name, `${id}: ${need.part ?? need.name}`).toBe(true);
  });

  it("says have, check or get honestly", () => {
    expect(kitCheck.state({ part: "dht11", qty: 1 })[0]).toBe("have");
    expect(kitCheck.state({ part: "pn2222", qty: 3 })).toEqual(["get", "Get 1 more"]);
    expect(kitCheck.state({ part: "nrf24", qty: 2 })[0]).toBe("check");
    expect(kitCheck.state({ part: "res-box", qty: 1, value: true })[0]).toBe("check");
    expect(kitCheck.state({ qty: 1, name: "LM386" })[0]).toBe("get");
  });

  it("lists every build guide among the projects on the electronics home page", () => {
    for (const guide of buildGuides) expect(read("index.html")).toContain(`<a href="${guide.page ?? `bench-builds.html#${guide.id}`}"><b>${guide.name}</b>`);
  });

  it("lists every part breakdown under Components on the electronics home page", () => {
    const window = {} as { sensorPages: { id: string }[] };
    vm.runInNewContext(read("sensors.js"), { window });
    const home = read("index.html");
    const components = home.slice(home.indexOf('<section id="components"'), home.indexOf('<section id="lessons"'));
    expect(window.sensorPages.length).toBeGreaterThan(0);
    for (const part of window.sensorPages) expect(components, part.id).toContain(`href="sensors.html#${part.id}"`);
  });

  it("lists every build guide in the search, and each slider gives an answer", () => {
    for (const guide of buildGuides) {
      for (const picture of [guide.picture, guide.fitting?.picture, guide.mount?.picture, guide.scope?.picture]) if (picture) expect(fs.existsSync(path.join(DIR, picture)), picture).toBe(true);
      expect(catalogue.find((entry) => entry.href === (guide.page ?? `bench-builds.html#${guide.id}`))?.name).toBe(guide.name);
      if (guide.page) continue; // It has a page of its own, with its own tests.
      const [, min, max, , start, answer] = guide.vary;
      for (const x of [min, start, max]) expect(answer(x)).not.toMatch(/NaN|undefined|Infinity/);
    }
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
    const built = fs.readdirSync(path.resolve(__dirname, "../electronics"));
    const missing = catalogue.filter((entry) => ![...pages, ...built].includes(entry.href.split("#")[0]));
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
