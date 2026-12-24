import * as THREE from "three";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { field } from "./models";

const BALL = 1.1, STEP = 3.2, UNDER = 0.35;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, ring, glow, table } = stage;
  table(scene, -0.6);
  rod(scene, 13.4, -0.5, -0.1, looks.wood, 0, 0, false, 96);
  rod(scene, 13, -0.1, 0.1, new THREE.MeshStandardMaterial({ color: "#1d2a33", roughness: 0.12, metalness: 0.3 }), 0, 0, false, 96);
  ring(scene, 13.2, 0.1, 0.25, looks.brass);
  const red = plain("#ff7b6b", 0.35), blue = plain("#49ace9", 0.35);
  const one = mesh(scene, new THREE.SphereGeometry(BALL, 40, 28), red, [0, BALL, 0]), two = mesh(scene, new THREE.SphereGeometry(BALL, 40, 28), blue, [5, BALL, 0]);
  for (const b of [one, two]) glow(b, 5, 0.5);

  // --- Seeds floating in the oil: each one turns to lie along the push -------------------
  const SEEDS = 1500, seeds = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.05, 0.07), plain("#e9dcbd", 0.8), SEEDS), dummy = new THREE.Object3D();
  scene.add(seeds);
  // Spread evenly, like the seeds on a sunflower, and pointing every which way to begin with.
  const spots = Array.from({ length: SEEDS }, (_, i) => { const r = 12.6 * Math.sqrt((i + 0.5) / SEEDS), a = i * 2.39996; return { x: Math.cos(a) * r, z: Math.sin(a) * r, wild: (i * 1.7) % Math.PI }; });
  const probe = new THREE.Group();
  scene.add(probe);
  mesh(probe, new THREE.SphereGeometry(0.42, 32, 20), red, [0, 0.9, 0]);
  const twin = mesh(probe, new THREE.SphereGeometry(0.42, 32, 20), red, [0, 0.9, 0.95]);
  const arrow = new THREE.Group();
  probe.add(arrow);
  const shaft = mesh(arrow, new THREE.CylinderGeometry(0.13, 0.13, 1, 16).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), looks.blue, [0, 0.9, 0], false);
  const tip = mesh(arrow, new THREE.ConeGeometry(0.34, 0.8, 24).rotateZ(-Math.PI / 2), looks.blue, [0, 0.9, 0], false);

  // --- State -----------------------------------------------------------------
  let lined = 0, wanted = 0, pair = false, away = 3, probing = false, units = 1, drawn = "", shown = 3;
  const homes = (): [number, number, number][] => (pair ? [[-5, 0, 1], [5, 0, -1]] : [[-7, 0, 1]]);
  function lay() {
    const now = `${lined.toFixed(3)} ${pair}`;
    if (now === drawn) return;
    drawn = now;
    spots.forEach((s, i) => {
      let fx = 0, fz = 0, covered = false;
      for (const [x, z, q] of homes()) { const dx = s.x - x, dz = s.z - z, r = Math.hypot(dx, dz) || 0.01; fx += (q * dx) / r ** 3; fz += (q * dz) / r ** 3; covered ||= r < UNDER; }
      let turn = Math.atan2(-fz, fx) - s.wild;
      turn -= Math.round(turn / Math.PI) * Math.PI; // a seed has no front, so it takes the short way round
      dummy.position.set(s.x, 0.16, s.z);
      dummy.rotation.y = s.wild + turn * lined;
      dummy.scale.setScalar(covered ? 0.001 : 1);
      dummy.updateMatrix();
      seeds.setMatrixAt(i, dummy.matrix);
    });
    seeds.instanceMatrix.needsUpdate = true;
  }
  function frame(dt: number) {
    lined = still ? wanted : Math.abs(wanted - lined) < 0.002 ? wanted : ease(lined, wanted, dt, 2.2, false);
    lay();
    one.position.x = homes()[0][0];
    two.visible = pair;
    shown = ease(shown, away, dt, 10, still);
    probe.visible = probing;
    probe.position.set(-7 + shown * STEP, 0, 0);
    twin.visible = units === 2;
    const long = Math.min(1.1 + (field(shown) * units) / 6, 7);
    shaft.scale.x = long;
    tip.position.x = long + 0.3;
  }
  const start = (o: { lined?: boolean; pair?: boolean; away?: number; probing?: boolean; units?: number }) => (jump: boolean) => {
    wanted = o.lined ? 1 : 0; pair = !!o.pair; away = o.away ?? 3; probing = !!o.probing; units = o.units ?? 1;
    if (jump) { lined = wanted; shown = away; } else if (!wanted) lined = 0;
  };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const settled = () => Math.abs(lined - wanted) < 0.02;
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), play: () =>
      tell("Coulomb’s balls push each other with nothing in between. So how does the push get across?", para("Michael Faraday didn’t believe in a push that jumps a gap. He thought the space itself must be doing something, and he looked for ways to make it show."), onward("Look at the space")) },
    { shot: "whole", enter: start({}), labels: [["one", "A charged ball"]], play: () =>
      tell("This is a dish of oil with grass seeds floating in it. They point every which way.", para("Each seed is free to turn. Charge up the ball and see what they do."), row(button("Charge the ball", () => {
        wanted = 1;
        tell("Watch the seeds.");
        kit.when(settled, () => found("They all line up, straight out from the ball.", para("You aren’t looking at the ball any more. You’re looking at the space round it. There’s a push waiting at every spot, even where there’s nothing to feel it."), onward("Feel it")));
      }))) },
    { shot: "whole", enter: start({ lined: true, probing: true, away: 1 }), play: () => {
      let far = false;
      const s = kit.slider({ label: "Move the little ball", min: 1, max: 6, step: 1, value: 1, show: (v) => `${v} step${v === 1 ? "" : "s"} away`, input: (v) => { away = v; far ||= v === 6; } });
      tell("Put a small charged ball in, to feel the push. Move it all the way out.", para("The arrow shows how hard it’s pushed, and which way."), kit.reading(() => String(+field(Math.round(shown)).toFixed(1)), () => "push on the little ball"), s.node);
      s.input.focus({ preventScroll: true });
      kit.when(() => far && Math.abs(shown - 6) < 0.05, () => found("36 up close, 9 at two steps, and only 1 at six.", para("That’s Coulomb’s rule again. Two steps out it’s 36 ÷ (2 × 2), and six steps out it’s 36 ÷ (6 × 6). The lines spread apart, and where they’re spread out the push is weak."), onward("Is it the ball or the place?")));
    } },
    { shot: "whole", enter: start({ lined: true, probing: true, away: 2 }), play: () =>
      tell("At two steps, one unit of charge feels a push of 9. What will two units feel?", para("The place is the same. Only the charge you put there is different."), row(button("Put two there", () => {
        units = 2;
        found("18. Twice the charge, twice the push.", sum("18 ÷ 2 = ", "9", "the push on each unit, the same as before"), para("So 9 belongs to the place, not to the thing you put there. That number is called the field. Know the field and you can work out the push on anything."), onward("Add the other kind"));
      }))) },
    { shot: "whole", enter: start({ lined: false, pair: true }), labels: [["one", "Plus"], ["two", "Minus"]], play: () =>
      tell("Now put a plus ball and a minus ball in the same dish.", row(button("Charge them both", () => {
        wanted = 1;
        tell("Watch the space between them.");
        kit.when(settled, () => found("The lines leave one and land on the other.", para("A charge let go near the plus would be pushed along a line, all the way to the minus. Keep that picture. It’s what happens inside a wire when you join up a battery."), onward("So what did it change?")));
      }))) },
  ];
  const over = (m: THREE.Object3D) => () => m.position.clone().add(new THREE.Vector3(0.6, 1.2, 0));
  const spotsAt: Record<string, () => THREE.Vector3> = { one: over(one), two: over(two) };
  return { frame, beats, spots: spotsAt };
}

