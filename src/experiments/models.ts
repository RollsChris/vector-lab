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

/** Faraday's lines: the push on one unit of charge this far from the ball. The same thinning out as Coulomb's. */
export const field = (away: number) => 36 / away ** 2;

/** Rumford, 1798: his thermometer readings, minutes against degrees Fahrenheit. The water boiled at the last one. */
export const BORING: [number, number][] = [[0, 60], [60, 107], [90, 142], [120, 178], [140, 200], [150, 212]];
export const warmth = (minutes: number) => {
  const i = Math.max(1, BORING.findIndex(([m]) => m >= minutes)), [m0, f0] = BORING[i - 1], [m1, f1] = BORING[i];
  return f0 + ((f1 - f0) * (minutes - m0)) / (m1 - m0);
};

/** Schweigger: every loop gives the needle one more nudge. Twenty of them match the Earth's pull. */
export const looped = (loops: number) => swing(loops / 20);

/** Pixii: the push from a spinning magnet, this many seconds in. Faster turning gives more waves, and taller ones. */
export const dynamo = (time: number, turnsEach: number) => Math.sin(2 * Math.PI * turnsEach * time) * turnsEach;

/** Faraday, 1833: milligrams of metal laid down by each coulomb of charge. */
export const METAL = { silver: 1.118, copper: 0.329 };
export const laid = (amps: number, seconds: number, each = METAL.silver) => amps * seconds * each;

/** Two plates: the charge held on each one. Nearer plates hold more, and so does a filler between them. */
export const held = (volts: number, gap = 2, filler = 1) => (volts * 10 * filler * 2) / gap;

/** Poggendorff: the volts at a point on a metre of wire with 2 volts across it. */
export const tapped = (cm: number) => (2 * cm) / 100;

/** Wheatstone: the current through equal 1,000 ohm paths side by side, in thousandths of an amp. */
export const paths = (count: number, volts = 2) => count * volts;
/** How far the bridge is from balance. Zero when both pairs share the volts in the same way. */
export const bridge = (a: number, b: number, dial: number, unknown: number) => b / (a + b) - unknown / (dial + unknown);

/** The Atlantic cable: how full it is `along` it (0 to 1), after this many seconds. Long cables fill with the square of their length. */
export const HALF = 0.8;
export const filled = (along: number, seconds: number, length: number) => {
  const t = (0.3794 * seconds) / (HALF * length ** 2);
  if (t <= 0) return along <= 0 ? 1 : 0;
  let sum = 0;
  for (let k = 0; k < 40; k++) { const n = (2 * k + 1) * Math.PI / 2; sum += (2 / n) * Math.sin(n * along) * Math.exp(-n * n * t); }
  return Math.min(1, Math.max(0, 1 - sum));
};
/** How long until the far end is half full. */
export const crawl = (length: number) => HALF * length ** 2;

/** Braun: the current through the crystal, in thousandths of an amp. Every extra 0.05 volts triples it, and backwards gives almost nothing. */
export const crystal = (volts: number) => (volts <= 0 ? 0 : 0.1 * 3 ** ((volts - 0.5) / 0.05));

/** Millikan: the charge on a drop held still by this many volts, in tenths of a billionth of a billionth of a coulomb. */
export const LUMP = 1.6;
export const dropCharge = (volts: number) => 1920 / volts;
export const hover = (lumps: number) => 1200 / lumps;

/** Black: the gain once a share of the output is fed back and taken off the input. */
export const steadied = (gain: number, share = 0.1) => gain / (1 + gain * share);
