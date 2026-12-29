import * as THREE from "three";
import { type Rig, type Stage, type V } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";

const IN = 6, VOLTS = 5, TALL = 1.35, LOW = 0.6;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, cord, table, flow } = stage;
  const join = new THREE.Group(), hill = new THREE.Group();
  scene.add(join, hill);
  table(scene, 0);
  const body = plain("#c9a877", 0.6);

  // --- One wire that splits into two and joins up again ------------------------------------
  const ends: [V[], V[], V[]] = [
    [[-11, LOW, 0], [-8, LOW, 0], [-5, LOW, 0]],
    [[-5, LOW, 0], [-3, LOW, -3.6], [0, LOW, -4], [3, LOW, -3.6], [5, LOW, 0]],
    [[-5, LOW, 0], [-3, LOW, 3.6], [0, LOW, 4], [3, LOW, 3.6], [5, LOW, 0]],
  ];
  const out: V[] = [[5, LOW, 0], [8, LOW, 0], [11, LOW, 0]];
  for (const p of [...ends, out]) cord(join, p, 0.14, looks.copper, 0.3);
  for (const x of [-5, 5]) mesh(join, new THREE.SphereGeometry(0.42, 32, 20), looks.brass, [x, LOW, 0]);
  const boxes = [-4, 4].map((z) => {
    const g = new THREE.Group();
    g.position.set(0, LOW, z);
    join.add(g);
    mesh(g, new THREE.CapsuleGeometry(0.62, 2, 8, 28).rotateZ(Math.PI / 2), body);
    for (const x of [-0.8, -0.2, 0.7]) mesh(g, new THREE.CylinderGeometry(0.65, 0.65, 0.2, 28).rotateZ(Math.PI / 2), plain(["#7a3b1c", "#1c1c1c", "#c8362c"][[-0.8, -0.2, 0.7].indexOf(x)], 0.5), [x, 0, 0]);
    return g;
  });
  boxes.forEach((b) => (b.castShadow = true));
  // The gaps between beads stay the same everywhere, so their speed shows the current.
  const flows = [flow(join, ends[0], 9, 0.2, 0.3), flow(join, ends[1], 18, 0.2, 0.3), flow(join, ends[2], 18, 0.2, 0.3), flow(join, out, 9, 0.2, 0.3)];

  // --- The loop drawn as a hill: height stands for volts ------------------------------------
  const wire = mesh(hill, new THREE.BufferGeometry(), looks.copper);
  const lift = new THREE.Group();
  hill.add(lift);
  mesh(lift, new THREE.CylinderGeometry(0.95, 0.95, VOLTS * TALL - 0.6, 40), plain("#22384a", 0.4), [-8, LOW + (VOLTS * TALL) / 2 - 0.3, -2]);
  mesh(lift, new THREE.CylinderGeometry(0.97, 0.97, 1.2, 40), looks.copper, [-8, LOW + VOLTS * TALL - 0.6, -2]);
  const posts = [-4.4, -0.6, 2.4, 6.2].map((x) => rod(hill, 0.12, 0, 1, looks.wood, x, -2));
  const drops = [0, 1].map(() => mesh(hill, new THREE.CapsuleGeometry(0.55, 1.7, 8, 28).rotateZ(Math.PI / 2), body));
  const beads = Array.from({ length: 34 }, () => mesh(hill, new THREE.SphereGeometry(0.24, 16, 12), looks.blue, [0, 0, 0], false));
  let way: THREE.CatmullRomCurve3 | null = null;
  const route = (first: number): V[] => {
    const top = LOW + VOLTS * TALL, mid = top - first * TALL;
    return [[-8, LOW, -2], [-8, top, -2], [-4.4, top, -2], [-0.6, mid, -2], [2.4, mid, -2], [6.2, LOW, -2], [8, LOW, -2], [8, LOW, 3], [-8, LOW, 3]];
  };

  // --- State -----------------------------------------------------------------
  let first = 3, top = 3, shownDrop = 3, built = -1, at = 0, running = true;
  function frame(dt: number) {
    join.visible = stage.shot === "join";
    hill.visible = !join.visible;
    const rate = still ? 0 : dt;
    flows[0](rate, running ? IN * 0.034 : 0);
    flows[1](rate, running ? top * 0.017 : 0);
    flows[2](rate, running ? (IN - top) * 0.017 : 0);
    flows[3](rate, running ? IN * 0.034 : 0);
    boxes[0].scale.setScalar(1.15 - top * 0.06);
    boxes[1].scale.setScalar(1.15 - (IN - top) * 0.06);
    shownDrop = still ? first : shownDrop + (first - shownDrop) * (1 - Math.exp(-dt * 7));
    if (Math.abs(shownDrop - built) > 0.004) {
      built = shownDrop;
      const p = route(shownDrop).map((q) => new THREE.Vector3(...q));
      way = new THREE.CatmullRomCurve3(p, true, "catmullrom", 0.02);
      wire.geometry.dispose();
      wire.geometry = new THREE.TubeGeometry(way, 300, 0.13, 10, true);
      posts.forEach((post, i) => { const y = p[i + 2].y; post.scale.y = y; post.position.y = y / 2; });
      drops.forEach((d, i) => { const a = p[2 + i * 2], b = p[3 + i * 2]; d.position.copy(a).add(b).multiplyScalar(0.5); d.rotation.z = Math.atan2(b.y - a.y, b.x - a.x); });
    }
    at = (at + rate * 0.055) % 1;
    beads.forEach((b, i) => b.position.copy(way!.getPointAt((at + i / beads.length) % 1)));
  }
  const start = (o: { top?: number; first?: number }) => (jump: boolean) => { top = o.top ?? 3; first = o.first ?? 3; running = true; if (jump) shownDrop = first; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, onward } = kit;
  const split = () => kit.reading(() => `${top} + ${IN - top}`, () => "a second in wire A and wire B");
  const wires = () => kit.label([["a", `Wire A: ${top}`], ["b", `Wire B: ${IN - top}`]]);
  // The slider stops short of 0 and 6: no resistor sends every bit of charge one way.
  const share = (value: number) => kit.slider({ label: "Charge through wire A each second", min: 1, max: IN - 1, value, input: (v) => { top = v; wires(); } });
  const steps = () => kit.reading(() => `${first} + ${VOLTS - first}`, () => "volts used in the first part and the second");
  const beats: Beat[] = [
    { shot: "join", enter: start({ top: 3 }), labels: [["in", "6 a second"], ["a", "Wire A"], ["b", "Wire B"]], play: () =>
      tell("You know the parts. Now join them up. What does charge do when a wire splits?", para("In 1845 Gustav Kirchhoff was still a student. He wrote down two rules that work for any circuit, however tangled."), onward("Try the split")) },
    { shot: "join", enter: start({ top: 3 }), play: () => {
      const s = share(3);
      wires();
      tell("6 lots of charge reach the split every second. Send 2 of them down wire A.", para("The slider changes the resistors. Less resistance, drawn smaller, lets more through. Watch wire B."), split(), kit.aim({ off: () => top - 2, near: 0.1, calm: () => true, high: "Fewer than that.", low: "A bit more.", done: () =>
        found("The other 4 go down wire B.", sum("2 + 4 = ", "6", "wire A + wire B = what reached the split"), para("Charge doesn’t pile up at the join, and it doesn’t leak away. So if 5 went down wire A, how many would go down wire B?"), onward("Check it")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "join", enter: start({ top: 2 }), play: () => {
      const s = share(2);
      wires();
      tell("Now send 5 down wire A. If the rule is right, wire B gets 6 − 5 = 1.", split(), kit.aim({ off: () => top - 5, near: 0.1, calm: () => true, high: "One too many.", low: "More than that.", done: () =>
        found("1 left for wire B, as it should be.", sum("5 + 1 = ", "6", "wire A + wire B = what reached the split"), para("That’s his first rule. Measure any two of the three wires, and you know the last one."), onward("What about volts?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "hill", cut: true, enter: start({ first: 3 }), labels: [["battery", "Battery: up 5 volts"], ["one", "First resistor"], ["two", "Second resistor"]], play: () => {
      const s = kit.slider({ label: "Volts used by the first resistor", min: 1, max: 4, value: 3, input: (v) => (first = v) });
      tell("Now picture volts as height. The battery lifts the charge, and each resistor lets it back down.", para("Set the first one so it uses 2 volts."), steps(), kit.aim({ off: () => first - 2, near: 0.1, calm: () => true, high: "Less than that.", low: "A bit more.", done: () =>
        found("Then the second has to use the other 3.", sum("5 − 2 − 3 = ", "0", "up by 5, then all the way back down"), para("Go right round and you end up where you began, at the same height. You can’t come back higher or lower than you left."), onward("Check that too")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "hill", enter: start({ first: 2 }), play: () => {
      const s = kit.slider({ label: "Volts used by the first resistor", min: 1, max: 4, value: 2, input: (v) => (first = v) });
      tell("If the first one uses 4, there should be 5 − 4 = 1 left for the second.", steps(), kit.aim({ off: () => first - 4, near: 0.1, calm: () => true, high: "", low: "More than that.", done: () =>
        found("One volt left, just as it should be.", sum("5 − 4 − 1 = ", "0", "round any loop, the ups and the downs cancel"), para("That’s his second rule. With these two and Ohm’s law, you can work out any circuit you like."), onward("So what did it change?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
  ];
  const spot = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { in: spot(-11, LOW, 2.2), a: spot(-2.6, LOW, -6.6), b: spot(-2.6, LOW, 7), battery: spot(-7.2, 4, -2), one: () => drops[0].position.clone().add(new THREE.Vector3(0.2, 1.1, 0)), two: () => drops[1].position.clone().add(new THREE.Vector3(0.2, 1.1, 0)) } };
}

export const kirchhoff: Experiment = {
  title: "Kirchhoff, 1845",
  about: "A circuit in 3D: charge splitting between two wires, and then a loop drawn as a hill where height stands for volts",
  shots: {
    join: { eye: [3, 28, 32], look: [0, 0, 0], aside: 0.2, phone: 1.9 },
    hill: { eye: [5, 14, 30], look: [0, 3, 0], aside: 0.2, phone: 2.2 },
  },
  build,
  recap: [
    "6 lots of charge reached the split every second. When 2 went down wire A, 4 went down wire B.",
    "You checked it with 5. That left 6 − 5 = 1 for wire B.",
    "Charge doesn’t pile up or vanish, so what goes in must come out. That’s the first rule.",
    "Then you pictured volts as height. The battery lifts charge up 5.",
    "The first resistor used 2, so the second had to use 3. When the first used 4, only 1 was left.",
    "Go right round a loop and you’re back at the same height. The ups and downs cancel. That’s the second rule.",
  ],
  chain: {
    line: "Two short rules, and they work for every circuit there is.",
    links: [
      { when: "1826 · before", who: "Ohm’s law", what: "It works for one wire at a time, but real circuits split and join.", link: ["Back to Ohm’s wire", "#ohm"] },
      { when: "1845 · you are here", who: "Kirchhoff’s two rules", what: "What goes in comes out, and round a loop it all adds up to nothing. He was 21.", here: true },
      { when: "1841 · next", who: "Poggendorff shares volts", what: "If parts in a row share the volts out, you can choose how much you want.", link: ["Slide along his wire", "#poggendorff"] },
      { when: "Today", who: "Circuit simulators", what: "They write out these same two rules for every join and every loop, then solve them all at once." },
    ],
    sources: [["Kirchhoff’s circuit laws", "https://en.wikipedia.org/wiki/Kirchhoff%27s_circuit_laws"], ["his life", "https://en.wikipedia.org/wiki/Gustav_Kirchhoff"]],
    note: "The beads and the hill are pictures to think with. Real charge crowds the wire far more thickly and drifts far more slowly.",
  },
};
