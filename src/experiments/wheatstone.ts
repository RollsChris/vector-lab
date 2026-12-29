import * as THREE from "three";
import { bridge, paths } from "./models";
import { ease, type Rig, type Stage, type V } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";

const Y = 0.6;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, ring, cord, table, flow } = stage;
  table(scene, 0);
  const ladder = new THREE.Group(), diamond = new THREE.Group();
  scene.add(ladder, diamond);
  const tan = plain("#c9a877", 0.6), green = plain("#3f7f6a", 0.5), purple = plain("#7a5490", 0.5);
  const resistor = (p: THREE.Object3D, from: V, to: V, m: THREE.Material) => {
    const a = new THREE.Vector3(...from), b = new THREE.Vector3(...to), g = new THREE.Group();
    g.position.copy(a).add(b).multiplyScalar(0.5);
    g.rotation.y = -Math.atan2(b.z - a.z, b.x - a.x);
    p.add(g);
    mesh(g, new THREE.CapsuleGeometry(0.62, 1.9, 8, 28).rotateZ(Math.PI / 2), m);
    return g;
  };
  // --- Four equal paths, side by side -------------------------------------------------
  const battery = (p: THREE.Object3D, z: number) => {
    mesh(p, new THREE.CylinderGeometry(0.9, 0.9, 4.4, 40).rotateZ(Math.PI / 2), plain("#22384a", 0.4), [0, 0.95, z]);
    mesh(p, new THREE.CylinderGeometry(0.92, 0.92, 1, 40).rotateZ(Math.PI / 2), looks.copper, [-1.75, 0.95, z]);
  };
  battery(ladder, 6.4);
  cord(ladder, [[-2.2, 0.95, 6.4], [-6, Y, 6.2], [-6.4, Y, 4.6], [-6.4, Y, 0], [-6.4, Y, -6]], 0.13, looks.copper, 0.1);
  cord(ladder, [[2.2, 0.95, 6.4], [6, Y, 6.2], [6.4, Y, 4.6], [6.4, Y, 0], [6.4, Y, -6]], 0.13, looks.copper, 0.1);
  const rungs = [3.4, 0.4, -2.6, -5.6].map((z) => {
    const g = new THREE.Group();
    ladder.add(g);
    cord(g, [[-6.4, Y, z], [0, Y, z], [6.4, Y, z]], 0.12, looks.copper);
    resistor(g, [-1, Y, z], [1, Y, z], tan);
    return { g, run: flow(g, [[-6.4, Y, z], [0, Y, z], [6.4, Y, z]], 11, 0.2) };
  });
  // --- The bridge: two shared paths with a needle across the middle ------------------------------
  battery(diamond, 8);
  const W: V = [-7, Y, 0], E: V = [7, Y, 0], N: V = [0, Y, -5], S: V = [0, Y, 5];
  for (const [a, b] of [[W, N], [N, E], [W, S], [S, E], [N, S]] as [V, V][]) cord(diamond, [a, b], 0.13, looks.copper);
  for (const p of [W, E, N, S]) mesh(diamond, new THREE.SphereGeometry(0.4, 28, 18), looks.brass, p);
  cord(diamond, [[-2.2, 0.95, 8], [-7, Y, 7.4], [-8, Y, 4], W], 0.13, looks.copper);
  cord(diamond, [[2.2, 0.95, 8], [7, Y, 7.4], [8, Y, 4], E], 0.13, looks.copper);
  resistor(diamond, W, N, tan);
  const second = [resistor(diamond, [2.6, Y, -3.15], [3.6, Y, -2.43], tan), resistor(diamond, [4.9, Y, -1.5], [5.9, Y, -0.78], tan)];
  resistor(diamond, W, S, green);
  resistor(diamond, S, E, purple);
  const meter = new THREE.Group();
  diamond.add(meter);
  rod(meter, 1.55, 0, 1.2, looks.brass);
  rod(meter, 1.35, 1.2, 1.25, looks.paper);
  ring(meter, 1.45, 1.25, 0.08, looks.brass);
  const hand = stage.needle(meter, 2.3, 0.34);
  hand.position.y = 1.4;

  // --- State -----------------------------------------------------------------
  let count = 1, dial = 2, unknown = 6, double = false, tilt = 0;
  const off = () => bridge(1, double ? 2 : 1, dial, unknown);
  function frame(dt: number) {
    ladder.visible = stage.shot === "ladder";
    diamond.visible = !ladder.visible;
    rungs.forEach((r, i) => { r.g.visible = i < count; r.run(still ? 0 : dt, 0.14); });
    second[1].visible = double;
    second[0].position.set(double ? 2.2 : 3.5, Y, double ? -3.43 : -2.5);
    second[1].position.set(4.9, Y, -1.5);
    tilt = ease(tilt, Math.max(-1.2, Math.min(1.2, off() * 3.2)), dt, 7, still);
    hand.rotation.y = tilt;
  }
  const start = (o: { count?: number; dial?: number; unknown?: number; double?: boolean }) => () => { count = o.count ?? 1; dial = o.dial ?? 2; unknown = o.unknown ?? 6; double = !!o.double; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, onward } = kit;
  const total = () => kit.reading(() => `${paths(count)} mA`, () => `from the battery, through ${count} path${count > 1 ? "s" : ""}`);
  const add = (to: number, ask: string, help: string, result: string, sums: HTMLElement, meaning: string, on: string) => () => {
    const s = kit.slider({ label: "Paths side by side", min: 1, max: 4, value: count, input: (v) => (count = v) });
    tell(ask, para(help), total(), kit.aim({ off: () => count - to, near: 0.1, calm: () => true, high: "One too many.", low: "Add another path.", done: () => found(result, sums, para(meaning), onward(on)) }), s.node);
    s.input.focus({ preventScroll: true });
  };
  const names = () => kit.label([["a", "Path A", "left"], ["b", "Path B"], ["dial", `Dial: ${dial * 100}`, "left"], ["mystery", "Mystery"], ...(double ? [["two", "Double the first"] as [string, string]] : [])]);
  const balance = (need: number, ask: string, help: string, result: string, sums: HTMLElement, meaning: string, on: string) => () => {
    const s = kit.slider({ label: "The green dial", min: 1, max: 10, value: dial, show: (v) => `${v * 100} ohms`, input: (v) => { dial = v; names(); } });
    names();
    tell(ask, para(help), kit.aim({ off: () => dial - need, near: 0.1, calm: () => Math.abs(tilt - off() * 3.2) < 0.03 || still, high: "The needle’s gone past the middle. Turn it down.", low: "Not level yet. Turn it up.", done: () => found(result, sums, para(meaning), onward(on)) }), s.node);
    s.input.focus({ preventScroll: true });
  };
  const beats: Beat[] = [
    { shot: "ladder", enter: start({ count: 1 }), labels: [["path", "One path: 1,000 ohms"], ["cell", "2 volts"]], play: () =>
      tell("Add another resistor to a circuit and less current gets through. Doesn’t it?", para("It depends where you put it. Charles Wheatstone built telegraphs, so he had to be able to measure a wire quickly and exactly. Start with one path."), onward("Add another")) },
    { shot: "ladder", enter: start({ count: 1 }), play: add(2, "One path lets 2 thousandths of an amp through. That’s 2 mA. Put an equal one beside it.", "Both paths get the full 2 volts.", "4 mA. More gets through, not less.", sum("2 + 2 = ", "4 mA", "each path carries its own 2"), "It’s like opening a second till in a shop. The battery sees something that’s only half as hard to push through: 500 ohms, not 1,000.", "Is it a rule?") },
    { shot: "ladder", enter: start({ count: 2 }), play: add(4, "Four paths should carry 4 × 2 = 8 mA. Add them.", "To the battery they should look like 1,000 ÷ 4 = 250 ohms.", "8 mA, just as it should be.", sum("1,000 ÷ 4 = ", "250 ohms", "one path’s resistance ÷ how many paths"), "This catches people out with a multimeter. If you measure a resistor while it’s still in a circuit, the meter finds the other paths too and reads low.", "Now the clever bit") },
    { shot: "bridge", cut: true, enter: start({ dial: 2, unknown: 6 }), play: balance(6, "Two paths, each with two resistors in a row. The needle joins their middles. Turn the green dial until it points straight.", "Path A’s two resistors are equal, so its middle is at half the volts. Path B has the dial and the mystery one.", "Level at 600 ohms, so the mystery one is 600 too.", sum("equal ÷ equal = 600 ÷ ", "600", "path A’s pair match, so path B’s must too"), "If both middles are at the same height, nothing flows between them. The needle only has to say “level”, so it doesn’t matter how good your battery is.", "Put it on trial") },
    { shot: "bridge", enter: start({ dial: 1, unknown: 8, double: true }), play: balance(4, "Now path A’s second resistor is double its first. The new mystery is 800 ohms, so the dial should balance at 400.", "Path B has to share the volts the way path A does: one part, then two parts.", "Level at 400. It works for any pair.", sum("400 × 2 = ", "800 ohms", "the dial × how many times bigger"), "Weigh one side against the other and you can measure anything that changes resistance.", "So what did it change?") },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { path: at(0.6, 1.4, 3.4), cell: at(1.6, 1.8, 6.4), a: at(0, Y, -6), b: at(0, Y, 5.8), dial: at(-1.8, Y, 4.4), mystery: at(4.2, Y, 4), two: at(3.6, Y, -5) } };
}