export const faradayLines: Experiment = {
  title: "Faraday, 1840s",
  about: "A dish of oil in 3D, with seeds that line up around a charged ball",
  shots: { whole: { eye: [4, 35, 36], look: [0, 0, 0], aside: 0.2, phone: 1.75 } },
  build,
  recap: [
    "The seeds in the oil pointed every which way. You charged the ball and they all lined up, straight out from it.",
    "So the charge does something to the space around it, even where there’s nothing to push.",
    "You put a little charge in to feel it. One step away the push was 36, and two steps away it was 36 ÷ (2 × 2) = 9.",
    "You doubled the charge at the same spot. The push doubled to 18, but each unit still felt 9.",
    "So 9 belongs to the place. The push on each unit of charge at a place is called the field.",
    "With a plus and a minus, the lines run from one to the other. That’s the way a charge would be pushed.",
  ],
  chain: {
    line: "Empty space isn’t empty. There’s a push at every point in it.",
    links: [
      { when: "1785 · before", who: "Coulomb measures the push", what: "He has the rule, but not how the push gets from one ball to the other.", link: ["Back to Coulomb’s wire", "#coulomb"] },
      { when: "1840s · you are here", who: "Faraday draws lines", what: "He had very little maths, so he drew pictures of the space instead. They turned out to be right.", here: true },
      { when: "1798 · next", who: "Rumford boils water", what: "Moving something against a push takes effort. Where does the effort go?", link: ["Bore Rumford’s cannon", "#rumford"] },
      { when: "1860s", who: "Maxwell adds the maths", what: "He turned Faraday’s lines into equations, and they predicted radio waves." },
    ],
    sources: [["the history of field lines", "https://en.wikipedia.org/wiki/Field_line"], ["Faraday’s life and work", "https://en.wikipedia.org/wiki/Michael_Faraday"]],
    note: "Faraday mostly drew his lines with iron filings round magnets. Seeds in oil show the same thing for charge. The numbers are ours.",
  },
};
