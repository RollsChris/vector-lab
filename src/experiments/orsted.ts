import * as THREE from "three";
import { swing } from "./models";
import { ease, type Rig, type Stage, type V } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";

const RAD = Math.PI / 180, DISH = 3.1;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, drawing, mesh, rod, ring, box, cord, table, flow, needle } = stage;
  const bench = new THREE.Group(), round = new THREE.Group();
  scene.add(bench, round);
  table(bench, 0);

  // --- The compass, with north away from you -----------------------------------
  const compass = new THREE.Group();
  bench.add(compass);
  rod(compass, DISH + 0.3, 0, 0.9, looks.brass);
  const card = drawing(1024, 1024, (g) => {
    g.fillStyle = "#e9dcbd";
    g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = g.strokeStyle = "#2a2015";
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let d = 0; d < 360; d += 5) {
      const s = Math.sin(d * RAD), c = -Math.cos(d * RAD), inner = d % 45 ? (d % 15 ? 470 : 455) : 430;
      g.lineWidth = d % 45 ? 4 : 8;
      g.beginPath();
      g.moveTo(512 + s * 495, 512 + c * 495);
      g.lineTo(512 + s * inner, 512 + c * inner);
      g.stroke();
    }
    g.font = "700 90px Georgia,serif";
    for (const [t, d] of [["N", 0], ["E", 90], ["S", 180], ["W", 270]] as [string, number][]) g.fillText(t, 512 + Math.sin(d * RAD) * 370, 512 - Math.cos(d * RAD) * 370);
  });
  mesh(compass, new THREE.CircleGeometry(DISH, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: card, roughness: 0.9 }), [0, 0.92, 0], false);
  ring(compass, DISH + 0.1, 0.95, 0.12, looks.brass);
  rod(compass, 0.09, 0.9, 1.35, looks.brass);
  const pointer = needle(compass, DISH * 1.75, 0.62);
  pointer.position.y = 1.4;

  // --- The battery: Volta's pile, on its side ------------------------------------
  const PAIRS = 12, pile = new THREE.Group();
  pile.position.set(-9.4, 1.5, 0);
  bench.add(pile);
  box(pile, [2.6, 0.3, 8.4], looks.wood, [0, -1.35, 0]);
  const discs = Array.from({ length: PAIRS }, (_, i) => {
    const pair = new THREE.Group(), z = 3.6 - i * 0.65;
    pile.add(pair);
    for (const [dz, m, w] of [[0, looks.copper, 0.2], [0.21, looks.silver, 0.2], [0.42, plain("#7a6a54", 1), 0.18]] as [number, THREE.Material, number][])
      mesh(pair, new THREE.CylinderGeometry(1.1, 1.1, w, 48).rotateX(Math.PI / 2), m, [0, 0, z - dz]);
    return pair;
  });

  // Carries the current from the last disc in use to the end of the wire.
  const link = mesh(pile, new THREE.CylinderGeometry(0.17, 0.17, 1, 20).rotateX(Math.PI / 2), looks.brass);

  // --- The wire: over the compass, or under it ------------------------------------
  const HIGH = 2.5, LOW = 0.45, near = 6.6;
  for (const z of [near, -near]) { rod(bench, 0.5, 0, 0.3, looks.wood, 0, z); rod(bench, 0.16, 0.3, HIGH + 0.4, looks.brass, 0, z); }
  const path = (y: number): V[] => [[-9.4, 1.5, 4.6], [-9.4, 1.6, 6.2], [-5, 0.4, 7.6], [-1.2, y, near + 0.3], [0, y, near], [0, y, 0], [0, y, -near], [-1.2, y, -near - 0.3], [-5, 0.4, -7.6], [-9.4, 1.6, -6.2], [-9.4, 1.5, -4.6]];
  const lines = [HIGH, LOW].map((y) => ({ wire: cord(bench, path(y), 0.085, looks.copper, 0.35), run: flow(bench, path(y), 26, 0.15, 0.35), beads: new THREE.Group() }));
  // flow() adds its beads to the bench: keep each set with its own wire so only one shows.
  const sets = lines.map(() => new THREE.Group());
  sets.forEach((s) => bench.add(s));
  const allBeads = bench.children.filter((c) => c instanceof THREE.Mesh && (c.geometry as THREE.SphereGeometry).parameters?.radius === 0.15);
  allBeads.forEach((b, i) => sets[i < 26 ? 0 : 1].add(b));

  // --- Round an upright wire: which way does it point? ---------------------------
  round.visible = false;
  rod(round, 5.4, 0, 0.12, looks.paper);
  rod(round, 0.13, -7, 9, looks.copper);
  const upRun = flow(round, [[0, -7, 0], [0, 1, 0], [0, 9, 0]], 9, 0.24);
  const walker = new THREE.Group();
  round.add(walker);
  rod(walker, 1.05, 0.12, 0.3, looks.brass);
  const small = needle(walker, 1.75, 0.34);
  small.position.y = 0.42;
  const TRAIL = 24, R = 3.7;
  const trail = Array.from({ length: TRAIL }, (_, i) => {
    const a = (i / TRAIL) * Math.PI * 2, arrow = mesh(round, new THREE.ConeGeometry(0.16, 0.62, 16).rotateX(Math.PI / 2), looks.blue, [Math.sin(a) * R, 0.2, Math.cos(a) * R], false);
    arrow.rotation.y = a + Math.PI / 2;
    arrow.visible = false;
    return arrow;
  });

  // --- State -----------------------------------------------------------------
  let on = false, way = 1, above = true, pairs = PAIRS, angle = 0, speed = 0, walk = 0, seen = new Set<number>();
  const current = () => (on ? (way * (above ? 1 : -1) * pairs) / 5 : 0);
  function frame(dt: number) {
    const goal = swing(current());
    if (still) angle = goal; else {
      for (let i = 0; i < 4; i++) { speed += ((goal - angle) * 34 - speed * 3.6) * (dt / 4); angle += speed * (dt / 4); }
    }
    pointer.rotation.y = -angle * RAD;
    discs.forEach((d, i) => (d.visible = i < pairs));
    const end = 3.6 - (pairs - 1) * 0.65 - 0.5;
    link.scale.z = end + 4.6;
    link.position.z = (end - 4.6) / 2;
    lines.forEach((l, i) => { const use = above === (i === 0); l.wire.visible = use; sets[i].visible = use; l.run(dt, on ? -way * (0.02 + pairs * 0.006) : 0); });
    pile.rotation.y = ease(pile.rotation.y, way > 0 ? 0 : Math.PI, dt, 6, still);
    bench.visible = stage.shot !== "round";
    round.visible = !bench.visible;
    if (round.visible) {
      upRun(dt, 0.09);
      const a = walk * RAD;
      walker.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
      small.rotation.y = a - Math.PI / 2;
      seen.add(Math.round((walk / 360) * TRAIL) % TRAIL);
      trail.forEach((t, i) => (t.visible = seen.has(i)));
    }
  }
  const start = (o: { on?: boolean; way?: number; above?: boolean; pairs?: number }) => (jump: boolean) => {
    on = !!o.on; way = o.way ?? 1; above = o.above ?? true; pairs = o.pairs ?? PAIRS; seen = new Set(); walk = 0;
    if (jump) { angle = swing(current()); speed = 0; pile.rotation.y = way > 0 ? 0 : Math.PI; }
  };
  const settled = () => still || (Math.abs(speed) < 3 && Math.abs(angle - swing(current())) < 2);

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, row, button, onward } = kit;
  /** Does something, waits for the needle to settle, then says what happened. */
  const doThen = (act: () => void, then: () => void) => {
    act();
    tell("Watch the needle.");
    let wait = 0;
    kit.each((dt) => (wait += dt));
    kit.when(() => wait > (still ? 0 : 0.8) && settled(), then);
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), labels: [["pile", "A battery: metal discs and wet card"], ["wire", "A plain copper wire"]], play: () =>
      tell("Magnets move compass needles. Batteries push charge along wires. Is there any link between the two?", para("Plenty of people had wondered, but nobody had shown one. In 1820, Hans Christian Ørsted held a wire over a compass in front of his students."), onward("Set it up")) },
    { shot: "close", enter: start({}), play: () =>
      tell("The wire isn’t touching the compass, and copper isn’t magnetic.", para("So the needle points north, as it always does. Now join the wire to the battery."), row(button("Connect the battery", () => doThen(() => (on = true), () =>
        found("The needle swings right round. The wire has become a magnet.", para("The blue beads show charge moving along the wire. Stop them and the needle goes home."), row(button("Disconnect it", () => doThen(() => (on = false), () => found("Back to north. It only happens while charge is moving.", para("Coulomb’s balls had charge too, but it sat still. Moving is what makes the difference."), onward("Try it backwards"))))))))) ) },
    { shot: "close", enter: start({ on: true }), play: () =>
      tell("Turn the battery round, so the charge runs the other way.", row(button("Turn the battery round", () => doThen(() => (way = -1), () =>
        found("The needle swings the other way.", para("So it isn’t just “on” or “off”. The needle can tell which way the charge is going."), row(button("Now put the wire underneath", () => doThen(() => (above = false), () =>
          found("It flips again, and all we did was move the wire.", para("Same battery, same direction. Above the wire pushes one way, and below pushes the other. That’s a strange sort of push. What shape is it?"), onward("Follow it round")))))))))) },
    { shot: "round", cut: true, enter: start({ on: true }), play: () => {
      const s = kit.slider({ label: "Carry the compass round the wire", min: 0, max: 360, value: 0, show: (v) => `${v}°`, input: (v) => { const step = 360 / TRAIL / 2; for (let a = Math.min(walk, v); a <= Math.max(walk, v); a += step) seen.add(Math.round((a / 360) * TRAIL) % TRAIL); walk = v; } });
      tell("Stand the wire up straight, and carry a small compass all the way round it.", para("Each arrow marks where the needle pointed."), s.node);
      s.input.focus({ preventScroll: true });
      kit.when(() => seen.size >= TRAIL - 1, () => found("It goes in circles.", para("Every push anyone knew went straight towards something or straight away from it. This one goes round. We’ve left out the Earth’s own pull here, so you can see it clearly."), onward("Can it measure anything?")));
    } },
    { shot: "close", enter: start({ on: true, pairs: 1 }), play: () => {
      const s = kit.slider({ label: "Pairs of discs in the battery", min: 1, max: PAIRS, value: 1, input: (v) => (pairs = v) });
      tell("Start with a weak battery and build it up. Swing the needle halfway round to east: 45°.", para("More discs push more charge through the wire."),
        kit.reading(() => `${Math.round(Math.abs(angle))}°`, () => "swing"),
        kit.aim({ off: () => angle - 45, near: 3, calm: settled, high: "That’s past it. Take some away.", low: "Not enough current yet. Add more discs.", done: () =>
          found("More current, bigger swing. The needle is a meter.", para("For the first time you can see how much charge is flowing, without touching it. The Earth pulls the needle north and the wire pulls it across. At 45° it’s a draw."), onward("So what did it change?")) }),
        s.node);
      s.input.focus({ preventScroll: true });
    } },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { pile: at(-8.4, 2.9, 2), wire: at(0, HIGH, 5) } };
}

