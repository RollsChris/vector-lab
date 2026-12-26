import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { curveXY, updateCurveXY } from "../src/lessons/helpers";

/** The bits of line that get drawn, each as [x1, y1, x2, y2]. */
function drawn(line: THREE.Line): number[][] {
  const p = line.geometry.getAttribute("position"), { start, count } = line.geometry.drawRange, end = Math.min(p.count, start + count);
  const pair = line instanceof THREE.LineSegments, bits: number[][] = [];
  for (let i = start; i + 1 < end; i += pair ? 2 : 1) bits.push([p.getX(i), p.getY(i), p.getX(i + 1), p.getY(i + 1)]);
  return bits;
}

describe("a drawn graph", () => {
  it("draws nothing where the function has no value", () => {
    const bits = drawn(curveXY(Math.sqrt, -4, 4, 8, 0));
    expect(bits.map((b) => b[0])).toEqual([0, 1, 2, 3]);
    expect(bits.at(-1)).toEqual([3, Math.fround(Math.sqrt(3)), 4, 2]);
  });
  it("leaves a gap where one point is missing, instead of dropping to zero", () => {
    const bits = drawn(curveXY((x) => (x === 1 ? NaN : x + 5), 0, 4, 4, 0));
    expect(bits).toEqual([[2, 7, 3, 8], [3, 8, 4, 9]]);
  });
  it("can go from a graph with gaps to a whole one and back", () => {
    const line = curveXY(Math.sqrt, -4, 4, 8, 0);
    updateCurveXY(line, (x) => x * x, -4, 4, 8);
    expect(drawn(line)).toHaveLength(8);
    updateCurveXY(line, Math.sqrt, -4, 4, 8);
    expect(drawn(line)).toHaveLength(4);
    updateCurveXY(line, () => NaN, -4, 4, 8);
    expect(drawn(line)).toHaveLength(0);
  });
});
