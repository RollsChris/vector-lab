import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { STICK, beatAt, ohm, OHM_READ, rolled, swing, tug } from "../src/experiments/models";
import { STOPS } from "../src/experiments/path";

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
  it("has a picture for every stop you can run", () => {
    for (const s of STOPS.filter((x) => x.play)) expect(fs.existsSync(`public/electronics/path/${s.id}.jpg`), s.id).toBe(true);
  });
});
