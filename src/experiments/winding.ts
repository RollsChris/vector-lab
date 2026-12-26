import type { V } from "./stage";

/** Schweigger's coil as one long wire: from the battery, round and round the compass, and back to the battery. */

/** How thick the wire is. */
export const THICK = 0.17;
const LONG = 4.6, LOW = 1.15, TALL = 4.3; // half the coil's length, and how low and high it goes
const INNER = 1.1, STEP = 0.19, LAYER = 0.22, SIDE = 6; // the gap you see the needle through, and six loops each side of it

/** Where each loop sits. The first twelve go left to right, close to the gap first. The rest go back over the top of them,
 * one place closer in, so the two layers never touch where they meet. */
function places(turns: number) {
  const first = Math.min(turns, SIDE * 2), second = turns - first;
  const row = (count: number, inner: number) => {
    const left = Math.ceil(count / 2);
    return Array.from({ length: count }, (_, i) => (i < left ? -(inner + STEP * (left - 1 - i)) : inner + STEP * (i - left)));
  };
  return [...row(first, INNER).map((x) => ({ x, out: 0 })), ...row(second, INNER - STEP).map((x) => ({ x: -x, out: LAYER }))];
}

/** Every corner of the wire, in the order the charge meets them. */
export function coil(turns: number): V[] {
  const loops = places(turns), last = loops[loops.length - 1];
  const end = { x: last.x + (last.out ? -STEP : STEP), out: last.out };
  const wire: V[] = [[-9.5, 0.6, 4.6], [-6, 0.4, 6]];
  loops.forEach(({ x, out }, i) => {
    const next = loops[i + 1] ?? end;
    // Up the front, over the needle, down the back, then underneath and across to where the next loop starts.
    wire.push([x, LOW - out, LONG + out], [x, TALL + out, LONG + out], [x, TALL + out, -LONG - out], [x, LOW - next.out, -LONG - out]);
  });
  wire.push([end.x, LOW - end.out, LONG + end.out], [end.x, 0.68, 4.2], [-4.9, 0.68, 4.2], [-5.4, 0.35, 3], [-6.2, 0.35, -4], [-9.5, 0.6, -4.6]);
  return wire;
}

/** Which way the needle's red end swings. North is away from you, and the wire is given in the order the charge meets it.
 * Ampère's rule: swim with the charge, facing the needle, and the red end goes to your left. Over the needle, heading away, that is left. */
export function swingsTo(wire: V[]): "left" | "right" {
  const over = wire.findIndex(([, y, z], i) => i > 0 && y > 2.6 && wire[i - 1][1] > 2.6 && z * wire[i - 1][2] < 0);
  return wire[over][2] < 0 ? "left" : "right";
}
