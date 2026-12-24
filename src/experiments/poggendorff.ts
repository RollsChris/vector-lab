import * as THREE from "three";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { tapped } from "./models";

const CM = 0.15, X = (cm: number) => (cm - 50) * CM, WIRE = 1.35, MYSTERY = 1.1;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, drawing, mesh, rod, box, cord, table } = stage;
  table(scene, 0);
  // --- A metre of bare wire stretched along a ruler ------------------------------------
  box(scene, [18, 0.8, 3], looks.wood, [0, 0.4, 0]);
  const marks = drawing(2048, 160, (g) => {
    g.fillStyle = "#e9dcbd";
    g.fillRect(0, 0, 2048, 160);
    g.fillStyle = g.strokeStyle = "#2a2015";
    g.font = "700 60px Georgia,serif";
    g.textAlign = "center";
    for (let cm = 0; cm <= 100; cm += 1) {
      const x = 48 + (cm / 100) * 1952;
      g.lineWidth = cm % 10 ? 2 : 6;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, cm % 10 ? (cm % 5 ? 28 : 44) : 62);
      g.stroke();
      if (cm % 10 === 0) g.fillText(String(cm), x, 132);
    }
  });
  mesh(scene, new THREE.PlaneGeometry((2048 / 1952) * 100 * CM, 1.2).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: marks, roughness: 0.85 }), [0, 0.82, 0.75], false);
  mesh(scene, new THREE.CylinderGeometry(0.06, 0.06, 100 * CM, 16).rotateZ(Math.PI / 2), looks.silver, [0, WIRE, 0]);
  for (const x of [X(0), X(100)]) rod(scene, 0.28, 0.8, WIRE + 0.25, looks.brass, x);
  /** A battery lying on its side, with its plus end on the right. */
  const cell = (x: number, z: number, long: number, color: string) => {
    const g = new THREE.Group();
    g.position.set(x, 0.85, z);
    scene.add(g);
    mesh(g, new THREE.CylinderGeometry(0.8, 0.8, long, 40).rotateZ(Math.PI / 2), plain(color, 0.4));
    mesh(g, new THREE.CylinderGeometry(0.82, 0.82, long * 0.22, 40).rotateZ(Math.PI / 2), looks.copper, [long * 0.39, 0, 0]);
    return g;
  };
  cell(0, -5, 4.4, "#22384a");
  cord(scene, [[-2.2, 0.85, -5], [-5.5, 0.4, -4.6], [X(0), 0.7, -2.4], [X(0), WIRE, 0]], 0.08, looks.copper);
  cord(scene, [[2.2, 0.85, -5], [5.5, 0.4, -4.6], [X(100), 0.7, -2.4], [X(100), WIRE, 0]], 0.08, looks.copper);
  // --- The sliding contact and the meter ------------------------------------------------
  const tap = new THREE.Group();
  scene.add(tap);
  mesh(tap, new THREE.ConeGeometry(0.3, 0.9, 24).rotateX(Math.PI), looks.blue, [0, WIRE + 0.5, 0]);
  rod(tap, 0.16, WIRE + 0.9, WIRE + 2, looks.brass);
  const lead = mesh(scene, new THREE.BufferGeometry(), looks.copper);
  const meter = new THREE.Group();
  meter.position.set(1.5, 0, 6);
  scene.add(meter);
  rod(meter, 1.5, 0, 0.9, looks.brass);
  rod(meter, 1.3, 0.9, 0.95, looks.paper);
  const needle = stage.needle(meter, 2.2, 0.32);
  needle.position.y = 1.15;
  const zero = box(meter, [0.09, 0.04, 0.4], plain("#2a2015"), [0, 0.98, -1.05]);
  zero.castShadow = false;
  const unknown = cell(-4, 6, 3, "#5a3a68");
  const plainLead = cord(scene, [[0, 0.5, 6], [-4, 0.3, 5.4], [X(0) - 0.6, 0.5, 3], [X(0), WIRE, 0]], 0.07, looks.copper);
  const mysteryLeads = new THREE.Group();
  scene.add(mysteryLeads);
  cord(mysteryLeads, [[0, 0.5, 6], [-1, 0.4, 6.2], [-2.5, 0.85, 6]], 0.07, looks.copper);
  cord(mysteryLeads, [[-5.5, 0.85, 6], [-7.4, 0.4, 5], [X(0) - 0.4, 0.7, 2], [X(0), WIRE, 0]], 0.07, looks.copper);

  // --- State -----------------------------------------------------------------
  let cm = 10, mystery = false, shown = 10, drawn = -1, tilt = 0;
  const calm = () => Math.abs(shown - cm) < 0.15;
  function frame(dt: number) {
    shown = ease(shown, cm, dt, 10, still);
    tap.position.x = X(shown);
    if (Math.abs(shown - drawn) > 0.02) {
      drawn = shown;
      lead.geometry.dispose();
      lead.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[X(shown), WIRE + 2, 0], [X(shown) + 0.3, WIRE + 2.5, 1.2], [X(shown) * 0.5 + 2, 1.4, 3.6], [3, 0.5, 6]].map((p) => new THREE.Vector3(...(p as [number, number, number])))), 48, 0.07, 10);
    }
    const v = tapped(shown) - (mystery ? MYSTERY : 0);
    tilt = ease(tilt, Math.max(-1.1, Math.min(1.1, v * (mystery ? 2.4 : 0.55))), dt, 8, still);
    needle.rotation.y = -tilt;
    unknown.visible = mysteryLeads.visible = mystery;
    plainLead.visible = !mystery;
  }
  const start = (at: number, odd = false) => (jump: boolean) => { cm = at; mystery = odd; if (jump) shown = at; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, onward } = kit;
  const volts = () => kit.reading(() => `${tapped(shown).toFixed(2)} V`, () => "between the left end and the pointer");
  const move = (to: number, ask: string, help: string, seen: boolean, result: string, sums: HTMLElement, meaning: string, on: string) => () => {
    const s = kit.slider({ label: "Slide the pointer", min: 0, max: 100, value: cm, show: (v) => `${v} cm`, input: (v) => (cm = v) });
    tell(ask, para(help), ...(seen ? [volts()] : []), kit.aim({ off: () => cm - to, near: 0.4, calm, high: seen ? "Too far. Come back a bit." : "The needle’s leaning right. Your wire is winning.", low: seen ? "Further along." : "The needle’s leaning left. The mystery battery is winning.", done: () => found(result, sums, para(meaning), onward(on)) }), s.node);
    s.input.focus({ preventScroll: true });
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start(10), labels: [["wire", "A metre of bare wire"], ["cell", "A 2 volt battery"]], play: () =>
      tell("The volts get used up on the way round. So could you stop part way, and take only some of them?", para("In 1841 Johann Poggendorff stretched a wire along a ruler, joined a battery across it, and touched it with a pointer he could slide."), onward("Slide it")) },
    { shot: "whole", enter: start(10), play: move(50, "The whole wire uses 2 volts. Slide the pointer to the halfway mark.", "The meter shows the volts between the left end and the pointer.", true, "Halfway along, half the volts.", sum("50 ÷ 100 × 2 = ", "1 volt", "your share of the wire × all the volts"), "Every centimetre of the wire is the same, so each one uses the same tiny bit of the push.", "Is it a rule?") },
    { shot: "whole", enter: start(50), play: move(25, "A quarter of the way should give a quarter of 2 volts, which is half a volt. Go to 25 cm.", "It’s Kirchhoff’s hill again, but this time it’s one smooth slope.", true, "0.50. You can pick any voltage you like.", sum("25 ÷ 100 × 2 = ", "0.5 volts", "your share of the wire × all the volts"), "Two resistors in a row do the same thing. If one is 250 ohms and the other is 750, the first gets 250 of the 1,000, so it gets a quarter of the volts. That’s a voltage divider.", "What did he use it for?") },
    { shot: "whole", enter: start(20, true), labels: [["mystery", "Mystery battery", "left"]], play: move(55, "Here’s a battery nobody has measured. Set it against your wire, and slide until the needle sits at zero.", "The battery pushes one way and your piece of wire pushes the other.", false, "It’s a draw at 55 cm, so the battery is 1.1 volts.", sum("55 ÷ 100 × 2 = ", "1.1 volts", "the push that cancels the battery’s push"), "At zero, nothing flows out of the mystery battery, so measuring it didn’t disturb it. It’s the tug of war from Stevin’s slopes, with volts.", "So what did it change?") },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { wire: at(4, WIRE, 0), cell: at(1.5, 1.7, -5), mystery: at(-5, 1.8, 6) } };
}

