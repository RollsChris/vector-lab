import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { STICK, beatAt, fallen, felt, gain, kick, leafPush, leftOver, ohm, OHM_READ, pile, rolled, slide, stretch, swing, tug, turning, WEDGE, bridge, crawl, crystal, dropCharge, dynamo, field, filled, held, hover, laid, looped, METAL, paths, steadied, tapped, warmth } from "../src/experiments/models";
import vm from "node:vm";
import type { Stop } from "../src/experiments/path";

/** The real path script, with whatever the browser had saved. */
function loadPath(saved: Record<string, unknown> = {}) {
  const window = {} as Pick<Window, "discoveryPath">;
  const localStorage = { getItem: (key: string) => (key in saved ? JSON.stringify(saved[key]) : null) };
  vm.runInNewContext(fs.readFileSync("public/electronics/discovery-path.js", "utf8"), { window, localStorage });
  return window.discoveryPath;
}
const STOPS: Stop[] = loadPath().stops;

describe("the sums behind the experiments", () => {
  it("Ohm's rule lands within 1.5% of every reading he took on 8 January 1826", () => {
    expect(Object.keys(OHM_READ)).toHaveLength(8);
    for (const [inches, read] of Object.entries(OHM_READ)) expect(Math.abs(ohm(+inches) - read) / read, `${inches} inches`).toBeLessThan(0.015);
  });
  it("half the push gives half the current", () => expect(ohm(2, 0.5)).toBeCloseTo(163.7, 1));
  it("Galileo: 1, 4, 9 and 16 along for 1, 2, 3 and 4 beats", () => {
    expect([1, 2, 3, 4].map(rolled)).toEqual([1, 4, 9, 16]);
    expect(beatAt(16)).toBe(4);
  });
  it("Ørsted: 45 degrees when the wire matches the Earth, and the other way when reversed", () => {
    expect(swing(1)).toBeCloseTo(45);
    expect(swing(-1)).toBeCloseTo(-45);
    expect(swing(50)).toBeLessThan(90);
  });
  it("Gilbert: too weak to move the needle from 14 inches, strong enough up close, and either end will do", () => {
    expect(tug(0.96, 14)).toBeLessThan(STICK);
    expect(tug(0.96, 5)).toBeGreaterThan(STICK);
    expect(tug(0.5 + Math.PI, 5)).toBeCloseTo(tug(0.5, 5));
  });
});

describe("the timeline", () => {
  const page = fs.readFileSync("public/electronics/discovery-clicks.js", "utf8");
  it("covers all 36 lessons, once each", () => {
    const lessons = STOPS.flatMap((s) => s.lessons);
    expect(new Set(lessons).size).toBe(36);
    expect(lessons).toHaveLength(36);
    for (const id of lessons) expect(page, id).toMatch(new RegExp(`(^|[\\s{,'"])${id}['"]?\\s*:`, "m"));
  });
  it("only leaves date order where a stop says why", () => {
    const year = (s: Stop) => (/BC/.test(s.when) ? -1 : 1) * (s.id === "lever" ? 250 : +/\d+/.exec(s.when)![0]);
    let latest = -Infinity;
    for (const s of STOPS) {
      if (s.early) continue;
      expect(year(s), s.id).toBeGreaterThanOrEqual(latest);
      latest = year(s);
    }
    expect(STOPS.filter((s) => s.early).map((s) => s.id)).toEqual(["gilbert", "faraday-lines", "kirchhoff"]);
  });
  it("keeps one count for experiments and lessons", () => {
    const fresh = loadPath().state();
    expect([fresh.count, fresh.total, fresh.started, fresh.next?.id]).toEqual([0, 26, false, "gilbert"]);
    const some = loadPath({
      "ink.path.v1": { beats: { gilbert: 8 }, done: ["gilbert"] },
      // Old ticks came from `done`. Reading a lesson to the end now counts too.
      "ink.discovery.v1": { last: "lever", lever: { done: true }, scale: { read: true }, motion: { done: true } },
    }).state();
    // The lever is an experiment now, so reading its old lesson no longer finishes it.
    expect([some.count, some.next?.id]).toEqual([1, "rods"]);
    expect(some.href(some.next!)).toBe("/electronics/experiment.html#rods");
  });
  it("hands every stop on to the next one", () => {
    for (const s of STOPS) expect(s.leaves, s.id).toMatch(/[.?]$/);
    const path = loadPath();
    expect([path.before("gilbert"), path.before("rods")?.id, path.after("black")]).toEqual([undefined, "gilbert", undefined]);
  });
  it("copes with broken saved progress", () => {
    const window = {} as Pick<Window, "discoveryPath">;
    vm.runInNewContext(fs.readFileSync("public/electronics/discovery-path.js", "utf8"), { window, localStorage: { getItem: () => "{oops" } });
    expect(window.discoveryPath.state().count).toBe(0);
  });
  it("has a picture for every stop you can run", () => {
    for (const s of STOPS.filter((x) => x.play)) expect(fs.existsSync(`public/electronics/path/${s.id}.jpg`), s.id).toBe(true);
  });
});

