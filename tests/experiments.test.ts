import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { STICK, beatAt, fallen, felt, gain, kick, leafPush, leftOver, ohm, OHM_READ, pile, rolled, slide, stretch, swing, tug, turning, WEDGE } from "../src/experiments/models";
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
