import * as THREE from "three";
import { type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { METAL, laid } from "./models";

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, box, cord, table, flow } = stage;
  table(scene, 0);
  const lead: [number, number, number][] = [];
  /** A jar of liquid with two plates in it. The left plate slowly loses metal and the right one gains it. */
  const jar = (x: number, tint: string, metal: THREE.Material) => {
    const g = new THREE.Group();
    g.position.x = x;
    scene.add(g);
    rod(g, 2.5, 0, 6, looks.glass, 0, 0, false);
    rod(g, 2.38, 0.05, 4.8, new THREE.MeshPhysicalMaterial({ color: tint, transparent: true, opacity: 0.28, depthWrite: false }), 0, 0, false);
    box(g, [0.35, 5.2, 2.4], metal, [-1.35, 3.6, 0]);
    box(g, [0.12, 5.2, 2.2], plain("#59636d", 0.5), [1.35, 3.6, 0]);
    const coat = mesh(g, new THREE.BoxGeometry(1, 3.6, 2.4), metal, [1.35, 2.85, 0]);
    const bits = Array.from({ length: 14 }, (_, i) => mesh(g, new THREE.SphereGeometry(0.1, 10, 8), metal, [0, 1.3 + ((i * 0.83) % 3.2), ((i * 0.61) % 2) - 1], false));
    return { g, coat, bits };
  };
  const silver = jar(0, "#bcd8ea", looks.silver), copper = jar(7, "#3a8fd0", looks.copper);
  // --- The battery and the wires ---------------------------------------------------------
  const pile = new THREE.Group();
  pile.position.set(-8, 0, 0);
  scene.add(pile);
  rod(pile, 1.5, 0, 0.4, looks.wood);
  for (let i = 0; i < 9; i++) { rod(pile, 1.1, 0.4 + i * 0.55, 0.6 + i * 0.55, looks.copper); rod(pile, 1.1, 0.6 + i * 0.55, 0.8 + i * 0.55, looks.silver); rod(pile, 1, 0.8 + i * 0.55, 0.94 + i * 0.55, plain("#7a6a54", 1)); }
  lead.push([-8, 5.6, 0], [-7.4, 7.6, 0], [-4, 7.8, 0], [-1.35, 6.2, 0]);
  cord(scene, lead, 0.08, looks.copper);
  const one = cord(scene, [[1.35, 6.2, 0], [2.4, 8, 1], [4, 5, 5], [0, 0.4, 5.2], [-5, 0.4, 4], [-8, 0.5, 1.4]], 0.08, looks.copper);
  const two = new THREE.Group();
  scene.add(two);
  cord(two, [[1.35, 6.2, 0], [2.4, 7.6, 0], [4.6, 7.6, 0], [5.65, 6.2, 0]], 0.08, looks.copper);
  cord(two, [[8.35, 6.2, 0], [10.4, 6.6, 1.4], [10, 0.5, 4.4], [2, 0.4, 5.2], [-5, 0.4, 4], [-8, 0.5, 1.4]], 0.08, looks.copper);
  const run = flow(scene, lead, 7, 0.15, 0.4);

  // --- State -----------------------------------------------------------------
  let amps = 1, seconds = 0, until = 0, both = false, clock = 0;
  const RATE = 60;
  function frame(dt: number) {
    clock += dt;
    const on = seconds < until;
    if (on) seconds = still ? until : Math.min(until, seconds + dt * RATE);
    run(dt, on ? 0.35 * amps : 0);
    copper.g.visible = two.visible = both;
    one.visible = !both;
    for (const [j, each] of [[silver, METAL.silver], [copper, METAL.copper]] as const) {
      j.coat.scale.x = 0.14 + laid(amps, seconds, each) / 330;
      j.bits.forEach((b, i) => { b.visible = on && !still; b.position.x = -1.1 + ((clock * 0.5 * amps + i * 0.137) % 1) * 2.2; });
    }
  }
  const start = (o: { amps?: number; both?: boolean }) => () => { amps = o.amps ?? 1; both = !!o.both; seconds = until = 0; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const scales = () => kit.reading(() => `${Math.round(laid(amps, seconds))} mg`, () => `of silver after ${Math.round(seconds)} seconds`);
  const go = (a: number, to: number, then: () => void) => { amps = a; seconds = 0; until = to; tell("Silver leaves the left plate and lands on the right one.", scales()); kit.when(() => seconds >= to, then); };
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), labels: [["left", "Silver plate", "left"], ["right", "This plate collects the silver"]], play: () =>
      tell("A needle shows how fast charge is flowing. But how much has gone past altogether?", para("In 1833 Michael Faraday found that a current leaves something behind. Send it through the right liquid and it carries metal across. So let it run, then weigh the metal."), onward("Run it")) },
    { shot: "whole", enter: start({}), play: () =>
      tell("Start with a steady current of 1 amp.", scales(), row(button("Run it for 100 seconds", () => go(1, 100, () =>
        found("112 milligrams of silver.", scales(), row(button("Now 200 seconds", () => go(1, 200, () =>
          found("224. Twice the time, twice the silver.", scales(), para("Every second brings the same amount."), onward("Change the current")))))))))) },
    { shot: "whole", enter: start({ amps: 0.5 }), play: () =>
      tell("Now halve the current, but run it for twice as long. If the metal really counts charge, it should come to 112 again.", scales(), row(button("Half an amp, 200 seconds", () => go(0.5, 200, () =>
        found("112. It doesn’t care how fast the charge came, only how much.", sum("½ × 200 = 1 × 100 = ", "100 coulombs", "amps × seconds = the amount of charge"), para("One amp for one second is one coulomb. That’s Coulomb’s name again, on the amount of charge."), onward("Try another metal")))))) },
    { shot: "both", enter: start({ both: true }), labels: [["left", "Silver", "left"], ["third", "Copper"]], play: () =>
      tell("Put a jar of copper in the same loop. The same charge has to go through both.", row(button("Run it for 100 seconds", () => { until = 100; tell("Same charge, two metals."); kit.when(() => seconds >= 100, () =>
        found("112 of silver, but 33 of copper.", para("Do it again and you always get the same pair of numbers. It’s as if every speck of metal needs its own fixed helping of charge before it will move."), para("Faraday noticed that. It hints that charge comes in lumps, but nobody could prove it for another 76 years."), onward("So what did it change?"))); }))) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { left: at(-1.6, 5.4, 1), right: at(1.6, 4, 1), third: at(8.6, 4, 1) } };
}