describe("the sums behind the second batch", () => {
  it("Hooke: the same stretch for every weight, and none left over inside the limit", () => {
    expect([1, 2, 3, 5].map(stretch)).toEqual([10, 20, 30, 50]);
    expect(leftOver(70)).toBe(0);
    expect(leftOver(95)).toBeCloseTo(20);
  });
  it("Atwood: 3, 12 and 27 inches in 1, 2 and 3 seconds, and 24 more inches in 2 seconds once the bar is off", () => {
    expect([1, 2, 3].map((t) => fallen(t, 3, 6))).toEqual([3, 12, 27]);
    expect(fallen(4, 2, 6) - fallen(2, 2, 6)).toBe(24);
    expect([gain(2, 1), gain(1, 2), gain(2, 2)]).toEqual([12, 3, 6]);
  });
  it("Du Fay: like kinds push, unlike and uncharged things are pulled, and the leaf floats where push meets weight", () => {
    expect(leafPush(1, 1, 3.2)).toBeCloseTo(2);
    expect(leafPush(1, -1, 3.2)).toBeLessThan(0);
    expect(leafPush(0, 1, 2)).toBeLessThan(0);
  });
  it("Volta: ten pairs make 7.6 volts, and he felt them where his letter says", () => {
    expect(pile(10)).toBeCloseTo(7.6);
    expect([2, 3, 20, 45].map(felt)).toEqual(["nothing yet", "a slight shock in the fingers", "it reaches the elbow", "it reaches both shoulders"]);
  });
  it("Faraday: nothing while still, the other way coming out, and twice the kick in half the time", () => {
    const best = (seconds: number, coils = 1) => Math.max(...Array.from({ length: 1101 }, (_, i) => kick(i / 100, 11 / seconds, coils)));
    expect(kick(3, 0)).toBe(0);
    expect(kick(6, -5)).toBeLessThan(0);
    expect([2, 1, 0.5].map((s) => best(s))).toEqual([3, 6, 12].map((n) => expect.closeTo(n, 5)));
    expect(best(1, 3)).toBeCloseTo(18);
  });
});

describe("before electricity", () => {
  it("Archimedes: one weight at 48, four at 12 and six at 8 all match two at 24", () => {
    expect([[1, 48], [4, 12], [6, 8]].map(([n, out]) => turning(n, out))).toEqual([48, 48, 48]);
    expect(turning(2, 24)).toBe(48);
  });
  it("Stevin: four balls on the long slope match two on the short one, and three or five don't", () => {
    expect(slide(4, WEDGE.long)).toBeCloseTo(slide(2, WEDGE.short));
    expect(slide(3, WEDGE.long)).toBeLessThan(slide(2, WEDGE.short));
    expect(slide(5, WEDGE.long)).toBeGreaterThan(slide(2, WEDGE.short));
  });
});

describe("the rest of the story", () => {
  it("Faraday's lines: 36, 9 and 1 at one, two and six steps", () => expect([1, 2, 6].map(field)).toEqual([36, 9, 1]));
  it("Rumford: his own thermometer readings", () => expect([0, 60, 90, 120, 140, 150].map(warmth)).toEqual([60, 107, 142, 178, 200, 212]));
  it("Schweigger: 3 degrees for one loop, 45 for twenty", () => {
    expect(looped(1)).toBeCloseTo(2.86, 1);
    expect(looped(20)).toBeCloseTo(45);
  });
  it("Pixii: one wave to a turn, and taller when it's faster", () => {
    const tops = (n: number) => { const v = Array.from({ length: 1001 }, (_, i) => dynamo(i / 1000, n)); return v.filter((x, i) => i > 0 && i < 1000 && x > v[i - 1] && x >= v[i + 1]).length; };
    expect([1, 4, 5].map(tops)).toEqual([1, 4, 5]);
    expect(dynamo(1 / 16, 4)).toBeCloseTo(4);
  });
  it("Faraday's silver: 112, 224 and 112 again, with 33 of copper", () => {
    expect([laid(1, 100), laid(1, 200), laid(0.5, 200), laid(1, 100, METAL.copper)].map(Math.round)).toEqual([112, 224, 112, 33]);
  });
  it("two plates: 10 for each volt, and double for half the gap or for shellac", () => {
    expect([held(2), held(5), held(4), held(4, 1), held(4, 2, 2)]).toEqual([20, 50, 40, 80, 80]);
  });
  it("Poggendorff: 1, 0.5 and 1.1 volts", () => expect([50, 25, 55].map(tapped)).toEqual([1, 0.5, 1.1]));
  it("Wheatstone: 2, 4 and 8 mA, and a needle that sits still at 600 and 400 ohms", () => {
    expect([1, 2, 4].map((n) => paths(n))).toEqual([2, 4, 8]);
    expect(bridge(1, 1, 6, 6)).toBeCloseTo(0);
    expect(bridge(1, 2, 4, 8)).toBeCloseTo(0);
    expect(Math.sign(bridge(1, 1, 2, 6))).toBe(-Math.sign(bridge(1, 1, 9, 6)));
  });
  it("the cable: the far end is half full after 1, 4 and 9 beats", () => {
    expect([1, 2, 3].map((n) => crawl(n) / crawl(1))).toEqual([1, 4, 9].map((n) => expect.closeTo(n, 6)));
    for (const n of [1, 2, 3]) expect(filled(1, crawl(n), n)).toBeCloseTo(0.5, 2);
    expect(filled(0.1, 0.2, 2)).toBeGreaterThan(filled(0.9, 0.2, 2));
  });
  it("Braun: 0.1, 0.3, 0.9 and 2.7, and nothing backwards", () => {
    expect([0.5, 0.55, 0.6, 0.65].map(crystal)).toEqual([0.1, 0.3, 0.9, 2.7].map((n) => expect.closeTo(n, 6)));
    expect(crystal(-0.55)).toBe(0);
  });
  it("Millikan: 1, 2, 3 and 4 lumps of 1.6", () => {
    expect([1, 2, 3, 4].map(hover)).toEqual([1200, 600, 400, 300]);
    expect([1, 2, 3, 4].map((n) => dropCharge(hover(n)))).toEqual([1.6, 3.2, 4.8, 6.4].map((n) => expect.closeTo(n, 6)));
  });
  it("Black: 9.9 fresh and 9.8 half worn out", () => expect([1000, 500].map((g) => steadied(g).toFixed(1))).toEqual(["9.9", "9.8"]));
});