export const poggendorff: Experiment = {
  title: "Poggendorff, 1841",
  about: "A metre of wire in 3D along a ruler, with a sliding pointer, a battery and a meter",
  shots: { whole: { eye: [2, 21, 27], look: [0, 0.4, 0.4], aside: 0.2, phone: 1.9 } },
  build,
  recap: [
    "You joined 2 volts across a metre of wire. The wire uses them up evenly, a little in every centimetre.",
    "Halfway along was half the volts: 50 ÷ 100 × 2 = 1.",
    "A quarter of the way was a quarter of the volts: 25 ÷ 100 × 2 = 0.5.",
    "Two resistors in a row do the same. Each gets a share of the volts to match its share of the resistance.",
    "You set a mystery battery against the wire and slid until the needle read zero. The two pushes cancelled.",
    "That was at 55 cm, and 55 ÷ 100 × 2 = 1.1. So the battery is 1.1 volts.",
  ],
  chain: {
    line: "Slide along a wire and you can have any voltage you want.",
    links: [
      { when: "1845 · before", who: "Kirchhoff’s hill", what: "Round a loop, the volts all get used up.", link: ["Back to Kirchhoff’s hill", "#kirchhoff"] },
      { when: "1841 · you are here", who: "Poggendorff’s wire", what: "Stop part way down the hill and you get part of the volts.", here: true },
      { when: "1843 · next", who: "Wheatstone’s bridge", what: "Put two of these side by side and you can compare them.", link: ["Balance the bridge", "#wheatstone"] },
      { when: "Today", who: "Your volume knob", what: "It’s this wire bent into a circle. Your Arduino reads one the same way." },
    ],
    sources: [["Poggendorff’s life", "https://en.wikipedia.org/wiki/Johann_Christian_Poggendorff"], ["the potentiometer", "https://en.wikipedia.org/wiki/Potentiometer_(measuring_instrument)"]],
    note: "The 2 volts and the metre are ours. 1.1 volts is what a Daniell cell gives, and telegraphs ran on those.",
  },
};