export const orsted: Experiment = {
  title: "Ørsted, 1820",
  about: "Ørsted’s experiment in 3D: a wire from a battery runs over a compass",
  shots: {
    whole: { eye: [13, 20, 33], look: [-4, 1, 0], aside: 0.17, phone: 1.85 },
    close: { eye: [4, 22, 24], look: [-4, 0.8, 0.4], aside: 0.18, phone: 2.1 },
    round: { eye: [7, 14, 21], look: [0, 0.8, 0], aside: 0.17, phone: 1.6 },
  },
  build,
  recap: [
    "With no current in the wire, the needle pointed north.",
    "You connected the battery and the needle swung. You disconnected it and the needle went home. So it’s moving charge that does it.",
    "You turned the battery round and the needle swung the other way. Direction matters.",
    "You moved the wire underneath and it flipped again. So the push is different on each side of the wire.",
    "You carried a compass all the way round. The push goes in circles round the wire.",
    "More discs gave more current and a bigger swing. So a needle can measure current.",
  ],
  chain: {
    line: "Electricity and magnetism turned out to be joined.",
    links: [
      { when: "1800 · before", who: "Volta keeps charge moving", what: "Rubbing gives one spark. Volta’s stack of discs pushes charge round and round, for as long as you like.", link: ["Build Volta’s stack", "#volta"] },
      { when: "1820 · you are here", who: "Ørsted sees it move", what: "A current turns a compass. His students hardly noticed. He published it that July.", here: true },
      { when: "1826 · next", who: "Ohm makes it a rule", what: "With a needle to measure current, you can ask how much gets through a wire, and why.", link: ["Run Ohm’s experiment", "#ohm"] },
      { when: "Today", who: "Your servo", what: "Current in a coil pushes on a magnet and the motor turns. It’s Ørsted’s needle that never gets to stop." },
    ],
    sources: [["the American Physical Society", "https://aps.org/apsnews/2008/07/1820-oersted-electromagnetism"], ["NASA’s account", "https://pwg.gsfc.nasa.gov/earthmag/oersted.htm"]],
    note: "His first needle only trembled. The battery here is stronger, so you can see it, and the swing sizes are a model.",
  },
};
