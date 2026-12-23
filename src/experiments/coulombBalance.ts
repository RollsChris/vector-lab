/** Coulomb's torsion balance, in his own units: degrees. The push is read as degrees of twist in the wire. */

/** With the top at 0 the charged balls rested 36 degrees apart, so the push there is 36. */
const FIRST = 36;
/** Push times gap squared never changes: 36 x 36 x 36. */
const PUSH = FIRST ** 3;
/** The balls touch here, so the gap can't get any smaller. */
export const TOUCHING = 7;

/** All the twist in the wire: the turn at the top plus how far the ball has swung at the bottom. */
export const twist = (turn: number, gap: number) => turn + gap;

/** How far to turn the top to hold the balls at this gap. */
export const turnFor = (gap: number) => PUSH / gap ** 2 - gap;

/** Where the ball comes to rest: the gap at which the push equals the twist. */
export function restGap(turn: number): number {
  let near = 1, far = 180;
  for (let i = 0; i < 60; i++) {
    const gap = (near + far) / 2;
    if (PUSH / gap ** 2 > twist(turn, gap)) near = gap; else far = gap;
  }
  return (near + far) / 2;
}

export interface Swing { gap: number; speed: number }

/** Moves the hanging ball on by dt seconds. The paper vane on the far end damps the swing. */
export function settle({ gap, speed }: Swing, turn: number, charged: boolean, dt: number): Swing {
  const steps = Math.max(1, Math.ceil(dt * 480)), h = dt / steps;
  for (let i = 0; i < steps; i++) {
    const push = charged ? PUSH / gap ** 2 : 0;
    const stiffness = 1 + (charged ? (2 * PUSH) / gap ** 3 : 0);
    speed += (3 * (push - twist(turn, gap)) - 1.1 * Math.sqrt(3 * stiffness) * speed) * h;
    gap += speed * h;
    if (gap < TOUCHING) { gap = TOUCHING; speed = 0; }
  }
  return { gap, speed };
}
