import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

/** The breadboard drawings are data, so every connection in them can be traced here. */
const read = (name: string) => fs.readFileSync(path.resolve(__dirname, "../public/electronics", name), "utf8");
interface Piece { kind: string; id?: string; legs: Record<string, string> }
interface Circuit { canvas?: number[]; ground?: string; code?: { steps: { title: string }[] }; probe?: { tip: string; clip: string; steps: { answer?: string; title: string }[] }; extra?: { board: Piece[]; schematic: Piece[] }; kit: string[][]; steps: { text: string; add: unknown[] }[] }
interface Bench { bench: { excerpt(code: object, step: number): { all: string[]; from: number; to: number; first: number } }; circuits: Record<string, Circuit>; pieces(c: Circuit): Piece[]; joined(c: Circuit): (a: string, b: string) => boolean; symbols(c: Circuit): Piece[]; linked(c: Circuit): (a: string, b: string) => boolean }
function load() {
  const window = {} as Bench;
  const context = vm.createContext({ window });
  const parts = fs.readdirSync(path.resolve(__dirname, "../public/electronics/parts")).map((name) => `parts/${name}`);
  const builds = fs.readdirSync(path.resolve(__dirname, "../public/electronics/builds")).map((name) => `builds/${name}`);
  for (const file of ["board.js", "circuits.js", "rc.js", "dice.js", "two-lights.js", ...parts, ...builds]) vm.runInContext(read(file), context);
  return window;
}

