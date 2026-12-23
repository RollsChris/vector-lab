import { describe, expect, it } from "vitest";
import { restGap, settle, turnFor, twist } from "../src/experiments/coulombBalance";

/** Coulomb, 1785: top at 0 -> 36 degrees apart; turned 126 -> 18; turned 567 -> 8.5 (the exact rule gives 9). */
describe("Coulomb's balance", () => {
  it("rests where Coulomb's did for his first two readings", () => {
    expect(restGap(0)).toBeCloseTo(36, 6);
    expect(restGap(126)).toBeCloseTo(18, 6);
  });
  it("lands within half a degree of his third", () => {
    expect(restGap(567)).toBeCloseTo(9, 6);
    expect(Math.abs(restGap(567) - 8.5)).toBeLessThanOrEqual(0.5 + 1e-6);
  });
  it("adds the turn at the top to the swing at the bottom", () => {
    expect(twist(126, 18)).toBe(144);
    expect(twist(567, 9)).toBe(576);
  });
  it("needs nine times the push at a third of the gap", () => {
    expect(turnFor(12)).toBeCloseTo(312, 6);
    expect(twist(312, 12)).toBe(9 * 36);
  });
  it("swings and comes to rest at the right gap, without the balls passing through each other", () => {
    for (const [from, turn, gap] of [[7, 0, 36], [36, 126, 18], [18, 567, 9], [9, 0, 36]]) {
      let state = { gap: from, speed: 0 }, closest = Infinity;
      for (let i = 0; i < 60 * 6; i++) { state = settle(state, turn, true, 1 / 60); closest = Math.min(closest, state.gap); }
      expect(state.gap, `turn ${turn}`).toBeCloseTo(gap, 1);
      expect(closest).toBeGreaterThanOrEqual(7);
    }
  });
  it("lets the balls touch when they are not charged", () => {
    let state = { gap: 30, speed: 0 };
    for (let i = 0; i < 60 * 6; i++) state = settle(state, 0, false, 1 / 60);
    expect(state.gap).toBeCloseTo(7, 1);
  });
});
