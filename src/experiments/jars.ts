import * as THREE from "three";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { held } from "./models";

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, drawing, mesh, rod, box, cord, glow, table } = stage;
  table(scene, 0);
  box(scene, [13, 0.4, 5], looks.wood, [0, 0.2, 0]);
  // --- Two metal plates on glass legs -------------------------------------------------
  const SIZE = 3.3, MID = 7;
  const plate = (sign: number) => {
    const g = new THREE.Group();
    scene.add(g);
    mesh(g, new THREE.CylinderGeometry(SIZE, SIZE, 0.22, 72).rotateZ(Math.PI / 2), looks.brass, [0, MID, 0]);
    rod(g, 0.22, 0.6, MID - SIZE, looks.glass, 0, 0, false);
    box(g, [1.2, 0.3, 2.2], looks.wood, [0, 0.5, 0]);
    // The signs stand on the side facing you.
    const mark = drawing(64, 64, (c) => { c.fillStyle = sign > 0 ? "#ff7b6b" : "#49ace9"; c.beginPath(); c.arc(32, 32, 30, 0, 7); c.fill(); c.fillStyle = "#fff"; c.fillRect(14, 27, 36, 10); if (sign > 0) c.fillRect(27, 14, 10, 36); });
    const dots = Array.from({ length: 60 }, (_, i) => {
      const r = (SIZE - 0.35) * Math.sqrt((i + 0.5) / 60), a = i * 2.39996, s = new THREE.Sprite(new THREE.SpriteMaterial({ map: mark, depthTest: false }));
      s.scale.setScalar(0.42);
      s.position.set(sign * 0.2, MID + Math.sin(a) * r, Math.cos(a) * r);
      g.add(s);
      return s;
    });
    return { g, dots };
  };
  const plus = plate(1), minus = plate(-1);
  const slab = mesh(scene, new THREE.CylinderGeometry(SIZE, SIZE, 1, 72).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#d98a2b", transparent: true, opacity: 0.45, roughness: 0.2, depthWrite: false }), [0, MID, 0], false);
  // --- A battery, joined on with two wires ------------------------------------------------
  const cell = new THREE.Group();
  cell.position.set(0, 0, 6.4);
  scene.add(cell);
  mesh(cell, new THREE.CylinderGeometry(0.9, 0.9, 4, 40).rotateZ(Math.PI / 2), plain("#22384a", 0.4), [0, 1, 0]);
  mesh(cell, new THREE.CylinderGeometry(0.92, 0.92, 1, 40).rotateZ(Math.PI / 2), looks.copper, [-1.6, 1, 0]);
  const wires = new THREE.Group();
  scene.add(wires);
  cord(wires, [[-2.1, 1, 6.4], [-5, 0.8, 5.6], [-5.6, 3, 2.4], [-4, MID, 0], [-1.2, MID, 0]], 0.07, looks.copper);
  cord(wires, [[2.1, 1, 6.4], [5, 0.8, 5.6], [5.6, 3, 2.4], [4, MID, 0], [1.2, MID, 0]], 0.07, looks.copper);
  const shine = glow(scene, 9);
  shine.position.set(0, MID, 0);

  // --- State -----------------------------------------------------------------
  let volts = 0, gap = 2, filler = 1, joined = false, kept = 0, shownGap = 2, slide = 6;
  /** Cut off from the battery, the charge has nowhere to go. */
  const charge = () => (joined ? held(volts, gap, filler) : kept);
  function frame(dt: number) {
    if (joined) kept = charge();
    shownGap = ease(shownGap, gap, dt, 7, still);
    plus.g.position.x = -shownGap * 0.7 - 0.11;
    minus.g.position.x = shownGap * 0.7 + 0.11;
    const n = Math.round(charge() / 2);
    for (const p of [plus, minus]) p.dots.forEach((d, i) => (d.visible = i < n));
    slide = ease(slide, filler > 1 ? 0 : 9, dt, 5, still);
    slab.visible = slide < 8.8;
    slab.position.y = MID + slide;
    slab.scale.x = Math.max(0.1, shownGap * 1.4 - 0.3);
    wires.visible = joined;
    shine.material.opacity = ease(shine.material.opacity, Math.min(charge() / 200, 0.4), dt, 6, still);
  }
  const start = (o: { volts?: number; gap?: number; joined?: boolean }) => (jump: boolean) => {
    volts = o.volts ?? 0; gap = o.gap ?? 2; filler = 1; joined = !!o.joined; kept = joined ? charge() : 0;
    if (jump) { shownGap = gap; slide = 9; }
  };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const count = () => kit.reading(() => String(Math.round(charge())), () => "on each plate");
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), labels: [["plus", "Two metal plates, not touching", "left"]], play: () =>
      tell("You can count charge now. Can you keep some for later?", para("People had stored sparks in glass jars since the 1740s, but nobody knew what decided how much they’d hold. In 1837 Michael Faraday worked it out. His jars were metal balls one inside the other. Two flat plates do the same job."), onward("Fill them up")) },
    { shot: "whole", enter: start({}), play: () =>
      tell("Join a 2 volt battery to the plates.", para("The plates don’t touch, so charge can’t cross. It can only pile up."), row(button("Connect it", () => {
        joined = true; volts = 2;
        found("The battery pulls minuses off one plate and packs them onto the other.", count(), para("One plate has 20 too few and the other has 20 too many. Add them together and you get nothing. The two kinds pull on each other across the gap, and that holds them there."), row(button("Take the battery away", () => {
          joined = false;
          found("The charge stays. You’ve stored it.", count(), onward("Fit more in"));
        })));
      }))) },
    { shot: "whole", enter: start({ volts: 2, joined: true }), play: () => {
      const s = kit.slider({ label: "Volts", min: 1, max: 8, value: 2, input: (v) => (volts = v) });
      tell("2 volts packed in 20, so that’s 10 for each volt. 5 volts should give 5 × 10 = 50.", count(), kit.aim({ off: () => volts - 5, near: 0.1, calm: () => true, high: "That’s over 5 volts.", low: "Turn it up to 5.", done: () =>
        found("50. Push harder and more squeezes in.", count(), sum("50 ÷ 5 = ", "10 for every volt", "charge ÷ volts, always the same for these plates"), para("That’s their capacitance: how much they hold for each volt. We measure it in farads."), onward("Can plates hold more?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", enter: start({ volts: 4, gap: 2, joined: true }), play: () => {
      const s = kit.slider({ label: "Gap between the plates", min: 1, max: 4, step: 0.5, value: 2, show: (v) => `${v} mm`, input: (v) => (gap = v) });
      tell("Same 4 volts. Bring the plates to half the gap: 1 mm.", para("They’re holding 40 now."), count(), kit.aim({ off: () => gap - 1, near: 0.1, calm: () => true, high: "Closer than that.", low: "", done: () =>
        found("80. Half the gap, twice the charge.", count(), para("The nearer the two kinds are, the harder they hold on to each other, so more will stay put."), onward("Faraday’s big find")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", enter: start({ volts: 4, gap: 2, joined: true }), play: () =>
      tell("Back to 2 mm. Everyone thought the stuff in the gap did nothing. Slide in a slab of shellac.", para("No charge can get through it."), count(), row(button("Slide it in", () => {
        filler = 2;
        found("80, from the same plates, gap and battery.", count(), para("Remember Gilbert’s needle? The charges inside the shellac shuffle a little way over too, and that helps hold the charge on the plates. So the space between really does matter."), onward("So what did it change?"));
      }))) },
  ];
  return { frame, beats, spots: { plus: () => new THREE.Vector3(plus.g.position.x - 0.4, MID + 2.8, 0) } };
}

export const jars: Experiment = {
  title: "Faraday, 1837",
  about: "Two metal plates in 3D, facing each other across a gap, with plus charge on one and minus on the other",
  shots: { whole: { eye: [9, 13, 31], look: [0, 5, 0.8], aside: 0.17, phone: 1.65 } },
  build,
  recap: [
    "You joined 2 volts to two plates that don’t touch. Charge piled up: 20 missing from one plate and 20 extra on the other.",
    "You took the battery away and it stayed, because the plus and the minus pull on each other across the gap.",
    "20 for 2 volts is 10 for each volt. So 5 volts should hold 5 × 10 = 50, and it did.",
    "That “10 for each volt” is the capacitance.",
    "Half the gap held twice as much, because the two kinds were closer and held on harder.",
    "Shellac in the gap doubled it too. Its own charges shift a little and help to hold the rest.",
  ],
  chain: {
    line: "Charge can be saved up, and let go when you want it.",
    links: [
      { when: "1745 · before", who: "The Leyden jar", what: "A jar of water that could knock you over. It worked, but nobody knew the rule." },
      { when: "1837 · you are here", who: "Faraday tests the gap", what: "What’s between the plates changes how much they hold. The farad is named after him.", here: true },
      { when: "1845 · next", who: "Kirchhoff joins things up", what: "You’ve met the battery, the resistor, the coil and now the capacitor. What happens when you connect them?", link: ["See Kirchhoff’s rules", "#kirchhoff"] },
      { when: "Today", who: "Your servo’s capacitor", what: "It keeps charge close by, and hands it over when the motor suddenly wants more." },
    ],
    sources: [["the Leyden jar", "https://en.wikipedia.org/wiki/Leyden_jar"], ["capacitors", "https://en.wikipedia.org/wiki/Capacitor"]],
    note: "The counts are made up to keep the sums easy. Shellac really does more than double it, by a bit.",
  },
};