export const faradayWeigh: Experiment = {
  title: "Faraday, 1833",
  about: "A jar in 3D: a current carries silver from one plate to the other, through a liquid",
  shots: {
    whole: { eye: [2, 11, 32], look: [-2.6, 3.8, 0], aside: 0.18, phone: 1.6 },
    both: { eye: [4, 12, 37], look: [0.8, 3.8, 0], aside: 0.18, phone: 1.75 },
  },
  build,
  recap: [
    "You ran 1 amp for 100 seconds, and it carried 112 mg of silver across.",
    "200 seconds carried 224 mg. Twice the time, twice the charge, twice the silver.",
    "Half the current for twice the time gave 112 mg again. ½ × 200 is the same as 1 × 100.",
    "So the metal counts the total charge: amps × seconds. One amp for one second is one coulomb.",
    "The same charge always moved 112 mg of silver and 33 mg of copper. Every bit of metal seems to need a fixed helping of charge.",
  ],
  chain: {
    line: "You can weigh how much electricity went by.",
    links: [
      { when: "1832 · before", who: "Pixii’s machine", what: "Now there are batteries, magnets, sparks and eels. Is it all the same electricity?", link: ["Back to Pixii’s crank", "#pixii"] },
      { when: "1833 · you are here", who: "Faraday weighs it", what: "The same amount of charge does the same work, wherever it came from.", here: true },
      { when: "1837 · next", who: "Faraday stores it", what: "Now he can count charge, he asks how much of it you can keep.", link: ["Store some charge", "#jars"] },
      { when: "1909", who: "Millikan finds the lump", what: "He measures the smallest helping of charge there is.", link: ["See the lump", "#millikan"] },
    ],
    sources: [["Faraday’s laws of electrolysis", "https://en.wikipedia.org/wiki/Faraday%27s_laws_of_electrolysis"], ["the silver standard for the amp", "https://en.wikipedia.org/wiki/Voltameter"]],
    note: "Faraday used other metals and gases too. The silver figure is the one later used to define the amp, and the coating is drawn much thicker than it would be.",
  },
};
