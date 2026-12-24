import * as THREE from "three";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { crawl, filled, HALF } from "./models";

const PER = 5.4, WEST = -9, BARS = 45;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, box, cord, glow, table } = stage;
  // --- The sea bed, with a telegraph hut on each shore ------------------------------------
  const sea = new THREE.MeshPhysicalMaterial({ color: "#1b5d88", transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false });
  (table(scene, -0.3, 40).material as THREE.MeshStandardMaterial).color.set("#56616b");
  const water = box(scene, [1, 5.6, 7], sea, [0, 2.5, 0]);
  water.castShadow = false;
  const hut = (color: string) => {
    const g = new THREE.Group();
    scene.add(g);
    box(g, [2.4, 5.6, 7], plain("#5b5138", 1), [0, 2.5, 0]);
    box(g, [1.7, 1.5, 2], plain(color, 0.8), [0, 6, -1.4]);
    mesh(g, new THREE.ConeGeometry(1.75, 1, 4).rotateY(Math.PI / 4), looks.wood, [0, 7.25, -1.4]);
    return g;
  };
  const west = hut("#cfd8dd"), east = hut("#d9c9a3");
  west.position.x = WEST - 1.2;
  const key = new THREE.Group();
  west.add(key);
  box(key, [1.3, 0.2, 0.8], looks.wood, [0, 5.4, 1.4]);
  const arm = box(key, [1.1, 0.14, 0.22], looks.brass, [0, 5.75, 1.4]);
  const lamp = mesh(east, new THREE.SphereGeometry(0.5, 32, 20), plain("#f3ead6", 0.3), [0, 5.8, 1.5]);
  const lit = glow(lamp, 5);
  // --- The cable, and how full of charge each part of it is ----------------------------------
  const line = mesh(scene, new THREE.CylinderGeometry(0.22, 0.22, 1, 24).rotateZ(Math.PI / 2), looks.copper, [0, 0.25, 0]);
  const levels = Array.from({ length: BARS }, () => mesh(scene, new THREE.BoxGeometry(0.3, 1, 0.9).translate(0, 0.5, 0), new THREE.MeshStandardMaterial({ color: "#49ace9", emissive: "#1c7fc4", emissiveIntensity: 0.7, transparent: true, opacity: 0.85 }), [0, 0.45, 0], false));
  cord(scene, [[WEST - 1.2, 5.3, 1.6], [WEST - 0.1, 4.6, 1.2], [WEST, 0.4, 0]], 0.1, looks.copper);

  // --- State -----------------------------------------------------------------
  let length = 1, shown = 1, clock = 0, sending = false, even: number | null = null;
  const done = () => clock >= crawl(length);
  const far = () => (even !== null ? even / 5 : sending ? filled(1, clock, length) : 0);
  function frame(dt: number) {
    shown = ease(shown, length, dt, 5, still);
    if (sending && !done()) clock = still ? crawl(length) : Math.min(crawl(length), clock + dt);
    const long = shown * PER;
    line.scale.x = long;
    line.position.x = WEST + long / 2;
    water.scale.x = long;
    water.position.x = WEST + long / 2;
    east.position.x = WEST + long + 1.2;
    levels.forEach((b, i) => {
      const x = (i + 0.5) * 0.36, along = x / long;
      b.visible = along < 1;
      const h = even !== null ? even / 5 : sending ? filled(along, clock, length) : 0;
      b.position.x = WEST + x;
      b.scale.y = Math.max(0.02, h * 4);
    });
    arm.rotation.z = sending ? -0.12 : 0.08;
    lit.material.opacity = ease(lit.material.opacity, far() >= 0.499 ? 0.95 : 0, dt, 12, still);
  }
  const start = (long: number, level: number | null = null) => (jump: boolean) => { length = long; clock = 0; sending = false; even = level; if (jump) shown = long; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const timer = () => kit.reading(() => (clock / HALF).toFixed(1), () => "beats, until the far end is half full");
  const send = (then: () => void) => { sending = true; clock = 0; tell("Watch it creep along.", timer()); kit.when(done, then); };
  const beats: Beat[] = [
    { shot: "whole", enter: start(3), labels: [["ireland", "Ireland"], ["newfoundland", "Newfoundland"]], play: () =>
      tell("In 1858 a cable reached across the Atlantic. The Queen sent 98 words, and they took 16 hours to arrive.", para("On land, a telegraph was instant. Under the sea it crawled. The cable is copper, wrapped in rubbery insulation, lying in salt water. Does that remind you of anything?"), onward("Look closer")) },
    { shot: "near", enter: start(1, 0), play: () => {
      const s = kit.slider({ label: "Volts already in the cable", min: 0, max: 5, value: 0, input: (v) => (even = v) });
      tell("Copper, a gap, then salt water. It’s Faraday’s two plates, 2,000 miles long, so it has to be filled up.", para("Push on it with 5 volts and fill it to 4. Watch how much push is left over to drive more in."), kit.reading(() => `${5 - (even ?? 0)} V`, () => "of push left"),
        kit.aim({ off: () => (even ?? 0) - 4, near: 0.1, calm: () => true, high: "Full already. Go back to 4.", low: "Keep filling.", done: () =>
          found("Only 1 volt of push is left, so it’s filling five times slower than when it began.", sum("5 − 4 = ", "1 volt", "the battery’s push − what’s already in there"), para("The fuller it gets, the harder it is to add more. So it starts fast, then slows right down."), onward("Send a signal")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", enter: start(1), play: () =>
      tell("Press the key on a short cable. The lamp lights when the far end is half full.", row(button("Press the key", () => send(() =>
        found("One beat. That’s our starting point.", timer(), para("The near end fills first, and the far end has to wait for it."), onward("Make it twice as long")))))) },
    { shot: "whole", enter: start(2), play: () =>
      tell("Twice as long. You’d expect it to take twice the time.", row(button("Press the key", () => send(() =>
        found("Four beats, not two.", timer(), sum("2 × 2 = ", "4 times as long", "twice the wire to get through × twice the cable to fill"), para("Both of them doubled. There’s twice as much copper in the way, and twice as much to fill at the far side of it."), onward("Put it on trial")))))) },
    { shot: "whole", enter: start(3), play: () =>
      tell("Three times as long should be 3 × 3 = 9 beats.", para("Three times the wire to get through, and three times as much to fill."), row(button("Press the key", () => send(() =>
        found("Nine. That’s why the message took all night.", timer(), sum("3 × 3 = ", "9 times as long", "resistance × capacitance"), para("William Thomson had worked this out before the cable was laid. The man in charge ignored him, turned it up to 2,000 volts, and burnt the cable out in three weeks."), onward("So what did it change?")))))) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { ireland: at(WEST - 2, 8.2, -1.4), newfoundland: () => new THREE.Vector3(east.position.x - 1, 8.2, -1.4) } };
}

export const cable: Experiment = {
  title: "The Atlantic cable, 1858",
  about: "A cable on the sea bed in 3D between two telegraph huts, with blue bars showing how full of charge each part is",
  shots: {
    whole: { eye: [2, 13, 38], look: [-0.6, 2.6, 0], aside: 0.2, phone: 2 },
    near: { eye: [-2, 9, 24], look: [-6.4, 2.8, 0], aside: 0.2, phone: 1.8 },
  },
  build,
  recap: [
    "The cable is copper, then a gap, then salt water. That’s two plates with something in between, so it stores charge.",
    "It has to fill up before the far end notices. With 4 volts already in and 5 pushing, only 5 − 4 = 1 is left to push more in. So it slows down as it fills.",
    "A short cable took one beat.",
    "Twice the length took four beats. There was twice the wire to get through, and twice as much to fill: 2 × 2 = 4.",
    "Three times the length took 3 × 3 = 9.",
    "So how long it takes depends on resistance × capacitance. Make either one bigger and it’s slower.",
  ],
  chain: {
    line: "Anything that stores charge takes time to fill.",
    links: [
      { when: "1837 · before", who: "Faraday’s plates", what: "Two conductors with a gap between them store charge, whether you want them to or not.", link: ["Back to the plates", "#jars"] },
      { when: "1858 · you are here", who: "The cable that crawled", what: "It worked for three weeks. In 1866 a better one lasted, with Thomson’s very sensitive meter on the end.", here: true },
      { when: "1874 · next", who: "Braun’s crystal", what: "So far every part has worked the same way in both directions. He finds one that doesn’t.", link: ["Try the crystal", "#braun"] },
      { when: "Today", who: "Your timers", what: "A 555 blinks an LED by waiting for a capacitor to fill through a resistor. You choose both to set the time." },
    ],
    sources: [["the transatlantic telegraph cable", "https://en.wikipedia.org/wiki/Transatlantic_telegraph_cable"], ["the law of squares", "https://en.wikipedia.org/wiki/Law_of_squares"]],
    note: "The beats and the bar heights are a model of how a cable fills. The real one was about 2,000 miles long.",
  },
};