export const wheatstone: Experiment = {
  title: "Wheatstone, 1843",
  about: "Resistors in 3D, side by side between two wires, and then a diamond of four resistors with a needle across the middle",
  shots: {
    ladder: { eye: [3, 24, 26], look: [0, 0, 0.6], aside: 0.2, phone: 1.75 },
    bridge: { eye: [2, 26, 27], look: [0, 0, 1.6], aside: 0.2, phone: 1.8 },
  },
  build,
  recap: [
    "One 1,000 ohm path let 2 mA through.",
    "An equal path beside it carried its own 2 mA, so the battery now gave 4 mA. A second path makes it easier, not harder.",
    "Four paths carried 4 × 2 = 8 mA. To the battery that’s the same as 1,000 ÷ 4 = 250 ohms.",
    "Then you joined the middles of two paths with a needle. If both middles have the same volts, nothing flows and it points straight.",
    "Path A was two equal resistors, so path B’s pair had to be equal too. The dial said 600, so the mystery one was 600.",
    "With path A as one part then two parts, the dial read 400 and the mystery one was 400 × 2 = 800.",
  ],
  chain: {
    line: "Two paths let more through, and they let you compare one against the other.",
    links: [
      { when: "1841 · before", who: "Poggendorff’s wire", what: "Resistors in a row share out the volts.", link: ["Back to the sliding pointer", "#poggendorff"] },
      { when: "1843 · you are here", who: "Wheatstone’s bridge", what: "Samuel Christie thought of it ten years earlier, and Wheatstone always said so. It still got Wheatstone’s name.", here: true },
      { when: "1858 · next", who: "The Atlantic cable", what: "Telegraph wires went under the sea, and something odd happened to the messages.", link: ["Send a message", "#cable"] },
      { when: "Today", who: "Your kitchen scales", what: "Four tiny resistors in a bridge. One stretches when you put the flour on, and the needle’s job is done by a chip." },
    ],
    sources: [["the Wheatstone bridge", "https://en.wikipedia.org/wiki/Wheatstone_bridge"], ["Samuel Hunter Christie", "https://en.wikipedia.org/wiki/Samuel_Hunter_Christie"]],
    note: "The ohms and volts are ours. Wheatstone’s own used coils of wire, and the ohm wasn’t agreed until later.",
  },
};
