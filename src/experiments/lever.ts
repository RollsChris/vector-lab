import * as THREE from "three";
import { turning } from "./models";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";

const CM = 0.17, HIGH = 9, LOAD = 2, OUT = 24;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, drawing, mesh, rod, box, table } = stage;
  table(scene, 0);
  box(scene, [3.4, 0.5, 3], looks.wood, [0, 0.25, 0]);
  rod(scene, 0.3, 0.5, HIGH - 0.5, looks.wood);
  mesh(scene, new THREE.ConeGeometry(0.55, 0.9, 32), looks.brass, [0, HIGH - 0.55, 0]);

  // --- The beam, marked in centimetres from the middle ----------------------------
  const beam = new THREE.Group();
  beam.position.y = HIGH;
  scene.add(beam);
  const marks = drawing(2048, 96, (g) => {
    g.fillStyle = "#e9dcbd";
    g.fillRect(0, 0, 2048, 96);
    g.fillStyle = g.strokeStyle = "#2a2015";
    g.font = "700 40px Georgia,serif";
    g.textAlign = "center";
    for (let cm = -50; cm <= 50; cm += 2) {
      const x = ((cm + 52) / 104) * 2048, big = cm % 10 === 0;
      g.lineWidth = big ? 5 : 2;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, big ? 36 : 20);
      g.stroke();
      if (big) g.fillText(String(Math.abs(cm)), x, 82);
    }
  });
  mesh(beam, new THREE.BoxGeometry(104 * CM, 0.8, 0.35), [looks.wood, looks.wood, looks.wood, looks.wood, new THREE.MeshStandardMaterial({ map: marks, roughness: 0.85 }), looks.wood]);
  /** Weights on a string, hanging straight down however the beam tips. */
  const hang = (most: number) => {
    const g = new THREE.Group();
    scene.add(g);
    rod(g, 0.035, -2.4, 0.4, looks.paper);
    const each = Array.from({ length: most }, (_, i) => rod(g, 0.75, -2.7 - i * 0.42, -2.34 - i * 0.42, i % 2 ? looks.brass : plain("#b98a3a", 0.45)));
    return { g, show: (n: number) => each.forEach((w, i) => (w.visible = i < n)) };
  };
  const left = hang(LOAD), right = hang(6);
  left.show(LOAD);

  // --- State --------------------------------------------------------------------
  let count = 1, out = 10, tilt = 0;
  const goal = () => Math.max(-0.2, Math.min(0.2, (turning(LOAD, OUT) - turning(count, out)) * 0.012));
  const calm = () => Math.abs(tilt - goal()) < 0.004;
  const place = (g: THREE.Group, cm: number) => g.position.set(Math.cos(tilt) * cm * CM, HIGH + Math.sin(tilt) * cm * CM - 0.4, 0.25);
  function frame(dt: number) {
    tilt = ease(tilt, goal(), dt, 4, still);
    beam.rotation.z = tilt;
    place(left.g, -OUT);
    place(right.g, out);
    right.show(count);
  }
  const start = (n: number, at: number) => (jump: boolean) => { count = n; out = at; if (jump) tilt = goal(); };

  // --- The steps ----------------------------------------------------------------
  const { tell, found, para, sum, onward } = kit;
  const level = (n: number, ask: string, help: string, result: string, meaning: string, on: string) => () => {
    const need = turning(LOAD, OUT) / n;
    const s = kit.slider({ label: "Distance from the middle", min: 4, max: 50, value: out, show: (v) => `${v} cm`, input: (v) => (out = v) });
    tell(ask, para(help), kit.aim({ off: () => out - need, near: 0.1, calm, high: "Too far out: the right side sinks. Bring it in.", low: "The left side is still winning. Move it further out.", done: () =>
      found(result, sum(`${n} × ${need} = `, String(n * need), "weights × distance from the middle"), para(meaning), onward(on)) }), s.node);
    s.input.focus({ preventScroll: true });
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start(1, 10), labels: [["left", "Two weights, 24 cm out", "left"]], play: () =>
      tell("Two weights on the left, one on the right. Can one ever hold up two?", para("On the Egyptian balance both arms had to match. Archimedes asked what happens when they don’t."), onward("Try it")) },
    { shot: "whole", enter: start(1, 10), labels: [["left", "Two weights, 24 cm out", "left"]], play: level(1, "Slide the single weight along until the beam is level.", "You can’t add any weight. All you can change is where it hangs.",
      "One weight holds up two, from twice as far out.", "The left side is 2 × 24, and that’s 48 as well.", "Write it down") },
    { shot: "whole", enter: start(4, 40), book: 1, play: level(4, "Now you’ve got four weights. Where do they balance the same two?", "Four is a lot more than two, so guess which way they’ll need to go.",
      "Right in close, at 12 cm.", "It’s 48 again. More weight, less distance.", "Is it a rule?") },
    { shot: "whole", enter: start(6, 30), book: 2, play: level(6, "Test the rule with six weights. It should come to 48 again.", "48 ÷ 6 = 8, so it should balance at 8 cm. See if it does.",
      "8 cm, just as the rule said.", "Weight times distance is called the turning effect. The beam is level when both sides turn equally hard.", "So what did it change?") },
  ];
  return { frame, beats, spots: { left: () => left.g.position.clone().add(new THREE.Vector3(-0.8, -2.6, 0)) } };
}

export const lever: Experiment = {
  title: "Archimedes, 3rd century BC",
  about: "A lever in 3D: a marked beam on a pivot with weights hanging from both sides",
  shots: { whole: { eye: [5, 13, 40], look: [0, 6.4, 0], aside: 0.17, phone: 1.7 } },
  book: { x: "Weights", y: "Distance", rows: [1, 4, 6].map((n) => [n, turning(LOAD, OUT) / n]), curve: (n) => turning(LOAD, OUT) / n, from: 0.9, to: 7, top: 55 },
  build,
  recap: [
    "There were two weights on the left, 24 cm from the middle. 2 × 24 = 48.",
    "One weight on the right balanced them at 48 cm. 1 × 48 = 48.",
    "Four weights balanced them at 12 cm. 4 × 12 = 48.",
    "So the weight on its own doesn’t decide it, and neither does the distance. It’s the two multiplied together.",
    "You tested that with six weights. 48 ÷ 6 = 8, and they balanced at 8 cm.",
  ],
  chain: {
    line: "How far out you push matters as much as how hard.",
    links: [
      { when: "2600 BC · before", who: "Matching stones", what: "A balance with equal arms can count a pull.", link: ["Back to the balance", "#rods"] },
      { when: "3rd century BC · you are here", who: "Archimedes writes the rule", what: "Weight times distance. A small pull a long way out can match a big one close in.", here: true },
      { when: "1586 · next", who: "Stevin tilts the pull", what: "Everything here pulls straight down. He asks about pulls along a slope.", link: ["Try Stevin’s wedge", "#wedge"] },
      { when: "1785", who: "Coulomb uses a long arm", what: "His charged ball sits at the end of a long needle, so even a tiny push can twist the wire.", link: ["Run Coulomb’s experiment", "#coulomb"] },
    ],
    sources: [["On the Equilibrium of Planes", "https://en.wikipedia.org/wiki/On_the_Equilibrium_of_Planes"]],
    note: "The rule is his. The weights and centimetres are ours.",
  },
};
