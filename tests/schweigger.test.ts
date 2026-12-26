import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { coil, swingsTo, THICK } from "../src/experiments/winding";

const at = ([x, y, z]: number[]) => new THREE.Vector3(x, y, z);
/** The closest two straight bits of wire come to each other, to within a small step. */
function apart(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, d: THREE.Vector3) {
  const line = new THREE.Line3(c, d), p = new THREE.Vector3(), near = new THREE.Vector3();
  let least = Infinity;
  for (let i = 0; i <= 200; i++) { p.lerpVectors(a, b, i / 200); line.closestPointToPoint(p, true, near); least = Math.min(least, p.distanceTo(near)); }
  return least;
}

/** Schweigger, 1820: one long wire that goes past the needle many times. */
describe("Schweigger's coil", () => {
  it("is one wire from one side of the battery to the other, however many loops it has", () => {
    for (let turns = 1; turns <= 24; turns++) {
      const wire = coil(turns);
      expect(wire[0]).toEqual([-9.5, 0.6, 4.6]);
      expect(wire.at(-1)).toEqual([-9.5, 0.6, -4.6]);
    }
  });
  it("goes over the needle one way and back underneath the other way, once for each loop", () => {
    for (const turns of [1, 2, 7, 12, 13, 20, 24]) {
      const wire = coil(turns), inside = (z: number) => Math.abs(z) > 4;
      let over = 0, under = 0;
      for (let i = 1; i < wire.length; i++) {
        const [a, b] = [wire[i - 1], wire[i]];
        if (Math.abs(a[0]) > 3 || Math.abs(b[0]) > 3 || !inside(a[2]) || !inside(b[2])) continue;
        if (a[1] > 2.6 && b[1] > 2.6 && a[2] > 0 && b[2] < 0) over++;
        if (a[1] < 1.9 && b[1] < 1.9 && a[2] < 0 && b[2] > 0) under++;
      }
      expect([over, under]).toEqual([turns, turns]);
    }
  });
  it("never runs through itself, which would be a short cut for the current", () => {
    for (let turns = 1; turns <= 24; turns++) {
      const wire = coil(turns).map(at);
      for (let i = 1; i < wire.length; i++) for (let j = i + 2; j < wire.length; j++) {
        const gap = apart(wire[i - 1], wire[i], wire[j - 1], wire[j]);
        if (gap < THICK) throw new Error(`${turns} loops: bits ${i} and ${j} are ${gap.toFixed(3)} apart`);
      }
    }
  });
  it("swings the red end left, because the charge over the needle runs away from you", () => {
    // Ampère’s rule: swim with the current, facing the needle, and its north end goes to your left. Over the needle and heading north, that is west.
    expect(swingsTo([[0, 3, 5], [0, 3, -5]])).toBe("left");
    expect(swingsTo([[0, 3, -5], [0, 3, 5]])).toBe("right"); // Ørsted’s first try, on the page before
    for (let turns = 1; turns <= 24; turns++) expect(swingsTo(coil(turns))).toBe("left");
  });
});
