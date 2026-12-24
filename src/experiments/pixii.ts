import * as THREE from "three";
import { type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { dynamo } from "./models";

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, box, cord, glow, table } = stage;
  table(scene, 0);
  box(scene, [9, 0.5, 6], looks.wood, [0, 0.25, 0]);
  for (const x of [-3.9, 3.9]) box(scene, [0.6, 13, 0.6], looks.wood, [x, 6.7, -1.2]);
  box(scene, [8.4, 0.7, 0.7], looks.wood, [0, 13.2, -1.2]);
  // --- Two coils hanging from an iron yoke ---------------------------------------------
  box(scene, [5.2, 0.8, 1.2], looks.iron, [0, 12, 0]);
  box(scene, [0.4, 0.8, 1.6], looks.iron, [0, 12.6, -0.7]);
  for (const x of [-2, 2]) {
    rod(scene, 0.5, 7.9, 12, looks.iron, x);
    for (const y of [8.2, 11.4]) rod(scene, 1.35, y, y + 0.14, looks.wood, x);
    for (let i = 0; i < 15; i++) mesh(scene, new THREE.TorusGeometry(1.08, 0.1, 10, 48).rotateX(Math.PI / 2), looks.copper, [x, 8.46 + i * 0.2, 0]);
  }
  cord(scene, [[-3.1, 8.5, 0], [-4.6, 6, 1.5], [-6.2, 2, 2.4], [-7.2, 1.2, 2]], 0.07, looks.copper);
  cord(scene, [[3.1, 8.5, 0], [4.8, 5, 2.6], [0, 0.65, 4], [-6, 0.6, 3.4], [-7.4, 1.2, 2.4]], 0.07, looks.copper);
  // --- The magnet that spins underneath, on a shaft with a crank ------------------------------
  const magnet = new THREE.Group();
  scene.add(magnet);
  rod(magnet, 0.25, 0.5, 3.4, looks.brass);
  const bend = (from: number, m: THREE.Material) => mesh(magnet, new THREE.TorusGeometry(2, 0.62, 20, 32, Math.PI / 2).rotateZ(from), m, [0, 5.2, 0]);
  const north = plain("#c8362c", 0.35);
  bend(Math.PI, north); bend(Math.PI * 1.5, looks.silver);
  const ends = [[-2, north], [2, looks.silver]].map(([x, m]) => rod(magnet, 0.62, 5.2, 7.5, m as THREE.Material, x as number));
  ends.forEach((e) => (e.castShadow = true));
  const wheel = mesh(scene, new THREE.CylinderGeometry(1.5, 1.5, 0.3, 48).rotateX(Math.PI / 2), looks.brass, [0, 2, 1.9]);
  rod(wheel, 0.12, -0.1, 0.1, looks.wood);
  mesh(wheel, new THREE.CylinderGeometry(0.16, 0.16, 1.3, 16).rotateX(Math.PI / 2), looks.wood, [1, 0, 0.7]);
  // --- A meter whose needle can go either way ---------------------------------------------
  const face = new THREE.Group();
  face.position.set(-7.6, 0, 1.4);
  scene.add(face);
  box(face, [4.2, 3.4, 0.9], looks.wood, [0, 1.7, 0]);
  mesh(face, new THREE.PlaneGeometry(3.7, 2.8), looks.paper, [0, 1.75, 0.46], false);
  const hand = mesh(face, new THREE.BoxGeometry(0.1, 2.1, 0.06).translate(0, 1.05, 0), new THREE.MeshBasicMaterial({ color: "#c8362c" }), [0, 0.6, 0.52], false);
  const lights = [-2, 2].map((x) => { const g = glow(scene, 5); g.position.set(x, 9.8, 0.6); return g; });

  // --- State -----------------------------------------------------------------
  let turns = 0, spin = 0, clock = 0, single = false, stopped = true, past: number[] = [];
  const HOLD = 180;
  const push = () => (stopped ? 0 : single ? Math.sin(spin) : dynamo(0.25 / Math.max(turns, 1), turns) * Math.sin(spin));
  function frame(dt: number) {
    clock += dt;
    if (single && !stopped) { spin += dt * (still ? 60 : Math.PI / 2); if (spin >= Math.PI * 2) { spin = Math.PI * 2; stopped = true; } past = Array.from({ length: Math.max(2, Math.round((spin / Math.PI / 2) * 121)) }, (_, i) => Math.sin((i / 120) * Math.PI * 2) * 0.8); }
    else if (!stopped) spin += dt * turns * 2;
    magnet.rotation.y = spin;
    wheel.rotation.z = -spin;
    const p = single ? push() : push() / 6;
    hand.rotation.z = -Math.max(-1, Math.min(1, p)) * 0.75;
    lights.forEach((l) => (l.material.opacity = Math.abs(p) * 0.5));
  }
  /** One second of the push, as a wave. */
  const wave = () => [{ color: "#49ace9", at: Array.from({ length: HOLD + 1 }, (_, i) => dynamo(i / HOLD, turns) / 6.4) }];
  const start = (o: { turns?: number }) => () => { turns = o.turns ?? 0; stopped = !turns; single = false; spin = 0; past = []; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), labels: [["coil", "Two coils of wire"], ["magnet", "A magnet that can spin"]], play: () =>
      tell("Faraday’s magnet only gives a kick while it moves. So don’t let it stop.", para("In 1832 Hippolyte Pixii, a Paris instrument maker, put the magnet on a crank under two coils. Turn the handle and its ends sweep past the wire, over and over."), onward("Turn the handle")) },
    { shot: "whole", enter: start({}), play: () =>
      tell("Turn it once, slowly, all the way round.", para("The red end of the magnet starts under the left coil."), row(button("Turn it once", () => {
        single = true; stopped = false; spin = 0; past = [];
        tell("Watch the needle and the line.", kit.trace(() => [{ color: "#49ace9", at: past, of: 121 }], "The push from the coils during one turn"));
        kit.when(() => stopped, () => found("It pushes one way, then the other, and it’s back where it started.", kit.trace(() => [{ color: "#49ace9", at: past }], "One turn, one whole wave"), para("In the first half of the turn the ends swap over. In the second half they swap back, so the push runs backwards."), onward("Keep it spinning")));
      }))) },
    { shot: "whole", enter: start({ turns: 1 }), play: () => {
      const s = kit.slider({ label: "Turns each second", min: 1, max: 6, value: 1, input: (v) => (turns = v) });
      tell("One turn makes one wave. So four turns a second should make four waves. Try it, and count the tops.", kit.trace(wave, "One second"), kit.aim({ off: () => turns - 4, near: 0.1, calm: () => true, high: "Too fast. Slow it down.", low: "Faster than that.", done: () =>
        found("Four tops, four waves a second.", kit.trace(wave, "One second"), para("The waves got taller too. That’s Faraday’s rule: move faster and you get a bigger kick. Waves per second is called frequency, and we count it in hertz."), onward("How long is one wave?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", enter: start({ turns: 4 }), play: () =>
      tell("Four waves share one second, so each lasts 1 ÷ 4 = a quarter of a second. What about five?", kit.trace(wave, "One second"), row(button("Turn it 5 times a second", () => {
        turns = 5;
        found("Each one gets a fifth of a second.", kit.trace(wave, "One second"), sum("1 ÷ 5 = ", "0.2 seconds", "one second, shared between five waves"), para("The mains in a British house does this 50 times a second, so each wave takes 1 ÷ 50 = 0.02 seconds. It’s still a magnet going round near a coil."), onward("So what did it change?"));
      }))) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { coil: at(3.2, 10, 0), magnet: at(2.4, 5.4, 0.6) } };
}

export const pixii: Experiment = {
  title: "Pixii, 1832",
  about: "Pixii’s machine in 3D: a horseshoe magnet on a crank spins under two coils of wire",
  shots: { whole: { eye: [9, 13, 36], look: [-1.6, 6.4, 0], aside: 0.18, phone: 1.65 } },
  build,
  recap: [
    "A magnet only makes a push in a coil while it’s moving, so you put it on a crank.",
    "You turned it once. The push went one way, then the other, because the ends of the magnet swapped over and swapped back.",
    "So one turn makes one whole wave.",
    "Four turns a second made four waves a second. That’s the frequency: 4 hertz.",
    "The faster you turned, the taller the waves got, because the magnet was changing things faster.",
    "Five waves share a second, so each one lasts 1 ÷ 5 = 0.2 seconds. Mains does 50, so each lasts 0.02 seconds.",
  ],
  chain: {
    line: "Turn a handle and electricity comes out, for as long as you like.",
    links: [
      { when: "1831 · before", who: "Faraday’s kick", what: "A moving magnet makes a current, but only for a moment.", link: ["Back to Faraday’s coil", "#faraday-coil"] },
      { when: "1832 · you are here", who: "Pixii’s crank", what: "The current ran back and forth. Everyone was used to batteries, so they thought that was a fault.", here: true },
      { when: "1833 · next", who: "Faraday weighs charge", what: "Is electricity from a magnet the same stuff as from a battery? He needs a way to measure it.", link: ["Weigh it", "#faraday-weigh"] },
      { when: "Today", who: "The power station", what: "Steam, wind or water turns the magnet. The current still runs back and forth." },
    ],
    sources: [["Pixii’s life and machine", "https://en.wikipedia.org/wiki/Hippolyte_Pixii"], ["alternating current", "https://en.wikipedia.org/wiki/Alternating_current"]],
    note: "The wave is a smooth model. The magnet on screen spins slower than the count, so you can follow it.",
  },
};
