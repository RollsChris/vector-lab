/** The sums behind the experiments, kept apart from the drawing so they can be tested. */

/** Galileo: how far the ball has rolled after this many beats. One beat takes it 1 unit. */
export const rolled = (beats: number) => beats ** 2;
/** Galileo: when the ball reaches a string, in beats. */
export const beatAt = (distance: number) => Math.sqrt(distance);

/** Ohm, 1826: the reading for a wire this many inches long. The rest of the loop counts as another 20¼ inches. */
export const REST = 20.25, PUSH = 7285;
export const ohm = (inches: number, heat = 1) => (heat * PUSH) / (REST + inches);
/** Ohm's own first series, 8 January 1826. */
export const OHM_READ: Record<number, number> = { 2: 326.75, 4: 300.5, 6: 277.75, 10: 238.25, 18: 190.75, 34: 134.5, 66: 83.25, 130: 48.5 };

/** Ørsted: how far the needle swings, in degrees. The current pulls it across; the Earth pulls it back north. */
export const swing = (current: number) => (Math.atan(current) * 180) / Math.PI;

/** Gilbert: the twist on a balanced needle, for how far off line it points and how far away the rubbed thing is. */
export const tug = (off: number, distance: number) => Math.sin(2 * off) * (5 / distance) ** 2;
/** The point the needle balances on isn't perfect: a weaker tug than this can't start it moving. */
export const STICK = 0.3;
