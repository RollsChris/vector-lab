import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

/** The short "click" steps on every Discovery lesson: the sums are right and each idea is built on earlier ones. */
interface Step { say: string; math: string; show: unknown }
interface Past { none?: string; year: number; when: string; who: string; did: string; saw: string; link: [string, string]; aside?: string; data?: { rows: (string | number)[][] } }
interface Click { past: Past; so: string; but: string; move: string; steps: Step[]; aha: string; key?: string }

const DIR = path.resolve(__dirname, "../public/electronics");
const page = fs.readFileSync(path.join(DIR, "discovery.html"), "utf8");
const window = {} as { discoveryClicks: Record<string, Click> };
vm.runInContext(fs.readFileSync(path.join(DIR, "discovery-clicks.js"), "utf8"), vm.createContext({ window }));
const clicks = window.discoveryClicks;
const order = [...page.matchAll(/^ id:'(\w+)',name:/gm)].map((m) => m[1]);
const words = (text: string) => text.replace(/<[^>]+>/g, "").trim().split(/\s+/).length;

/** "6 V ÷ 2 kΩ" → 3. Returns null when the text is not a plain sum. */
function work(text: string): number | null {
  const sum = text
    .replace(/(\d),(?=\d{3})/g, "$1")
    .replace(/²/g, "**2")
    .replace(/peak-to-peak|each( second)?|per volt|µC|µF|k?Ω|m\/s|m[AVCgs]|mm|kg|cm|Hz|[VACJNsm°](?![a-z])/g, "")
    .replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-").trim();
  return /\d/.test(sum) && /^[\d\s.()*/+-]+$/.test(sum) ? Number(vm.runInNewContext(sum)) : null;
}

describe("discovery click steps", () => {
  it("covers all 36 lessons", () => {
    expect(order).toHaveLength(36);
    expect(Object.keys(clicks).sort()).toEqual([...order].sort());
  });

  it.each(order)("%s is short: 3 to 5 steps, one line of maths each", (id) => {
    const { steps, aha, move } = clicks[id];
    expect(steps.length).toBeGreaterThanOrEqual(3);
    expect(steps.length).toBeLessThanOrEqual(5);
    for (const step of steps) {
      expect(words(step.say), step.say).toBeLessThanOrEqual(32);
      expect(step.math).toBeTruthy();
    }
    expect(words(aha), aha).toBeLessThanOrEqual(36);
    expect(move).toBeTruthy();
  });

  it.each(order)("%s says why it comes next", (id) => {
    const { so, but } = clicks[id];
    expect(so).toBeTruthy();
    expect(but).toBeTruthy();
    expect(words(`${so} ${but}`)).toBeLessThanOrEqual(48);
  });

  it.each(order)("%s shows the real experiment, or says there isn't one", (id) => {
    const { past } = clicks[id];
    if (past.none) return;
    expect(words(past.did), past.did).toBeLessThanOrEqual(50);
    expect(words(past.saw), past.saw).toBeLessThanOrEqual(45);
    expect(past.when && past.who).toBeTruthy();
    expect(past.link[1]).toMatch(/^https:/);
  });

  it("follows history, and says so when it doesn't", () => {
    let latest = -Infinity;
    for (const id of order) {
      const { past } = clicks[id];
      if (past.none || past.aside) continue;
      expect(past.year, id).toBeGreaterThanOrEqual(latest);
      latest = past.year;
    }
    expect(order.filter((id) => clicks[id].past.aside)).toEqual(["static", "field", "divider", "parallel"]);
  });

  it("copies Galileo's and Coulomb's readings correctly", () => {
    const galileo = clicks.speedup.past.data!.rows as number[][];
    expect(galileo.map((r) => r[1])).toEqual([33, 130, 298, 526, 824, 1192, 1620, 2104]);
    galileo.slice(1).forEach((row, i) => {
      expect(row[2]).toBe(row[1] - galileo[i][1]);
      expect(row[3]).toBe(row[2] - galileo[i][2]);
    });
    expect(clicks.distance.past.data!.rows).toEqual([["36°", 36], ["18°", 144], ["8½°", "575½"]]);
  });

  it("is listed in the site search in the same order", () => {
    const catalogue = JSON.parse(fs.readFileSync(path.join(DIR, "catalogue.json"), "utf8")) as { kind: string; href: string }[];
    expect(catalogue.filter((e) => e.kind.startsWith("Discovery")).map((e) => e.href.split("#")[1])).toEqual(order);
  });

  it("only reuses ideas from earlier lessons", () => {
    for (const id of order)
      for (const { math } of clicks[id].steps)
        for (const from of math.split(" ← ")[1]?.split(",") ?? []) {
          expect(order, `${id} reuses ${from}`).toContain(from);
          expect(order.indexOf(from), `${id} reuses ${from}`).toBeLessThan(order.indexOf(id));
        }
  });

  it("gets every sum right", () => {
    let checked = 0;
    for (const id of order)
      for (const { math } of clicks[id].steps)
        for (const part of math.split(" ← ")[0].split(" · ")) {
          const values = part.split(/[=≈]/).map(work);
          for (let i = 1; i < values.length; i++) {
            const [a, b] = [values[i - 1], values[i]];
            if (a === null || b === null) continue;
            checked++;
            expect(Math.abs(a - b), `${id}: ${part}`).toBeLessThanOrEqual(Math.abs(b) * 0.005 + 1e-9);
          }
        }
    expect(checked).toBeGreaterThan(80);
  });
});
