import * as THREE from "three";
import { type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { looped } from "./models";
import { coil, swingsTo, THICK } from "./winding";

const MOST = 24, RAD = Math.PI / 180;
/** Turning by a positive angle takes the red end left. */
const WAY = swingsTo(coil(1)) === "left" ? 1 : -1;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, ring, box, cord, table, needle } = stage;
  table(scene, 0);
  box(scene, [9, 0.5, 13], looks.wood, [0, 0.25, 0]);
  // --- A compass in the middle of a flat coil, with north away from you ---------------------
  rod(scene, 2.7, 1.9, 2.15, looks.paper);
  ring(scene, 2.7, 2.1, 0.1, looks.brass);
  for (const [x, z] of [[-0.55, -1], [0.55, -1], [-0.55, 1], [0.55, 1]]) rod(scene, 0.12, 0.5, 1.9, looks.brass, x, z);
  rod(scene, 0.07, 2.1, 2.6, looks.brass);
  const pointer = needle(scene, 4.8, 0.55);
  pointer.position.y = 2.6;
  const mark = mesh(scene, new THREE.BoxGeometry(0.12, 0.05, 0.9), plain("#2a2015"), [0, 2.18, -2.2], false);
  mark.castShadow = false;
  /** One wire, drawn as straight bits with a ball at each corner, and beads of charge running along all of it. */
  const EVERY = 2.2, BITS = MOST * 4 + 8, BEADS = 320;
  const many = (geometry: THREE.BufferGeometry, look: THREE.Material, most: number, shadow: boolean) => {
    const m = new THREE.InstancedMesh(geometry, look, most);
    m.castShadow = shadow;
    m.receiveShadow = true;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  };
  const straights = many(new THREE.CylinderGeometry(THICK / 2, THICK / 2, 1, 14), looks.copper, BITS, true);
  const corners = many(new THREE.SphereGeometry(THICK / 2, 14, 10), looks.copper, BITS, true);
  const beads = many(new THREE.SphereGeometry(0.17, 12, 8), looks.blue, BEADS, false);
  const UP = new THREE.Vector3(0, 1, 0), pose = new THREE.Matrix4(), turnTo = new THREE.Quaternion(), size = new THREE.Vector3(), spot = new THREE.Vector3();
  let wire: THREE.Vector3[] = [], far: number[] = [];
  function wind(turns: number) {
    wire = coil(turns).map((p) => new THREE.Vector3(...p));
    far = [0];
    for (let i = 1; i < wire.length; i++) {
      const a = wire[i - 1], b = wire[i], long = a.distanceTo(b);
      far.push(far[i - 1] + long);
      turnTo.setFromUnitVectors(UP, spot.subVectors(b, a).normalize());
      straights.setMatrixAt(i - 1, pose.compose(spot.lerpVectors(a, b, 0.5), turnTo, size.set(1, long, 1)));
      corners.setMatrixAt(i - 1, pose.makeTranslation(b));
    }
    straights.count = corners.count = wire.length - 1;
    straights.instanceMatrix.needsUpdate = corners.instanceMatrix.needsUpdate = true;
  }
  /** Puts a bead every so often along the wire, `along` beads further on than at the start. */
  function run(along: number) {
    const total = far[far.length - 1];
    let n = 0, bit = 1;
    for (let d = (along % 1) * EVERY; d < total && n < BEADS; d += EVERY) {
      while (far[bit] < d) bit++;
      beads.setMatrixAt(n++, pose.makeTranslation(spot.lerpVectors(wire[bit - 1], wire[bit], (d - far[bit - 1]) / (far[bit] - far[bit - 1]))));
    }
    beads.count = n;
    beads.instanceMatrix.needsUpdate = true;
  }
  // --- A weak battery: one pair in a cup of salt water -----------------------------------
  rod(scene, 1.7, 0, 3, looks.glass, -9.5, 0, false);
  rod(scene, 1.6, 0.05, 2.3, new THREE.MeshPhysicalMaterial({ color: "#2f7fb0", transparent: true, opacity: 0.3, depthWrite: false }), -9.5, 0, false);
  box(scene, [1.3, 3.2, 0.15], looks.copper, [-9.5, 2, 0.8]);
  box(scene, [1.3, 3.2, 0.15], looks.silver, [-9.5, 2, -0.8]);
  cord(scene, [[-9.5, 3.5, 0.8], [-9.6, 3.9, 2.6], [-9.5, 0.6, 4.6]], 0.085, looks.copper);
  cord(scene, [[-9.5, 3.5, -0.8], [-9.6, 3.9, -2.6], [-9.5, 0.6, -4.6]], 0.085, looks.copper);
  // --- A gate that counts charge going by -------------------------------------------------
  const gate = new THREE.Group();
  gate.position.set(-6, 0.45, 6);
  scene.add(gate);
  mesh(gate, new THREE.TorusGeometry(0.75, 0.09, 12, 48).rotateY(1.1), looks.blue);

  // --- State -----------------------------------------------------------------
  let on = false, turns = 1, wound = 0, angle = 0, speed = 0, passed = 0, limit = 0, counting = false, watched = 0;
  /** How many beads have gone past the gate, and where that was when the count began. */
  let gone = 0, from = 0;
  const RATE = 5;
  /** The gate stands at the wire's second corner. This lines the beads up so one is in it each time `gone` is a whole number. */
  const toGate = () => (far[1] / EVERY) % 1;
  const goal = () => (on ? looped(turns) : 0);
  const calm = () => still || (Math.abs(speed) < 3 && Math.abs(angle - goal()) < 1);
  function frame(dt: number) {
    if (still) angle = goal(); else for (let i = 0; i < 4; i++) { speed += ((goal() - angle) * 30 - speed * 4) * (dt / 4); angle += speed * (dt / 4); }
    pointer.rotation.y = WAY * angle * RAD;
    if (wound !== turns) wind((wound = turns));
    beads.visible = on;
    if (on) gone += dt * RATE;
    run(gone + toGate());
    gate.visible = counting;
    if (counting && watched < limit) { watched = still ? limit : Math.min(limit, watched + dt); passed = Math.floor(from + watched * RATE + 1e-6); }
  }
  const start = (o: { on?: boolean; turns?: number; counting?: boolean }) => (jump: boolean) => {
    on = !!o.on; turns = o.turns ?? 1; counting = !!o.counting; passed = watched = limit = 0;
    if (jump) { angle = goal(); speed = 0; }
  };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const reading = () => kit.reading(() => `${Math.round(angle)}°`, () => "swing");
  const settle = (then: () => void) => { let t = 0; kit.each((dt) => (t += dt)); kit.when(() => t > (still ? 0 : 0.6) && calm(), then); };
  const watch = (seconds: number, then: () => void) => {
    passed = watched = 0; limit = seconds; from = Math.min(gone % 1, 0.999);
    tell("Counting.", kit.reading(() => String(passed), () => `bits of charge in ${watched.toFixed(1)} seconds`));
    kit.when(() => watched >= limit, then);
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), labels: [["cup", "One weak battery"], ["coil", "One loop of wire round a compass"]], play: () =>
      tell("Ørsted needed a big battery to swing his needle. What if the current is tiny?", para("Weeks after the news got out in 1820, Johann Schweigger had an idea. Don’t make the current bigger. Make it go past the needle again."), onward("Try one loop")) },
    { shot: "whole", enter: start({}), play: () =>
      tell("The wire goes over the needle and back underneath. That’s one loop.", para("Ørsted saw the push flip when the wire went under. But the current flips too, coming back, so both halves push the same way."), reading(), row(button("Connect the battery", () => {
        on = true;
        tell("Look closely.", reading());
        settle(() => found("3°. You’d hardly notice.", reading(), onward("Add more loops")));
      }))) },
    { shot: "whole", enter: start({ on: true }), play: () => {
      const s = kit.slider({ label: "Loops of wire", min: 1, max: MOST, value: 1, input: (v) => (turns = v) });
      tell("Say every loop adds the same nudge. Twenty should be enough to match the Earth’s pull, and that’s 45°.", para("It’s the same current each time. It just goes past the needle more often."), reading(),
        kit.aim({ off: () => turns - 20, near: 0.1, calm, high: "That’s more than twenty. Take some off.", low: "Keep winding.", done: () =>
          found("45°, from a current that hardly showed.", sum("20 loops × 1 nudge = ", "20 nudges", "the same small current, used twenty times"), para("It’s all one long wire, so every bead goes past the needle twenty times. Now you can see currents that were too small to notice. This is the first proper current meter."), onward("What is it counting?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "gate", enter: start({ on: true, turns: 20, counting: true }), labels: [["gate", "Count what goes through here"]], play: () =>
      tell("So what is “a current”? It’s charge on the move. Let’s count it.", para("Nobody could see charge in 1820, so this part is pretend. Each blue bead stands for one bit of it. The blue ring counts the beads that go through."), row(button("Count for 2 seconds", () => watch(2, () =>
        found("10 bits in 2 seconds.", para("Now watch for twice as long. Do you think the current will be twice as big?"), row(button("Count for 4 seconds", () => watch(4, () =>
          found("20 bits in 4 seconds. It’s the same current.", sum("10 ÷ 2 = 20 ÷ 4 = ", "5 a second", "charge ÷ time"), para("Current is how much goes by each second. Wait longer and more goes past, but the rate stays the same. That’s what the needle shows: how fast, not how much."), para("Real charge comes in far smaller bits. We measure current in amps, and 1 amp is about 6 billion billion electrons every second. In 1833 Faraday found a real way to add up the total, by weighing the metal a current leaves behind."), onward("So what did it change?")))))))))) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { cup: at(-9.5, 3.8, 0), coil: at(1, 4.3, 1), gate: at(-5.6, 1.3, 6) } };
}

export const schweigger: Experiment = {
  title: "Schweigger, 1820",
  about: "Schweigger’s multiplier in 3D: loops of copper wire wound over and under a compass needle",
  shots: {
    whole: { eye: [3, 23, 25], look: [-3.4, 1.8, 0], aside: 0.17, phone: 1.9 },
    gate: { eye: [-2, 18, 25], look: [-4.4, 1, 2], aside: 0.17, phone: 1.8 },
  },
  build,
  recap: [
    "One loop of wire with a weak battery moved the needle just 3°.",
    "The current goes over the needle one way and comes back under it the other way. Both halves push the same way, so nothing cancels.",
    "Every extra loop adds the same small nudge. Twenty loops gave twenty nudges, enough to match the Earth’s pull at 45°.",
    "The current never got bigger. You just used it twenty times.",
    "You pretended each bead was one bit of charge and counted them through a ring: 10 in 2 seconds, then 20 in 4 seconds.",
    "10 ÷ 2 and 20 ÷ 4 are both 5 a second. That’s what current means: how much charge goes by each second.",
  ],
  chain: {
    line: "Loop the wire and a tiny current gets big enough to see.",
    links: [
      { when: "1820 · before", who: "Ørsted’s needle", what: "A current turns a compass, but only a strong one.", link: ["Back to Ørsted’s needle", "#orsted"] },
      { when: "1820 · you are here", who: "Schweigger’s multiplier", what: "He showed it that September, two months after Ørsted’s news.", here: true },
      { when: "1826 · next", who: "Ohm measures wires", what: "With a needle he can trust, he asks what decides the size of a current.", link: ["Run Ohm’s experiment", "#ohm"] },
      { when: "Today", who: "Your multimeter", what: "Dial meters still use a coil of many loops. Digital ones measure the volts across a tiny resistor instead." },
    ],
    sources: [["the galvanometer’s history", "https://en.wikipedia.org/wiki/Galvanometer"], ["Schweigger’s life", "https://en.wikipedia.org/wiki/Johann_Schweigger"]],
    note: "The loops and angles are a model. Nobody could count bits of charge in 1820, and the beads stand for far more than one each.",
  },
};