describe("circuits to build", () => {
  const bench = load();

  it.each(Object.keys(bench.circuits))("%s never puts two legs in one hole", (id) => {
    // A terminal on a box beside the board, such as 'UNO.GND', can take several wires.
    const holes = bench.pieces(bench.circuits[id]).flatMap((p) => Object.values(p.legs)).filter((h) => !h.includes("."));
    expect(holes.filter((h, i) => holes.indexOf(h) !== i)).toEqual([]);
  });

  it.each(Object.keys(bench.circuits))("%s lists as many wires as it draws", (id) => {
    const drawn = bench.pieces(bench.circuits[id]).filter((p) => p.kind === "wire" && p.id !== "ribbon").length;
    expect(bench.circuits[id].kit.find(([, name]) => /^wires?\b/.test(name))?.[0] ?? "0").toBe(String(drawn));
  });

  it.each(Object.keys(bench.circuits))("%s has a schematic that joins the same legs as its breadboard", (id) => {
    const circuit = bench.circuits[id], joined = bench.joined(circuit), linked = bench.linked(circuit);
    const real = bench.pieces(circuit).filter((p) => p.kind !== "wire"), drawn = bench.symbols(circuit);
    expect(drawn.map((p) => p.id).sort()).toEqual(real.map((p) => p.id).sort());
    const legs = real.flatMap((p) => Object.entries(p.legs).map(([leg, hole]) => ({ name: `${p.id} ${leg}`, hole, point: drawn.find((d) => d.id === p.id)!.legs[leg] })));
    legs.push({ name: "+5 V", hole: "+t1", point: "+" }, { name: "0 V", hole: "-t1", point: "-" });
    for (const a of legs) for (const b of legs) expect(linked(a.point, b.point), `${a.name} and ${b.name}`).toBe(joined(a.hole, b.hole));
  });

  it("555: the second capacitor you can add sits beside the first, in both drawings", () => {
    const circuit = bench.circuits.ne555, joined = bench.joined(circuit);
    const [first] = bench.pieces(circuit).filter((p) => p.id === "C1"), [second] = circuit.extra!.board;
    for (const leg of ["a", "b"]) expect(joined(first.legs[leg], second.legs[leg])).toBe(true);
    const taken = bench.pieces(circuit).flatMap((p) => Object.values(p.legs));
    for (const hole of Object.values(second.legs)) expect(taken).not.toContain(hole);
    const with2 = { ...circuit, schematic: [...(circuit as unknown as { schematic: unknown[] }).schematic, ...circuit.extra!.schematic] };
    const linked = bench.linked(with2), drawn = (id: string) => bench.symbols(with2).find((p) => p.id === id)!.legs;
    for (const leg of ["a", "b"]) expect(linked(drawn("C1")[leg], drawn("C2")[leg])).toBe(true);
  });

  it("every scope probe has metal to hold, with its ground clip on 0 V", () => {
    for (const [id, circuit] of Object.entries(bench.circuits)) {
      expect(circuit.probe, id).toBeDefined();
      const joined = bench.joined(circuit), { tip, clip } = circuit.probe!, taken = bench.pieces(circuit).flatMap((p) => Object.values(p.legs));
      // The tip hooks on a part's bare leg, or on a wire in a free hole.
      const onTip = bench.pieces(circuit).filter((p) => Object.values(p.legs).includes(tip));
      if (!tip.includes(".")) expect(onTip.every((p) => p.kind === "resistor"), id).toBe(true);
      expect(taken, id).not.toContain(clip.includes(".") ? "" : clip);
      expect(joined(clip, circuit.ground ?? "-t1"), id).toBe(true);
      expect(joined(tip, clip), id).toBe(false);
    }
    // Each tip, and each hole a later step moves it to, reaches the leg the page says it does.
    const reaches: [string, string, string, string][] = [
      ["capacitor", "d13", "C", "plus"], ["rc", "e12", "C", "plus"], ["ne555", "c7", "U1", "3"], ["ne555", "c6", "U1", "6"], ["relay", "c14", "RELAY", "NO"], ["fc66", "c8", "LED", "long"], ["led", "h7", "LED", "long"],
      ["diode", "f8", "D", "cathode"], ["power", "+t3", "M", "5V"], ["power", "+b3", "M", "3.3V"], ["hcsr04", "e11", "S", "Echo"], ["dht11", "e9", "S", "S"], ["ls90", "h12", "U1", "12"], ["ls90", "h13", "U1", "11"],
      ["twolights", "c13", "C", "plus"], ["night-light", "i18", "Q", "C"], ["nand", "e18", "U1", "3"], ["dice", "d13", "U3", "14"], ["parking", "b11", "S", "Echo"], ["weather", "UNO.A1", "S", "S"], ["radar", "e10", "SERVO", "orange"], ["wifi-radar", "d8", "MCU", "D5"], ["warm-fan", "f20", "RELAY", "IN1"],
      ["door-alarm", "h8", "UNO", "6"], ["bare-chip", "g14", "U1", "19"], ["wireless", "UB.5", "SERVO", "orange"], ["doorbell-camera", "B1.a", "PI", "GPIO17"], ["esp8266", "h12", "MCU", "D1"], ["esp8266", "h7", "LED", "long"], ["esp32", "h12", "HEL", "26"], ["esp32", "h7", "LED", "long"]];
    for (const [id, hole, part, leg] of reaches) expect(bench.joined(bench.circuits[id])(hole, bench.pieces(bench.circuits[id]).find((p) => p.id === part)!.legs[leg]), `${id} ${hole}`).toBe(true);
    for (const id of Object.keys(bench.circuits)) expect(reaches.some(([a, hole]) => a === id && hole === bench.circuits[id].probe!.tip), id).toBe(true);
  });

  it("every piece of code a page lights up is really there, and fits its window", () => {
    for (const [id, circuit] of Object.entries(bench.circuits)) circuit.code?.steps.forEach((step, i) => {
      const { from, to, first } = bench.bench.excerpt(circuit.code!, i);
      expect(from, `${id}: ${step.title}`).toBeGreaterThan(0);
      expect(to, `${id}: ${step.title}`).toBeGreaterThanOrEqual(from);
      expect(to, `${id}: ${step.title}`).toBeLessThanOrEqual(first + 21);
    });
  });

  it("RC: the capacitor's plus leg fills through the resistor, and its stripe goes to 0 V", () => {
    const circuit = bench.circuits.rc, joined = bench.joined(circuit), leg = (id: string) => bench.pieces(circuit).find((p) => p.id === id)!.legs;
    expect(joined("+t1", leg("R").a)).toBe(true);
    expect(joined(leg("R").b, leg("C").plus)).toBe(true);
    expect(joined(leg("C").minus, "-t1")).toBe(true);
    expect(joined(leg("C").plus, leg("C").minus)).toBe(false);
    expect(joined(leg("C").plus, "+t1")).toBe(false);
  });

  it("FC-66: on at once in the dark, off only when the light has been back for the whole time", () => {
    type Light = (t: number) => number;
    const run = (bench.circuits.fc66 as unknown as { run(light: Light, trip: number, hold: number): [number, number][] }).run;
    const near = (bars: [number, number][], want: [number, number][]) => {
      expect(bars).toHaveLength(want.length);
      want.forEach(([on, off], i) => { expect(bars[i][0]).toBeCloseTo(on, 0); expect(bars[i][1]).toBeCloseTo(off, 0); });
    };
    const dark = (from: number, to: number): Light => (t) => (t >= from && t < to ? 10 : 70);
    near(run(dark(4, 10), 40, 5), [[4, 15]]);
    // Two seconds of light is too short to finish a five-second countdown, but enough for a one-second one.
    const flash: Light = (t) => (t >= 4 && t < 16 && !(t >= 9 && t < 11) ? 10 : 70);
    near(run(flash, 40, 5), [[4, 21]]);
    near(run(flash, 40, 1), [[4, 10], [11, 17]]);
    // The same setting in a dimmer room never lets go, and with the line too low it never comes on.
    near(run(() => 30, 40, 5), [[0, 30]]);
    near(run(dark(4, 10), 5, 5), []);
  });

  it("FC-66: 12 V reaches the light only through COM and NO, and the sensor touches neither rail", () => {
    const circuit = bench.circuits.fc66, joined = bench.joined(circuit), leg = (id: string) => bench.pieces(circuit).find((p) => p.id === id)!.legs;
    const board = leg("FC");
    for (const [a, b] of [["+t1", board["DC+"]], ["-t1", board["DC−"]], ["+t1", board.COM], [board.NO, leg("R1").a], [leg("R1").b, leg("LED").long], ["-t1", leg("LED").short], [board["sensor a"], leg("LDR").a], [board["sensor b"], leg("LDR").b]]) expect(joined(a, b), `${a} to ${b}`).toBe(true);
    const groups = ["+t1", "-t1", board.NO, board.NC, leg("LDR").a, leg("LDR").b, leg("LED").long];
    groups.forEach((a, i) => groups.slice(i + 1).forEach((b) => expect(joined(a, b), `${a} and ${b}`).toBe(false)));
  });

  it("two lights: one LED fills the capacitor, and only the button lets it empty through the other", () => {
    const circuit = bench.circuits.twolights, joined = bench.joined(circuit), leg = (id: string) => bench.pieces(circuit).find((p) => p.id === id)!.legs;
    const groups = [["+t1", leg("R1").a], [leg("R1").b, leg("L1").long], [leg("L1").short, leg("C").plus, leg("SW").a], [leg("SW").b, leg("R2").a], [leg("R2").b, leg("L2").long], ["-t1", leg("L2").short, leg("C").minus]];
    for (const group of groups) for (const hole of group) expect(joined(group[0], hole), `${group[0]} to ${hole}`).toBe(true);
    groups.forEach((a, i) => groups.slice(i + 1).forEach((b) => expect(joined(a[0], b[0]), `${a[0]} and ${b[0]}`).toBe(false)));
  });

  it("night light: the sensor works the transistor, and the transistor works all three lights", () => {
    const circuit = bench.circuits["night-light"], joined = bench.joined(circuit), leg = (id: string) => bench.pieces(circuit).find((p) => p.id === id)!.legs;
    const groups = [["+t1", leg("R1").a, leg("R2").a, leg("R4").a, leg("R5").a], [leg("R2").b, leg("R3").a], [leg("R3").b, leg("LDR").a, leg("Q").B, leg("C").plus], [leg("R1").b, leg("L1").long], [leg("R4").b, leg("L2").long], [leg("R5").b, leg("L3").long],
      [leg("Q").C, leg("L1").short, leg("L2").short, leg("L3").short], ["-t1", leg("LDR").b, leg("Q").E, leg("C").minus]];
    for (const group of groups) for (const hole of group) expect(joined(group[0], hole), `${group[0]} to ${hole}`).toBe(true);
    groups.forEach((a, i) => groups.slice(i + 1).forEach((b) => expect(joined(a[0], b[0]), `${a[0]} and ${b[0]}`).toBe(false)));
  });

  it("night light: the readings at each stage are what Ohm's law says", () => {
    type Now = { middle: number; top: number; base: number; lamps: number };
    const { work, later } = bench.circuits["night-light"] as unknown as { work(sensor: number, lamps?: number): Now; later(t: number): Now };
    // No transistor: 5 x 1 / 21 = 0.238 V in the light, 5 x 100 / 120 = 4.167 V in the dark.
    expect(work(1000).middle).toBeCloseTo(0.238, 3);
    expect(work(100000).middle).toBeCloseTo(4.167, 3);
    // With it, the middle stops near 0.7 V. Each light gets (5 - 1.8 - 0.1) / 1,000 = 3.1 mA, and three get 9.3 mA.
    expect(work(100000, 1).middle).toBeCloseTo(0.7, 1);
    expect(work(100000, 1).lamps).toBeCloseTo(3.1, 2);
    expect(work(100000, 3).lamps).toBeCloseTo(9.3, 2);
    expect(work(1000, 3).lamps).toBeLessThan(0.001);
    // Every milliamp down the top resistor goes to the sensor or the base.
    expect(work(100000, 3).base).toBeCloseTo((5 - 0.73) / 20 - 0.73 / 100, 2);
    // 470 uF x 0.4 V / 0.22 mA is about 0.9 s: off at half a second, fully on by 1.3.
    expect(later(0.5).lamps).toBeLessThan(0.1);
    expect(later(1.3).lamps).toBeCloseTo(9.3, 1);
  });

  it("555: every leg goes where the datasheet's ticking circuit says", () => {
    const circuit = bench.circuits.ne555, joined = bench.joined(circuit), all = bench.pieces(circuit);
    const chip = all.find((p) => p.kind === "chip")!.legs, part = (id: string) => all.find((p) => p.id === id)!.legs;
    const together = (...at: string[]) => at.slice(1).forEach((b) => expect(joined(at[0], b), `${at[0]} to ${b}`).toBe(true));
    together("+t1", chip[8], chip[4], part("RA").a);
    together("-t1", chip[1], part("LED").short, part("C1").b);
    together(chip[7], part("RA").b, part("RB").a);
    together(chip[6], chip[2], part("RB").b, part("C1").a);
    together(chip[3], part("R1").a);
    together(part("R1").b, part("LED").long);
    // Those are the only joins: no two of these seven groups touch, and pin 5 is left alone.
    const groups = ["+t1", "-t1", chip[7], chip[6], chip[3], part("LED").long, chip[5]];
    groups.forEach((a, i) => groups.slice(i + 1).forEach((b) => expect(joined(a, b), `${a} and ${b}`).toBe(false)));
    expect(all.filter((p) => Object.values(p.legs).some((h) => joined(h, chip[5])))).toHaveLength(1);
  });
});

