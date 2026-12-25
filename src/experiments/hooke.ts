import * as THREE from "three";
import { LIMIT, PER_WEIGHT, leftOver, stretch } from "./models";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";

const TOP = 17.4, REST = 11, MM = 0.085, TURNS = 15;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, drawing, mesh, rod, box, table } = stage;
  table(scene, 0);
  box(scene, [9, 0.6, 5], looks.wood, [1, 0.3, 0]);
  box(scene, [0.9, 18.6, 0.9], looks.wood, [4.2, 9.6, -0.6]);
  box(scene, [5.4, 0.7, 0.9], looks.wood, [1.9, 18.5, -0.6]);
  rod(scene, 0.12, TOP, 18.4, looks.brass, 0, -0.1);

  // --- The ruler, in millimetres, with 0 where the empty spring ends -----------------
  const LONG = 104;
  const marks = drawing(256, 1300, (g) => {
    g.fillStyle = "#e9dcbd";
    g.fillRect(0, 0, 256, 1300);
    g.fillStyle = g.strokeStyle = "#2a2015";
    g.font = "700 52px Georgia,serif";
    g.textBaseline = "middle";
    for (let mm = 0; mm <= 100; mm += 2) {
      const y = ((mm + 2) / LONG) * 1300, big = mm % 10 === 0;
      g.lineWidth = big ? 6 : 3;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(big ? 90 : 50, y);
      g.stroke();
      if (big) g.fillText(String(mm), 108, y);
    }
  });
  mesh(scene, new THREE.BoxGeometry(1.7, LONG * MM, 0.12), [looks.wood, looks.wood, looks.wood, looks.wood, new THREE.MeshStandardMaterial({ map: marks, roughness: 0.85 }), looks.wood], [2.2, REST - (LONG / 2 - 2) * MM, -0.1]);
  const flag = mesh(scene, new THREE.BoxGeometry(1.9, 0.07, 0.2), new THREE.MeshBasicMaterial({ color: "#49ace9" }), [2.2, 0, 0.05], false);

  // --- The spring, the pan and the weights -------------------------------------------
  const helix = (bottom: number) => {
    const last = TURNS * 14, points = Array.from({ length: last + 1 }, (_, i) => {
      // The wire curls in to the middle at each end, so it meets the hook above and the pointer below.
      const t = i / last, a = t * TURNS * Math.PI * 2, r = 0.62 * Math.sin(Math.min(1, i / 7, (last - i) / 7) * Math.PI / 2);
      return new THREE.Vector3(Math.cos(a) * r, TOP + 0.05 - t * (TOP - 0.3 - bottom), Math.sin(a) * r);
    });
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), TURNS * 20, 0.085, 6);
  };
  const spring = mesh(scene, helix(REST), looks.iron);
  const low = new THREE.Group();
  scene.add(low);
  rod(low, 0.07, -0.05, 0.4, looks.iron);
  mesh(low, new THREE.ConeGeometry(0.16, 1.4, 16).rotateZ(-Math.PI / 2), looks.blue, [0.75, 0, 0.12]);
  const pan = new THREE.Group();
  low.add(pan);
  for (const a of [0, 1, 2]) stage.cord(pan, [[0, -0.05, 0], [Math.cos(a * 2.09) * 1.15, -1.9, Math.sin(a * 2.09) * 1.15]], 0.025, looks.brass);
  rod(pan, 1.25, -2, -1.9, looks.brass);
  const weights = Array.from({ length: 6 }, (_, i) => {
    const g = new THREE.Group();
    pan.add(g);
    rod(g, 0.85, 0, 0.3, looks.brass);
    rod(g, 0.86, 0.12, 0.16, plain("#7a5520"), 0, 0, false);
    g.position.y = -1.9 + i * 0.31;
    return g;
  });
  const half = rod(pan, 0.55, 0, 0.28, looks.brass);
  const stoneShape = new THREE.IcosahedronGeometry(0.85, 2);
  const stone = mesh(pan, stoneShape, plain("#7f8790", 0.95), [0, -1.25, 0]);
  stone.scale.set(1.1, 0.8, 1);
  const hand = mesh(low, new THREE.TorusGeometry(0.42, 0.09, 12, 40), looks.brass, [0, -0.45, 0]);

  // --- State -----------------------------------------------------------------
  let count = 0, rock = false, byHand = false, pull = 0, furthest = 0, target: number | null = null, at = 0, speed = 0, drawn = -1;
  const STONE = 3.5;
  const goal = () => (byHand ? Math.max(pull, leftOver(furthest)) : stretch(count) + (rock ? stretch(STONE) : 0));
  const calm = () => still || (Math.abs(speed) < 4 && Math.abs(at - goal()) < 0.6);
  function frame(dt: number) {
    if (byHand) furthest = Math.max(furthest, pull);
    if (still) at = goal();
    else if (byHand) at = ease(at, goal(), dt, 12, false);
    else for (let i = 0; i < 4; i++) { speed += ((goal() - at) * 60 - speed * 4.2) * (dt / 4); at += speed * (dt / 4); }
    const y = REST - at * MM;
    low.position.y = y;
    if (Math.abs(at - drawn) > 0.05) { drawn = at; spring.geometry.dispose(); spring.geometry = helix(y); }
    pan.visible = !byHand;
    hand.visible = byHand;
    weights.forEach((w, i) => (w.visible = i < Math.floor(count)));
    half.visible = count % 1 > 0;
    half.position.y = -1.9 + Math.floor(count) * 0.31 + 0.14;
    stone.visible = rock;
    flag.visible = target !== null;
    if (target !== null) flag.position.y = REST - target * MM;
  }
  const start = (o: { count?: number; rock?: boolean; byHand?: boolean; target?: number }) => (jump: boolean) => {
    count = o.count ?? 0; rock = !!o.rock; byHand = !!o.byHand; target = o.target ?? null; pull = furthest = 0;
    if (jump) { at = goal(); speed = 0; }
  };
  /** Waits for the bouncing to stop. */
  const settle = (then: () => void) => { let t = 0; kit.each((dt) => (t += dt)); kit.when(() => t > (still ? 0 : 0.5) && calm(), then); };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const mm = () => kit.reading(() => `${Math.round(at)} mm`, () => "of stretch");
  const hang = (n: number, ask: string, help: string, label: string, result: string, note: string, on: string) => () =>
    tell(ask, para(help), mm(), row(button(label, () => {
      count = n;
      tell("Let it stop bouncing.", mm());
      settle(() => found(result, para(note), onward(on)));
    })));
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), play: () =>
      tell("Pull on a spring and it stretches. Pull harder and it stretches more. Is there a pattern?", para("Robert Hooke thought so. He’d worked it out years before, and kept it secret. In 1678 he told everyone how to check it: hang a wire spring from a nail, and add weights."), onward("Try it")) },
    { shot: "close", enter: start({}), play: hang(1, "The pan is empty and the pointer is at 0. Hang one weight on it.", "All the weights are the same.", "Add a weight", "It stretched 10 mm.", "One weight, 10 mm.", "Write it down") },
    { shot: "close", enter: start({ count: 1 }), book: 1, play: hang(2, "Add a second, exactly the same.", "Watch where the pointer stops.", "Add a weight", "Another 10 mm. That’s 20.", "The second weight did just what the first did.", "One more") },
    { shot: "close", enter: start({ count: 2 }), book: 2, play: hang(3, "And a third.", "Watch where the pointer stops.", "Add a weight", "10 more. That’s 30.", "It isn’t slowing down or speeding up. Every weight buys the same stretch.", "Is it a rule?") },
    { shot: "close", enter: start({ count: 3, target: 50 }), book: 3, play: () =>
      tell("Put the rule on trial, at a weight we haven’t tried: five.", para("If every weight adds 10 mm, five weights should reach 5 × 10 = 50. The blue line marks it."), mm(), row(button("Hang all five", () => {
        count = 5;
        tell("Let it stop bouncing.", mm());
        settle(() => found("50, right on the line.", sum("5 × 10 = ", "50 mm", "Weights × stretch for each one"), para("Hooke put it as “the power of any spring is in the same proportion with the tension thereof”. Twice the pull, twice the stretch."), onward("So what’s it good for?")));
      }))) },
    { shot: "close", enter: start({ rock: true, target: stretch(STONE) }), book: 4, curve: true, play: () => {
      let weighing = false;
      const s = kit.slider({ label: "Weights in the pan", min: 0, max: 6, step: 0.5, value: 0, input: (v) => { count = v; weighing = true; } });
      tell("Now use it backwards. This stone stretches the spring 35 mm. How heavy is it?", para("35 ÷ 10 is 3½ weights, if the rule is right. Swap the stone for weights and see if they reach the same line."), mm(), row(button("Take the stone out", () => {
        rock = false;
        tell("Add weights until the pointer is back on the blue line.", mm(),
          kit.aim({ off: () => (weighing ? at - stretch(STONE) : -99), near: 0.8, calm, high: "Too heavy. Take some out.", low: "Not enough yet. Add more.", done: () =>
            found("3½ weights. The spring weighed the stone.", para("You read a length and got a pull. That’s how a spring turns into a meter: anything that pulls the pointer to 35 is pulling as hard as 3½ weights."), onward("Does it ever go wrong?")) }), s.node);
        s.input.focus({ preventScroll: true });
      })));
    } },
    { shot: "close", enter: start({ byHand: true }), play: () => {
      const s = kit.slider({ label: "Pull it by hand", min: 0, max: 100, value: 0, show: (v) => `${v} mm`, input: (v) => (pull = v) });
      const hint = kit.hint(() => (pull > 90 ? "That’s far enough. Now let go." : pull > 2 ? "Keep pulling, past 90." : furthest <= 2 || at > leftOver(furthest) + 1 ? "" : furthest <= LIMIT ? "It came all the way back. Pull harder, past 90." : "It didn’t quite come back. Pull harder, past 90."));
      tell("Pull it down by hand, past 90 mm, then let go.", para("We’ve taken the pan off, so you can go further than the weights could."), mm(), hint, s.node, row(button("Let go", () => s.set(0))));
      s.input.focus({ preventScroll: true });
      kit.when(() => furthest > 90 && pull <= 2 && at < leftOver(furthest) + 1, () =>
        found("It didn’t come back to 0. The wire is bent for good.", para(`Up to about ${LIMIT} mm, this spring always came home. Past that the metal gives, and the rule stops working. Every spring has a limit like that, so every scale has a “don’t overload” label.`), onward("So what did it change?")));
    } },
  ];
  const at0 = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { ruler: at0(3, REST, 0) } };
}

