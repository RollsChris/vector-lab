import * as THREE from "three";
import { type Rig, type Stage, type V } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { looped } from "./models";

const MOST = 24, RAD = Math.PI / 180;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, ring, box, cord, table, flow, needle } = stage;
  table(scene, 0);
  box(scene, [9, 0.5, 13], looks.wood, [0, 0.25, 0]);
  // --- A compass in the middle of a flat coil, with north away from you ---------------------
  rod(scene, 2.7, 1.9, 2.15, looks.paper);
  ring(scene, 2.7, 2.1, 0.1, looks.brass);
  for (const [x, z] of [[-2.3, -1], [2.3, -1], [-2.3, 1], [2.3, 1]]) rod(scene, 0.12, 0.5, 1.9, looks.brass, x, z);
  rod(scene, 0.07, 2.1, 2.6, looks.brass);
  const pointer = needle(scene, 4.8, 0.55);
  pointer.position.y = 2.6;
  const mark = mesh(scene, new THREE.BoxGeometry(0.12, 0.05, 0.9), plain("#2a2015"), [0, 2.18, -2.2], false);
  mark.castShadow = false;
  const LONG = 4.6, LOW = 1.15, TALL = 4.3;
  /** Flat loops, over the needle and back underneath, wound on both sides of a gap so you can see the needle. */
  const loops = Array.from({ length: MOST }, (_, i) => {
    const n = Math.floor(i / 2) % 6, x = i % 2 ? -(1.31 + n * 0.21) : 1.1 + n * 0.21, o = i < 12 ? 0 : 0.22;
    return cord(scene, [[x, LOW - o, LONG], [x, TALL + o, LONG + o], [x, TALL + o, -LONG - o], [x, LOW - o, -LONG - o], [x, LOW - o, LONG]], 0.085, looks.copper, 0.04);
  });
  const lead: V[] = [[-9.5, 0.6, 4.6], [-6, 0.4, 6], [-1.1, LOW, LONG], [-1.1, TALL, LONG], [-1.1, TALL, -LONG], [-1.1, LOW, -LONG], [-6, 0.4, -6], [-9.5, 0.6, -4.6]];
  cord(scene, [lead[0], lead[1], lead[2]], 0.085, looks.copper, 0.3);
  cord(scene, [lead[5], lead[6], lead[7]], 0.085, looks.copper, 0.3);
  const run = flow(scene, lead, 16, 0.17);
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
  let on = false, turns = 1, angle = 0, speed = 0, passed = 0, limit = 0, counting = false, watched = 0;
  const RATE = 5;
  const goal = () => (on ? looped(turns) : 0);
  const calm = () => still || (Math.abs(speed) < 3 && Math.abs(angle - goal()) < 1);
  function frame(dt: number) {
    if (still) angle = goal(); else for (let i = 0; i < 4; i++) { speed += ((goal() - angle) * 30 - speed * 4) * (dt / 4); angle += speed * (dt / 4); }
    pointer.rotation.y = -angle * RAD;
    loops.forEach((l, i) => (l.visible = i < turns - 1));
    run(dt, on ? 0.31 : 0);
    gate.visible = counting;
    if (counting && watched < limit) { watched = still ? limit : Math.min(limit, watched + dt); passed = Math.floor(watched * RATE + 1e-6); }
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
    passed = watched = 0; limit = seconds;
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
          found("45°, from a current that hardly showed.", sum("20 loops × 1 nudge = ", "20 nudges", "the same small current, used twenty times"), para("Now you can see currents that were too small to notice. This is the first proper current meter."), onward("What is it counting?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "gate", enter: start({ on: true, turns: 20, counting: true }), labels: [["gate", "Count what goes through here"]], play: () =>
      tell("So what is “a current”? Put a gate on the wire and count the charge going through.", row(button("Count for 2 seconds", () => watch(2, () =>
        found("10 bits in 2 seconds.", para("Now watch for twice as long. Do you think the current will be twice as big?"), row(button("Count for 4 seconds", () => watch(4, () =>
          found("20 bits in 4 seconds. It’s the same current.", sum("10 ÷ 2 = 20 ÷ 4 = ", "5 a second", "charge ÷ time"), para("Current is how much goes by each second. Wait longer and more goes past, but the rate stays the same. We count it in amps."), onward("So what did it change?")))))))))) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { cup: at(-9.5, 3.8, 0), coil: at(1, TALL, 1), gate: at(-5.6, 1.3, 6) } };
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
    "You counted charge through a gate: 10 bits in 2 seconds, then 20 bits in 4 seconds.",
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
