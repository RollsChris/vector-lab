import * as THREE from "three";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";

const HALF = 5.4, DROP = 6, BEAM = 11, PALM = 1.7, CUBIT = 7, STONES = 3;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, box, cord, table } = stage;
  const scales = new THREE.Group(), ruler = new THREE.Group();
  scene.add(scales, ruler);
  table(scene, 0);
  const stone = plain("#a9a294", 0.9);

  // --- A block, and a rod marked in palms --------------------------------------
  box(ruler, [CUBIT * PALM, 2.2, 3], plain("#c2ab7d", 0.95), [0, 1.1, -1.2]);
  const palms = Array.from({ length: 9 }, (_, i) => box(ruler, [PALM * 0.96, 0.4, 0.9], i % 2 ? looks.wood : looks.brass, [(i + 0.5 - CUBIT / 2) * PALM, 0.2, 1.4]));

  // --- The balance --------------------------------------------------------------
  rod(scales, 1.6, 0, 0.4, looks.wood);
  rod(scales, 0.25, 0.4, BEAM, looks.wood);
  const beam = new THREE.Group();
  beam.position.y = BEAM;
  scales.add(beam);
  mesh(beam, new THREE.CylinderGeometry(0.16, 0.16, HALF * 2, 24).rotateZ(Math.PI / 2), looks.wood);
  mesh(beam, new THREE.ConeGeometry(0.14, 1.6, 16), looks.blue, [0, 0.9, 0.2]);
  const pans = [-1, 1].map((side) => {
    const g = new THREE.Group();
    scales.add(g);
    for (const a of [0, 1, 2]) cord(g, [[0, 0, 0], [Math.cos(a * 2.09) * 1.9, -DROP, Math.sin(a * 2.09) * 1.9]], 0.03, looks.paper);
    rod(g, 2, -DROP - 0.12, -DROP, looks.copper);
    return { g, side };
  });
  const lumps = [-0.75, 0.75].map((x) => {
    const m = mesh(pans[0].g, new THREE.IcosahedronGeometry(0.85, 1), looks.copper, [x, -DROP + 0.65, 0]);
    m.scale.y = 0.8;
    return m;
  });
  const stones = Array.from({ length: 8 }, (_, i) => rod(pans[1].g, 0.5, -DROP + Math.floor(i / 4) * 0.62, -DROP + 0.56 + Math.floor(i / 4) * 0.62, stone, (i % 2) * 1.2 - 0.6, (Math.floor(i / 2) % 2) * 1.2 - 0.6));

  // --- State --------------------------------------------------------------------
  let laid = 1, copper = 1, count = 0, tilt = 0;
  const goal = () => Math.max(-0.26, Math.min(0.26, (copper * STONES - count) * 0.07));
  const calm = () => Math.abs(tilt - goal()) < 0.004;
  function frame(dt: number) {
    ruler.visible = stage.shot === "rod";
    scales.visible = !ruler.visible;
    palms.forEach((p, i) => (p.visible = i < laid));
    tilt = ease(tilt, goal(), dt, 4, still);
    beam.rotation.z = tilt;
    for (const { g, side } of pans) g.position.set(Math.cos(tilt) * HALF * side, BEAM + Math.sin(tilt) * HALF * side, 0);
    lumps.forEach((l, i) => (l.visible = i < copper));
    stones.forEach((s, i) => (s.visible = i < count));
  }
  const start = (lots: number, on: number) => (jump: boolean) => { laid = 1; copper = lots; count = on; if (jump) tilt = goal(); };

  // --- The steps ----------------------------------------------------------------
  const { tell, found, para, sum, onward } = kit;
  const weigh = (ask: string, help: string, need: number, result: string, working: string, note: string, meaning: string, on: string) => () => {
    const s = kit.slider({ label: "Stones in the right pan", min: 0, max: 8, value: count, input: (v) => (count = v) });
    tell(ask, para(help), kit.aim({ off: () => count - need, near: 0.1, calm, high: "The stones are heavier now. Take some off.", low: "The copper is still heavier. Add a stone.", done: () =>
      found(result, sum(working, String(need), note), para(meaning), onward(on)) }), s.node);
    s.input.focus({ preventScroll: true });
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start(1, 0), play: () =>
      tell("To say how strong a pull is, you need something to count.", para("Egypt’s builders and traders worked that out more than 4,000 years ago. Pick one thing, make copies that match, and count them. Start with a length."), onward("Measure a block")) },
    { shot: "rod", cut: true, enter: start(1, 0), play: () => {
      const s = kit.slider({ label: "Palms laid down", min: 1, max: 9, value: 1, input: (v) => (laid = v) });
      tell("How long is the block? Lay palm-widths along it, end to end.", para("Every piece is the same width: one palm."), kit.aim({ off: () => laid - CUBIT, near: 0.1, calm: () => true, high: "That’s past the end. Take one away.", low: "Not at the end yet. Add another.", done: () =>
        found("Seven palms. That’s one royal cubit.", para("The block hasn’t changed, but now it has a number, and anyone with the same palm gets the same answer. Can you do that with a pull?"), onward("Weigh something")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", cut: true, enter: start(1, 0), play: weigh("The Earth pulls the copper down. Add matching stones until the beam is level.", "Level means both sides are being pulled down equally hard.", STONES,
      "Three stones. The pull on the copper is 3.", "1 lump = ", "stones", "You can’t see a pull, but you can match it with pulls you’ve counted.", "Is it a rule?") },
    { shot: "whole", enter: start(2, STONES), play: weigh("Now there are two matching lumps. How many stones this time?", "If pulls simply add up, two lumps should need 3 + 3. Try it.", STONES * 2,
      "Six. Pulls add up.", "3 + 3 = ", "stones", "Weight is a pull, and you measured it by balancing it. Coulomb does exactly this later, with a twisted wire in place of the stones.", "So what did it change?") },
  ];
  return { frame, beats, spots: {} };
}

export const rods: Experiment = {
  title: "Egypt’s builders, 2600 BC",
  about: "A balance in 3D: copper in one pan and matching stones in the other",
  shots: {
    whole: { eye: [6, 13, 36], look: [0, 6.6, 0], aside: 0.16, phone: 1.6 },
    rod: { eye: [5, 11, 24], look: [0, 1.2, 0], aside: 0.18, phone: 1.8 },
  },
  build,
  recap: [
    "You laid palms along a block and counted seven. Matching pieces turn “long” into a number.",
    "You did the same with a pull, using matching stones.",
    "When the beam was level, both sides were being pulled down equally hard.",
    "One lump of copper took 3 stones, so the pull on it is 3 stones.",
    "Two lumps took 3 + 3 = 6. Pulls add up, just like lengths.",
  ],
  chain: {
    line: "Pick a unit, match it and count. Now a pull has a number.",
    links: [
      { when: "Before", who: "Heavy and light", what: "You can tell which of two things is heavier, but not by how much." },
      { when: "2600 BC · you are here", who: "Matching stones", what: "Traders balance goods against stones that all weigh the same.", here: true },
      { when: "3rd century BC · next", who: "Archimedes moves the pans", what: "A balance only works if both arms match. He asks what happens when they don’t.", link: ["Try his lever", "#lever"] },
      { when: "1785", who: "Coulomb balances charge", what: "He sets the push between two charged balls against a twisted wire, and reads off the number.", link: ["Run Coulomb’s experiment", "#coulomb"] },
    ],
    sources: [["the royal cubit", "https://en.wikipedia.org/wiki/Cubit"], ["Egyptian weights", "https://en.wikipedia.org/wiki/Deben_(unit)"]],
    note: "The seven palms are real. The copper and the three stones are ours.",
  },
};