export const hooke: Experiment = {
  title: "Hooke, 1678",
  about: "Hooke’s spring in 3D: a coil of wire hanging from a stand beside a ruler, with a pan for weights",
  shots: {
    whole: { eye: [9, 13, 42], look: [1, 9.4, 0], aside: 0.14, phone: 1.5 },
    close: { eye: [5, 11, 33], look: [1, 9, 0], aside: 0.15, phone: 1.6 },
  },
  book: { x: "Weights", y: "Stretch", rows: [1, 2, 3, 5].map((n) => [n, stretch(n)]), curve: (n) => n * PER_WEIGHT, from: 0, to: 6, top: 62 },
  build,
  recap: [
    "One weight stretched the spring 10 mm.",
    "The second added another 10, and so did the third. Every weight adds the same stretch.",
    "So five weights should give 5 × 10 = 50 mm, and they did.",
    "You used it backwards. The stone stretched the spring 35 mm, and 35 ÷ 10 = 3½, so it weighs 3½ weights.",
    "You pulled too far and the wire stayed bent. The rule only works up to a limit.",
  ],
  chain: {
    line: "Once you can measure a stretch, you can measure any pull.",
    links: [
      { when: "Early 1600s · before", who: "Galileo times a fall", what: "He can say how things speed up, but not how hard they’re being pulled. There’s no meter for that yet.", link: ["Back to Galileo’s slope", "#galileo"] },
      { when: "1678 · you are here", who: "Hooke gives the rule away", what: "He first printed it as a jumble of letters, ceiiinosssttuu, so nobody could steal it. Unscrambled, it’s Latin for “as the stretch, so the force”.", here: true },
      { when: "1785 · next", who: "Coulomb twists a wire", what: "A twisted wire is a spring too. Twice the twist, twice the push. That’s how he measured a push too small to feel.", link: ["Run Coulomb’s experiment", "#coulomb"] },
      { when: "Today", who: "Your kitchen scales", what: "Inside is a bar of metal that bends by a hair. The bend is measured, and turned into grams." },
    ],
    sources: [["Hooke’s own book, 1678", "https://raw.githubusercontent.com/textcreationpartnership/A44322/master/A44322.xml"]],
    note: "He describes the coil, the pan and the way to measure. The 10 mm a weight, the stone and the overstretching are ours.",
  },
};
