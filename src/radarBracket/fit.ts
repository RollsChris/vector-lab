/**
 * Sizes for the sensor-on-servo assembly, in mm. The servo's shaft is the line x = 0, y = 0,
 * x points forward, and z = 0 is the underside of the bracket's foot.
 * The bracket's numbers come from its print file. The servo’s body is a measured 23.5 x 12.5; the rest is typical for a small blue one.
 */
export const BRACKET = { footTop: 3, grooveDepth: 0.8, slotFrom: 6.5, slotTo: 13 };
export const ARM = { thickness: 1.6, width: 5, half: 16, hub: 3.5 };
export const SERVO = { armTopAboveCase: 8.3, bossHeight: 4, bossRadius: 5.9, bumpTo: 8.6, bumpRadius: 2.9, front: 6.1, back: 17.4, halfWidth: 6.25 };
/** How far the bottom of the servo sits above the table in the printed stand. */
export const POCKET_FLOOR = 24;
export const SCREW_RADIUS = 1;
export const SWEEP = { from: 20, to: 160, step: 4 };

/** Height of the case top: the arm sits up inside the groove, so its top is at the groove's roof. */
export const caseTop = BRACKET.grooveDepth - SERVO.armTopAboveCase;

/** What a screw this long must pass through before its tip shows under the arm. */
export const grip = BRACKET.footTop - BRACKET.grooveDepth + ARM.thickness;

export type Verdict = { kind: "short" | "clear" | "hits"; poke: number; gap: number; on?: string };

/** Highest part of the servo under a point, or null when nothing is under it. */
function under(x: number, y: number): { z: number; name: string } | null {
  const r = SCREW_RADIUS;
  const top = caseTop + SERVO.bossHeight;
  if (Math.hypot(x, y) <= SERVO.bossRadius + r) return { z: top, name: "the round collar" };
  if (Math.hypot(x + SERVO.bumpTo - SERVO.bumpRadius, y) <= SERVO.bumpRadius + r) return { z: top, name: "the small bump beside the collar" };
  if (x <= SERVO.front + r && x >= -SERVO.back - r && Math.abs(y) <= SERVO.halfWidth + r) return { z: caseTop, name: "the top of the case" };
  return null;
}

/** Does a screw of this length, this far from the middle, touch the servo anywhere in the sweep? */
export function screwFit(length: number, out: number): Verdict {
  const poke = length - grip;
  const tip = BRACKET.footTop - length;
  if (poke < 0) return { kind: "short", poke, gap: Infinity };
  let gap = Infinity;
  let on: string | undefined;
  for (let angle = SWEEP.from; angle <= SWEEP.to; angle++) {
    const a = ((angle - 90) * Math.PI) / 180;
    for (const side of [out, -out]) {
      const hit = under(side * Math.cos(a), side * Math.sin(a));
      if (hit && tip - hit.z < gap) { gap = tip - hit.z; on = hit.name; }
    }
  }
  return { kind: gap > 0.3 ? "clear" : "hits", poke, gap, on };
}
