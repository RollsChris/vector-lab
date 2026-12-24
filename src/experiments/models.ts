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

/** Hooke: how far our spring stretches, in millimetres, for this many weights. Past its limit it stays partly stretched. */
export const PER_WEIGHT = 10, LIMIT = 70;
export const stretch = (weights: number) => weights * PER_WEIGHT;
export const leftOver = (furthest: number) => Math.max(0, furthest - LIMIT) * 0.8;

/** Atwood, 1784: the speed gained each second, in inches per second. One pull on the standard load gives 6. */
export const gain = (pull: number, load: number) => (6 * pull) / load;
/** How far it has fallen, in inches, when the extra bar pulls for `held` seconds and is then lifted off. */
export const fallen = (time: number, held: number, each: number, start = 0) => {
  const on = Math.min(time, held);
  return start * time + (each * on * on) / 2 + each * held * Math.max(0, time - held);
};

/** Volta: roughly what each copper and zinc pair gives with salt water between them, in volts. */
export const PAIR = 0.76;
export const pile = (pairs: number) => pairs * PAIR;
/** What Volta said he felt, from his letter of 20 March 1800. */
export const felt = (pairs: number) => (pairs < 3 ? "nothing yet" : pairs < 20 ? "a slight shock in the fingers" : pairs < 40 ? "it reaches the elbow" : "it reaches both shoulders");

/** Faraday: how much of the magnet's field goes through the coil when the magnet is this far out. */
export const through = (out: number) => 1 / (1 + Math.exp((out - 6) / 0.8));
export const FAR = 11;
/** The kick, for a magnet moving in at this speed. Pushed all the way in during one second, it peaks at 6. */
export const kick = (out: number, speed: number, coils = 1) => { const t = through(out); return ((coils * speed * 6) / FAR) * 4 * t * (1 - t); };

/** Du Fay: the push on a floating leaf from a rubbed thing this far away. Like kinds push it off, anything else pulls it in. */
export const FLOAT = 3.2, WEIGHT = 2;
export const leafPush = (leaf: number, thing: number, distance: number) => {
  const r = Math.max(distance, 0.5);
  if (!thing) return 0;
  return leaf ? leaf * thing * WEIGHT * (FLOAT / r) ** 2 : -WEIGHT * 14 / r ** 3;
};

/** Archimedes: how strongly a load turns the beam. Its size times how far out it hangs. */
export const turning = (weights: number, out: number) => weights * out;

/** Stevin's wedge: 4 high, with one slope 10 long and the other 5. */
export const WEDGE = { high: 4, long: 10, short: 5 };
/** How hard a string of balls pulls down its slope. The same drop spread over a longer slope pulls less. */
export const slide = (balls: number, slope: number) => (balls * WEDGE.high) / slope;