describe("a motor on a voltage divider", () => {
  type Work = (top: number, bottom: number, load: number) => { volts: number; amps: number; topWatts: number };
  const work = () => {
    const window = {} as { circuits: Record<string, { work: Work }> }, context = vm.createContext({ window });
    for (const file of ["board.js", "motor-divider.js"]) vm.runInContext(read(file), context);
    return window.circuits.motordivider.work;
  };

  it("halves 5 V when nothing is attached", () => {
    expect(work()(1000, 1000, Infinity).volts).toBeCloseTo(2.5, 6);
    expect(work()(1000, 1000, Infinity).amps).toBe(0);
  });

  it("collapses when a 10 ohm motor joins two 1 k resistors", () => {
    // 1,000 and 10 side by side are 9.901 ohms, so 5 x 9.901 / 1,009.901 = 0.049 V.
    const { volts, amps } = work()(1000, 1000, 10);
    expect(volts).toBeCloseTo(0.049, 3);
    expect(amps).toBeCloseTo(0.0049, 4);
  });

  it("still sags with 10 ohm resistors, and the top one gets hot", () => {
    // 10 and 10 side by side are 5, so 5 x 5 / 15 = 1.667 V. The top one has 3.333 V across 10 ohms: 1.111 W.
    const { volts, amps, topWatts } = work()(10, 10, 10);
    expect(volts).toBeCloseTo(1.667, 3);
    expect(amps).toBeCloseTo(0.1667, 4);
    expect(topWatts).toBeCloseTo(1.111, 3);
  });
});
