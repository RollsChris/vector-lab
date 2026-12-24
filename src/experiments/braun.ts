import * as THREE from "three";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { crystal } from "./models";

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, ring, box, cord, table, flow } = stage;
  table(scene, 0);
  // --- A lump of shiny lead ore in a brass cup, with a fine wire resting on it ---------------------
  box(scene, [9, 0.7, 5], looks.wood, [0, 0.35, 0]);
  rod(scene, 1.7, 0.7, 1.5, looks.brass, 1.4);
  ring(scene, 1.7, 1.5, 0.12, looks.brass).position.x = 1.4;
  const ore = new THREE.MeshStandardMaterial({ color: "#8d97a3", metalness: 0.9, roughness: 0.22, flatShading: true });
  for (const [x, y, z, s, r] of [[1.4, 2, 0, 1.7, 0.3], [0.9, 2.3, 0.5, 1.1, 0.9], [2.1, 2.2, -0.4, 1.2, 0.5], [1.9, 2.1, 0.7, 0.9, 1.2]]) box(scene, [s, s, s], ore, [x, y, z]).rotation.set(r * 0.4, r, r * 0.2);
  rod(scene, 0.25, 0.7, 5.4, looks.brass, -2.6);
  mesh(scene, new THREE.CylinderGeometry(0.16, 0.16, 3.4, 20).rotateZ(Math.PI / 2), looks.brass, [-1.4, 5.1, 0]);
  const curl = Array.from({ length: 60 }, (_, i) => new THREE.Vector3(0.6 + Math.sin(i * 0.52) * 0.26 + i * 0.006, 5 - i * 0.03, Math.cos(i * 0.52) * 0.26));
  mesh(scene, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([...curl, new THREE.Vector3(1.2, 2.88, 0.1)]), 220, 0.045, 8), looks.silver);
  // --- A battery you can turn round, and a meter -----------------------------------------------
  const cell = new THREE.Group();
  cell.position.set(0, 0.95, 6);
  scene.add(cell);
  mesh(cell, new THREE.CylinderGeometry(0.9, 0.9, 4.2, 40).rotateZ(Math.PI / 2), plain("#22384a", 0.4));
  mesh(cell, new THREE.CylinderGeometry(0.92, 0.92, 1, 40).rotateZ(Math.PI / 2), looks.copper, [-1.65, 0, 0]);
  const left: [number, number, number][] = [[-2.3, 0.95, 6], [-5.6, 0.5, 5], [-5.6, 1, 1.6], [-2.6, 1.6, 0.2]], right: [number, number, number][] = [[3.1, 1.2, 0], [5.6, 0.6, 1.4], [6.4, 0.5, 3.4]];
  cord(scene, left, 0.09, looks.copper);
  cord(scene, right, 0.09, looks.copper);
  const back: [number, number, number][] = [[6.4, 0.5, 5.6], [5, 0.5, 6.6], [2.3, 0.95, 6]];
  cord(scene, back, 0.09, looks.copper);
  const runs = [flow(scene, left, 9, 0.17, 0.4), flow(scene, right, 6, 0.17, 0.4), flow(scene, back, 5, 0.17, 0.4)];
  const meter = new THREE.Group();
  meter.position.set(6.4, 0, 4.5);
  scene.add(meter);
  rod(meter, 1.4, 0, 1, looks.brass);
  rod(meter, 1.2, 1, 1.05, looks.paper);
  const hand = stage.needle(meter, 2, 0.3);
  hand.position.y = 1.2;

  // --- State -----------------------------------------------------------------
  let volts = 0, way = 1, joined = false, waves = false, clock = 0, tilt = 0, turn = 0;
  const now = () => (waves ? Math.max(0, Math.sin(clock * 2.4)) * 0.9 : joined ? crystal(way * volts) : 0);
  function frame(dt: number) {
    clock += dt;
    tilt = ease(tilt, Math.min(1.2, now() * 0.42), dt, 9, still);
    hand.rotation.y = -tilt;
    turn = ease(turn, way > 0 ? 0 : Math.PI, dt, 6, still);
    cell.rotation.y = turn;
    const speed = Math.min(0.5, Math.sqrt(now()) * 0.3);
    runs.forEach((r) => r(dt, still ? (speed ? 1e-3 : 0) : speed));
  }
  const start = (o: { volts?: number; joined?: boolean; waves?: boolean }) => () => { volts = o.volts ?? 0.5; joined = !!o.joined; waves = !!o.waves; way = 1; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, row, button, onward } = kit;
  const reading = () => kit.reading(() => `${now().toFixed(1)} mA`, () => `at ${volts.toFixed(2)} volts`);
  const wavy = (cut: boolean) => () => [
    { color: "#6f8ba0", at: Array.from({ length: 151 }, (_, i) => Math.sin(i / 8) * 0.85) },
    ...(cut ? [{ color: "#49ace9", at: Array.from({ length: 151 }, (_, i) => Math.max(0, Math.sin(i / 8)) * 0.85) }] : [])];
  const beats: Beat[] = [
    { shot: "whole", enter: start({ volts: 0.55 }), labels: [["whisker", "A fine wire, just touching"], ["ore", "A lump of lead ore"]], play: () =>
      tell("Every wire so far has followed Ohm: turn the battery round and the current just runs the other way. Does everything do that?", para("In 1874 Ferdinand Braun was 24. He was testing shiny lumps of ore, pressing a thin wire against them, and one of them misbehaved."), onward("Test it")) },
    { shot: "whole", enter: start({ volts: 0.55 }), play: () =>
      tell("Join the battery one way round.", row(button("Connect it", () => {
        joined = true;
        found("It lets current through.", reading(), row(button("Turn the battery round", () => {
          way = -1;
          found("Nothing. It’s a one-way street.", reading(), para("Same crystal, same wire, same battery. Charge can cross the join in one direction, but not the other. No plain piece of wire can do that."), onward("Does it follow Ohm at all?"));
        })));
      }))) },
    { shot: "whole", enter: start({ volts: 0.5, joined: true }), book: 1, play: () => {
      const seen = new Set<number>([50]);
      const s = kit.slider({ label: "Volts", min: 0.5, max: 0.6, step: 0.05, value: 0.5, show: (v) => v.toFixed(2), input: (v) => { volts = v; seen.add(Math.round(v * 100)); } });
      tell("Turn it round again, and raise the volts a tiny bit at a time, up to 0.60.", para("Ohm would say a tiny bit more push gives a tiny bit more current."), reading(), s.node);
      s.input.focus({ preventScroll: true });
      kit.when(() => volts > 0.59, () => found("0.1, then 0.3, then 0.9. Every step triples it.", para("The push only went up by a fifth, but the current went up nine times. So this isn’t a resistance at all, and one number of ohms can’t describe it."), onward("Put it on trial")));
    } },
    { shot: "whole", enter: start({ volts: 0.6, joined: true }), book: 3, curve: true, play: () => {
      const s = kit.slider({ label: "Volts", min: 0.5, max: 0.65, step: 0.05, value: 0.6, show: (v) => v.toFixed(2), input: (v) => (volts = v) });
      tell("If every 0.05 volts triples it, 0.65 should give 3 × 0.9 = 2.7.", reading(), kit.aim({ off: () => volts - 0.65, near: 0.01, calm: () => true, high: "", low: "One more step.", done: () =>
        found("2.7. It isn’t Ohm’s rule, but it is a rule.", para("Hardly anything, hardly anything, then suddenly a lot. That’s why your LED seems to switch on at a certain voltage, and why it needs a resistor to hold the current back."), onward("What’s it good for?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", enter: start({ waves: true }), play: () =>
      tell("Pixii’s machine pushes back and forth. Send that through the crystal.", kit.trace(wavy(false), "Going in: it pushes both ways"), row(button("Send it through", () =>
        found("Only the pushes in one direction get out.", kit.trace(wavy(true), "Grey goes in, blue comes out"), para("Back-and-forth has become one-way. Every phone charger does this. So did the first radios, which used a crystal and a fine wire just like this one."), onward("So what did it change?")))) ) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { whisker: at(0.7, 4.4, 0), ore: at(2.6, 2.4, 0.4) } };
}

export const braun: Experiment = {
  title: "Braun, 1874",
  about: "A lump of lead ore in 3D in a brass cup, with a fine curled wire resting on it, a battery and a meter",
  shots: { whole: { eye: [5, 13, 27], look: [0.4, 1.9, 1.8], aside: 0.2, phone: 1.8 } },
  book: { x: "Volts", y: "Current", rows: [0.5, 0.55, 0.6].map((v) => [v, +crystal(v).toFixed(1)]), curve: (v) => crystal(v), from: 0, to: 0.66, top: 2.8 },
  build,
  recap: [
    "You joined the battery one way round and current went through the crystal.",
    "You turned the battery round and got nothing. It only works one way.",
    "You raised the volts by 0.05 at a time. The current went 0.1, 0.3, 0.9, so every step tripled it.",
    "You tested one more step. 3 × 0.9 = 2.7, and that’s what it gave.",
    "So it doesn’t follow Ohm. There’s hardly any current at first, then a lot all at once.",
    "Back-and-forth current went in, and only one direction came out. That’s how you turn mains into something a battery could give.",
  ],
  chain: {
    line: "A part that only works one way. That’s the first semiconductor.",
    links: [
      { when: "1826 · before", who: "Ohm’s law", what: "Twice the push, twice the current, whichever way round you connect it.", link: ["Back to Ohm’s wire", "#ohm"] },
      { when: "1874 · you are here", who: "Braun’s crystal", what: "Hardly anyone took much notice. Thirty years later it turned up in radios.", here: true },
      { when: "1909 · next", who: "Millikan’s drops", what: "What is it that gets through one way and not the other? He finds the thing itself.", link: ["Catch a drop", "#millikan"] },
      { when: "Today", who: "Every diode and LED", what: "They’re all a join that lets charge across one way. Two joins back to back make a transistor." },
    ],
    sources: [["crystal detectors", "https://en.wikipedia.org/wiki/Crystal_detector"], ["Braun’s life", "https://en.wikipedia.org/wiki/Ferdinand_Braun"]],
    note: "The volts and currents are from a modern diode, because Braun’s crystals were much less tidy. Real diodes do leak a tiny bit backwards.",
  },
};
