import { describe, expect, it } from "vitest";
import { compile1 } from "../src/math/expr";
import { mostTerms, taylorAt, taylorCoefficients } from "../src/math/taylor";

const near = (expr: string, a: number, n: number, x: number) => taylorAt(taylorCoefficients(expr, compile1(expr), a, n), a, x);

describe("Taylor polynomials", () => {
  it("get closer to sin(1) = 0.841470985 with every term, all the way up", () => {
    let last = Infinity;
    for (const n of [1, 3, 5, 7, 9, 11]) {
      const miss = Math.abs(near("sin(x)", 0, n, 1) - 0.8414709848078965);
      expect(miss).toBeLessThan(last);
      last = miss;
    }
    expect(last).toBeLessThan(1e-8);
  });
  it("have the coefficients in the textbook", () => {
    const want: Record<string, number[]> = {
      "sin(x)": [0, 1, 0, -1 / 6, 0, 1 / 120],
      "exp(x)": [1, 1, 1 / 2, 1 / 6, 1 / 24, 1 / 120],
      "1/(1-x)": [1, 1, 1, 1, 1, 1],
      "log(1+x)": [0, 1, -1 / 2, 1 / 3, -1 / 4, 1 / 5],
    };
    for (const [expr, list] of Object.entries(want)) taylorCoefficients(expr, compile1(expr), 0, 5).forEach((c, k) => expect(c).toBeCloseTo(list[k], 12));
  });
  it("work about a centre that isn’t zero", () => {
    expect(near("exp(x)", 2, 12, 2.5)).toBeCloseTo(12.182493960703473, 8);
    expect(near("1/(1-x)", -1, 12, -0.5)).toBeCloseTo(2 / 3, 6);
    expect(near("log(1+x)", 1, 12, 1.5)).toBeCloseTo(0.9162907318741551, 8);
    expect(near("sin(x)", 2, 12, 1)).toBeCloseTo(0.8414709848078965, 8);
  });
  it("stop at degree 4 for a formula you typed, where the slopes can only be estimated", () => {
    expect(mostTerms("sin(x)")).toBe(12);
    expect(mostTerms(" sin( x ) ")).toBe(12);
    expect(mostTerms("cos(x)")).toBe(4);
    const c = taylorCoefficients("cos(x)", Math.cos, 0, 12);
    expect(c).toHaveLength(5);
    [1, 0, -1 / 2, 0, 1 / 24].forEach((want, k) => expect(c[k]).toBeCloseTo(want, 4));
  });
  it("have nothing to copy where the function has no value", () => {
    for (const [expr, a] of [["1/(1-x)", 1], ["log(1+x)", -1], ["log(1+x)", -3], ["sqrt(x)", -2]] as const) expect(taylorCoefficients(expr, compile1(expr), a, 4)).toEqual([]);
  });
});
