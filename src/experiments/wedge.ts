import * as THREE from "three";
import { WEDGE, slide } from "./models";
import { ease, type Rig, type Stage, type V } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";

const FOOT = 6, TOP = FOOT + WEDGE.high, BALL = 0.62;
const LEFT = -Math.sqrt(WEDGE.long ** 2 - WEDGE.high ** 2), RIGHT = Math.sqrt(WEDGE.short ** 2 - WEDGE.high ** 2);

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, cord, table } = stage;
  table(scene, 0);
  const shape = new THREE.Shape([new THREE.Vector2(LEFT, FOOT), new THREE.Vector2(RIGHT, FOOT), new THREE.Vector2(0, TOP)]);
  mesh(scene, new THREE.ExtrudeGeometry(shape, { depth: 1.6, bevelEnabled: false }), looks.wood, [0, 0, -0.8]);
  for (const x of [LEFT * 0.6, RIGHT * 0.3]) rod(scene, 0.2, 0, FOOT, looks.wood, x, -0.6);

  // --- The way round: up the long slope, down the short one, then back underneath -----
  const lift = BALL + 0.05;
  const up = new THREE.Vector3(-WEDGE.high, -LEFT, 0).normalize().multiplyScalar(lift), down = new THREE.Vector3(WEDGE.high, RIGHT, 0).normalize().multiplyScalar(lift);
  /** A point this far along from the top: minus is down the long slope, plus is down the short one. */
  const along = (d: number): V => {
    const t = Math.abs(d) / (d < 0 ? WEDGE.long : WEDGE.short), off = d < 0 ? up : down;
    return [(d < 0 ? LEFT : RIGHT) * t + off.x, TOP - WEDGE.high * t + off.y, 0];
  };
  const wide = RIGHT - LEFT, SAG = 4.2;
  const under = Array.from({ length: 9 }, (_, i): V => { const t = (i + 1) / 10; return [RIGHT + 0.6 - (wide + 1.2) * t, FOOT - 4 * SAG * t * (1 - t), 0]; });
  const loopPath = new THREE.CatmullRomCurve3([along(-10), along(-5), along(-0.4), along(0.4), along(2.5), along(5), ...under].map((p) => new THREE.Vector3(...p)), true, "catmullrom", 0.3);
  const loop = new THREE.Group(), pairs = new THREE.Group();
  scene.add(loop, pairs);
  mesh(loop, new THREE.TubeGeometry(loopPath, 240, 0.05, 8, true), looks.brass);
  const steel = looks.silver, long = plain("#e0b05c", 0.35), short = looks.blue;
  const beads = Array.from({ length: 14 }, () => mesh(loop, new THREE.SphereGeometry(BALL, 32, 20), steel));
  cord(pairs, [along(-9.4), along(-5), along(-0.4), along(0.4), along(4.6)], 0.05, looks.brass, 0.1);
  const longs = Array.from({ length: 5 }, () => mesh(pairs, new THREE.SphereGeometry(BALL, 32, 20), long));
  const shorts = Array.from({ length: 2 }, () => mesh(pairs, new THREE.SphereGeometry(BALL, 32, 20), short));

  // --- State --------------------------------------------------------------------
  const SETTLED = -0.016; // four on the long slope, two on the short one, eight underneath
  let count = 1, slip = 0, round = SETTLED, spinning = false, ring = false, spun = 0;
  const pull = () => slide(2, WEDGE.short) - slide(count, WEDGE.long);
  const goal = () => Math.max(-0.7, Math.min(0.7, pull() * 1.2));
  const calm = () => Math.abs(slip - goal()) < 0.02;
  const STEP = 1.75; // close enough together that five fit on the long side
  function frame(dt: number) {
    loop.visible = ring;
    pairs.visible = !ring;
    slip = ease(slip, goal(), dt, 4, still);
    longs.forEach((b, i) => { b.visible = i < count; b.position.set(...along(-1.5 - i * STEP + slip)); });
    shorts.forEach((b, i) => b.position.set(...along(1.5 + i * STEP + slip)));
    if (spinning) { spun += dt; round -= still ? 0 : dt * 0.09; }
    beads.forEach((b, i) => b.position.copy(loopPath.getPointAt((((i / beads.length + round) % 1) + 1) % 1)));
  }
  const start = (o: { count?: number; ring?: boolean }) => (jump: boolean) => {
    count = o.count ?? 1; ring = !!o.ring; spinning = false; spun = 0; round = SETTLED;
    if (jump) slip = goal();
  };

  // --- The steps ----------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const beats: Beat[] = [
    { shot: "whole", enter: start({ count: 1 }), play: () =>
      tell("Two strings of balls share one rope over the top of a wedge. Which side wins?", para("Every ball weighs the same. In 1586 Simon Stevin wanted to know what it takes for a pull along one slope to cancel a pull along another."), onward("Try it")) },
    { shot: "whole", enter: start({ count: 1 }), labels: [["long", "Long slope: 10", "left"], ["short", "Short slope: 5"]], play: () => {
      const s = kit.slider({ label: "Balls on the long slope", min: 1, max: 5, value: 1, input: (v) => (count = v) });
      tell("There are two balls on the short, steep side. Add balls to the long side until nothing slides.", para("Same height, but one slope is twice as long."), kit.aim({ off: () => count - 4, near: 0.1, calm, high: "Now the long side drags it down. Take one off.", low: "The steep side still wins. Add another.", done: () =>
        found("Four balance two. The pushes cancel.", sum("4 ÷ 10 = 2 ÷ 5 = ", "0.4", "balls ÷ length of the slope, the same on both sides"), para("Twice the slope, twice the balls. Every one of them is still being pulled, but the pulls match, so nothing moves."), onward("Why exactly double?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", cut: true, enter: start({ ring: true }), play: () =>
      tell("Stevin proved it without measuring anything. Close the string into a loop of 14 balls.", para("Four sit on the long side, two on the short side, and eight hang underneath. Suppose four really could beat two. What would happen?"), row(button("Let the four win", () => {
        spinning = true;
        tell("Each ball that slides down is replaced by another.");
        kit.when(() => spun > (still ? 0 : 3.5), () => found("It would go round for ever, with nobody pushing.", para("After every step the picture looks the same as when it began, so it could never stop. Real necklaces don’t do that. So four can’t beat two, and two can’t beat four."), row(button("Let it be real", () => {
          spinning = false;
          round = SETTLED;
          found("It just hangs there.", para("The eight underneath hang evenly, so they don’t favour either side. That leaves four balancing two."), onward("So what did it change?"));
        }))));
      }))) },
  ];
  return { frame, beats, spots: { long: () => new THREE.Vector3(...along(-8)), short: () => new THREE.Vector3(...along(4.2)) } };
}

export const wedge: Experiment = {
  title: "Stevin, 1586",
  about: "Stevin’s wedge in 3D: strings of balls resting on a long slope and a short slope",
  shots: { whole: { eye: [2, 10, 34], look: [-2.6, 5.6, 0], aside: 0.18, phone: 1.7 } },
  build,
  recap: [
    "Both slopes drop the same height, but one is twice as long, so it’s half as steep.",
    "Two balls on the steep side needed four on the long side to stop them sliding.",
    "So each ball on the long slope pulls half as hard along it. Four halves match two wholes.",
    "Then you closed the string into a loop. If four could beat two, it would go round for ever with nobody pushing.",
    "That doesn’t happen, so the two sides must match. Every ball is still being pulled, but the pulls cancel.",
  ],
  chain: {
    line: "Still doesn’t mean nothing is pushing. It means the pushes cancel.",
    links: [
      { when: "3rd century BC · before", who: "Archimedes balances a beam", what: "He can balance weights that pull straight down.", link: ["Back to the lever", "#lever"] },
      { when: "1586 · you are here", who: "Stevin balances two slopes", what: "He was so pleased with the loop of balls that he put it on the front of his book.", here: true },
      { when: "Early 1600s · next", who: "Galileo lets go", what: "Take one side away and the pushes don’t cancel any more. He times what happens.", link: ["Roll Galileo’s ball", "#galileo"] },
      { when: "1785", who: "Coulomb waits for still", what: "His ball stops where the wire’s twist cancels the electric push. That’s how he reads it.", link: ["Run Coulomb’s experiment", "#coulomb"] },
    ],
    sources: [["Stevin’s life and work", "https://en.wikipedia.org/wiki/Simon_Stevin"]],
    note: "Stevin worked the loop out in his head. The sliding strings are our way of trying it.",
  },
};
