import * as THREE from "three";
import { type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { steadied } from "./models";

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, box, cord, glow, table } = stage;
  table(scene, 0);
  // --- A radio valve: a hot wire, a grid and a plate, inside glass ------------------------------
  rod(scene, 2.6, 0, 1.4, plain("#20242b", 0.4));
  for (let i = 0; i < 4; i++) rod(scene, 0.14, -0.2, 0.2, looks.brass, Math.cos(i * 1.57 + 0.8) * 1.6, Math.sin(i * 1.57 + 0.8) * 1.6);
  const bulb = new THREE.LatheGeometry([[2.1, 1.4], [2.7, 2.6], [3, 5], [3, 8.4], [2.4, 10.4], [1.2, 11.4], [0, 11.7]].map(([r, y]) => new THREE.Vector2(r, y)), 64);
  mesh(scene, bulb, looks.glass, [0, 0, 0], false);
  const hot = new THREE.MeshStandardMaterial({ color: "#ff8a3c", emissive: "#ff6a1a", emissiveIntensity: 2 });
  rod(scene, 0.09, 1.4, 3, looks.iron, -1.6);
  rod(scene, 0.09, 1.4, 9, looks.iron, 1.7);
  cord(scene, [[-1.6, 3, 0], [-1.6, 6, 0], [-1.6, 8.8, 0]], 0.11, hot);
  glow(scene, 5, 0.75, "#ff9a5a").position.set(-1.6, 5.9, 0);
  const plate = box(scene, [0.14, 6, 3], looks.silver, [1.7, 6, 0]);
  plate.castShadow = false;
  const mesh2 = new THREE.MeshStandardMaterial({ color: "#49ace9", emissive: "#1c7fc4", emissiveIntensity: 0.3 });
  for (let i = 0; i < 9; i++) mesh(scene, new THREE.CylinderGeometry(0.045, 0.045, 2.9, 10).rotateX(Math.PI / 2), mesh2, [-0.5, 3.3 + i * 0.68, 0], false);
  for (const z of [-1.45, 1.45]) rod(scene, 0.06, 1.4, 8.9, mesh2, -0.5, z);
  const COUNT = 90, swarm = Array.from({ length: COUNT }, (_, i) => mesh(scene, new THREE.SphereGeometry(0.1, 10, 8), looks.blue, [0, 3.2 + ((i * 0.618) % 1) * 5.6, (((i * 0.382) % 1) - 0.5) * 2.4], false));
  // --- The wire that brings some of the output back -----------------------------------------
  const loop = cord(scene, [[1.7, 1.2, 1.4], [4.4, 0.5, 3], [2, 0.3, 5], [-3, 0.3, 4.6], [-4.2, 0.6, 2], [-2.2, 1, 0.8]], 0.12, looks.copper);
  const knob = rod(scene, 0.55, 0.1, 0.9, looks.brass, -0.4, 5);

  // --- State -----------------------------------------------------------------
  let grid = 5, strength = 100, back = false, waving = false, clock = 0;
  const gain = () => (back ? steadied(strength * 10) : strength * 10);
  const through = () => (waving ? 5 + Math.sin(clock * 3) * 3 : grid) / 10;
  function frame(dt: number) {
    clock += dt;
    const n = Math.round(COUNT * through() * (0.35 + strength / 154));
    swarm.forEach((s, i) => { s.visible = i < n; s.position.x = -1.5 + ((still ? 0 : clock * 0.9) + i * 0.731) % 1 * 3.1; });
    // Electrons the grid turns back stay near the hot wire.
    for (let i = n; i < COUNT; i++) { swarm[i].visible = true; swarm[i].position.x = -1.5 + (((still ? 0 : clock * 0.5) + i * 0.731) % 1) * 0.75; }
    mesh2.emissiveIntensity = 0.3 + (1 - through()) * 1.6;
    hot.emissiveIntensity = 0.5 + strength / 60;
    loop.visible = knob.visible = back;
  }
  const start = (o: { grid?: number; strength?: number; back?: boolean; waving?: boolean }) => () => { grid = o.grid ?? 5; strength = o.strength ?? 100; back = !!o.back; waving = !!o.waving; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  /** What goes in, and what comes out: bent and shrinking on its own, clean with the feedback on. */
  const waves = () => {
    const bent = (v: number) => (back ? v * (steadied(strength * 10) / 10) : Math.tanh(v * 2.4 + 0.5) * 0.9 * (strength / 100) - 0.15);
    const pure = Array.from({ length: 151 }, (_, i) => Math.sin((i / 150) * Math.PI * 6) * 0.8);
    return [{ color: "#6f8ba0", at: pure.map((v) => v * 0.35) }, { color: "#49ace9", at: pure.map(bent) }];
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start({ grid: 5 }), labels: [["wire", "A hot wire throws off electrons", "left"], ["plate", "This plate collects them"]], play: () =>
      tell("Electrons are light, and easy to push about. Could a tiny signal steer a big crowd of them?", para("This is a radio valve. Lee de Forest had added the blue grid in 1906. It sits in the electrons’ way, but most of them fit through the gaps."), onward("Work the grid")) },
    { shot: "whole", enter: start({ grid: 5 }), labels: [["grid", "The grid"]], play: () => {
      const s = kit.slider({ label: "The grid", min: 0, max: 10, value: 5, show: (v) => (v === 0 ? "shut" : v === 10 ? "wide open" : `${v} out of 10`), input: (v) => (grid = v) });
      let shut = false, open = false;
      tell("Shut the grid, then open it wide.", para("A little minus charge on the grid pushes the electrons back. It’s Du Fay’s rule: same kinds push."), kit.reading(() => `${grid * 10} mA`, () => "reaching the plate"), kit.hint(() => (shut && !open ? "Hardly anything gets through. Now open it wide." : open && !shut ? "They’re pouring through. Now shut it." : "")), s.node);
      s.input.focus({ preventScroll: true });
      kit.each(() => { shut ||= grid === 0; open ||= grid === 10; });
      kit.when(() => shut && open, () => found("Hardly any effort on the grid, and it controls the whole crowd.", para("It’s like a tap. You only turn the handle, and the mains pressure does the work. So a weak signal on the grid comes out as a strong copy at the plate. That’s an amplifier."), onward("So what was the problem?")));
    } },
    { shot: "whole", enter: start({ waving: true }), play: () => {
      const s = kit.slider({ label: "How fresh the valves are", min: 50, max: 100, step: 10, value: 100, show: (v) => `${v}%`, input: (v) => (strength = v) });
      tell("Several valves in a row make a signal 1,000 times bigger. But valves wear out. Let them fade to 50%.", kit.trace(waves, "Grey goes in, blue comes out"), kit.reading(() => `× ${Math.round(gain()).toLocaleString("en-GB")}`, () => "bigger"),
        kit.aim({ off: () => strength - 50, near: 0.1, calm: () => true, high: "Keep going, down to 50%.", low: "", done: () =>
          found("Half as loud, and the shape is bent too.", kit.trace(waves, "Grey goes in, blue comes out"), para("One phone call across America went through a whole string of amplifiers, and each one bent it a bit more. By the end you couldn’t make out the words."), onward("Black’s idea")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", enter: start({ waving: true }), play: () =>
      tell("Harold Black worked it out on a ferry to work in 1927, and scribbled it on his newspaper.", para("Take a tenth of what comes out and subtract it from what goes in. If the output is too big, the input shrinks. If it’s too small, the input grows. It corrects itself."), row(button("Join the wire back round", () => {
        back = true;
        const s = kit.slider({ label: "How fresh the valves are", min: 50, max: 100, step: 10, value: 100, show: (v) => `${v}%`, input: (v) => (strength = v) });
        tell("Now let the valves fade to 50% again.", kit.trace(waves, "Grey goes in, blue comes out"), kit.reading(() => `× ${gain().toFixed(1)}`, () => "bigger"),
          kit.aim({ off: () => strength - 50, near: 0.1, calm: () => true, high: "Down to 50%.", low: "", done: () =>
            found("Half worn out, and you can’t tell.", kit.trace(waves, "Grey goes in, blue comes out"), sum("1,000 ÷ (1 + 100) = 9.9, and 500 ÷ (1 + 50) = ", "9.8", "gain ÷ (1 + a tenth of the gain)"), para("It gives up most of its gain, from 1,000 down to about 10. In return it’s steady, and the shape is clean. You can always add another amplifier."), onward("So what did it change?")) }), s.node);
        s.input.focus({ preventScroll: true });
      }))) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { wire: at(-1.8, 7.6, 0), plate: at(1.9, 8.2, 0), grid: at(-0.4, 9.2, 0) } };
}

export const black: Experiment = {
  title: "Black, 1927",
  about: "A radio valve in 3D: a glowing wire, a grid and a metal plate inside glass, with electrons crossing",
  shots: { whole: { eye: [4, 10, 28], look: [0, 5.6, 0], aside: 0.2, phone: 1.7 } },
  build,
  recap: [
    "A hot wire throws off electrons, and a plate collects them. A grid sits in between.",
    "A little charge on the grid turned the whole crowd on and off. So a small signal can control a big one. That’s an amplifier.",
    "The valves made the signal 1,000 times bigger, but when they were half worn out it fell to 500, and the shape was bent.",
    "Black took a tenth of the output and subtracted it from the input, so the amplifier corrects its own mistakes.",
    "Now fresh valves give 1,000 ÷ (1 + 100) = 9.9, and half-worn ones give 500 ÷ (1 + 50) = 9.8. You can hardly tell.",
    "You give up a lot of gain, and get back something you can rely on.",
  ],
  chain: {
    line: "Listen to your own output, and you can stay true.",
    links: [
      { when: "1909 · before", who: "Millikan’s lumps", what: "A current is a crowd of tiny charges, and you can push them about.", link: ["Back to the oil drop", "#millikan"] },
      { when: "1927 · you are here", who: "Black’s feedback", what: "The patent office took nine years over it. An amplifier that throws gain away sounded mad.", here: true },
      { when: "1947", who: "The transistor", what: "A crystal, like Braun’s, takes over from the hot wire. It’s tiny, it runs cold, and it doesn’t burn out." },
      { when: "Today", who: "Your bench", what: "Transistors, op-amps, the supply that holds 5 volts steady, the servo that finds its angle. They’re all a small signal steering a big one, and most use Black’s loop." },
    ],
    sources: [["Black’s life and the ferry", "https://en.wikipedia.org/wiki/Harold_Stephen_Black"], ["negative-feedback amplifiers", "https://en.wikipedia.org/wiki/Negative-feedback_amplifier"]],
    note: "One valve stands in for several. The currents and the bent shape are a model, but the feedback sum is his.",
  },
};
