import * as THREE from "three";
import { OHM_READ, REST, ohm } from "./models";
import { ease, type Rig, type Stage, type V } from "./stage";
import { el, readings, type Beat, type Experiment, type Kit } from "./lesson";

const RAD = Math.PI / 180, TOP = 15.5, NEEDLE = 6.3;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, metal, drawing, mesh, rod, ring, box, cord, glow, table, flow, needle } = stage;
  table(scene, 0, 40);
  box(scene, [25, 0.6, 16.4], looks.wood, [0, 0.3, 2.2]);

  // --- A steady push: one end in boiling water, the other in ice --------------------
  const tin = metal("#8f9aa3", 0.35);
  for (const x of [-9.5, 9.5]) { mesh(scene, new THREE.CylinderGeometry(1.9, 1.7, 3.6, 64, 1, true), Object.assign(tin.clone(), { side: THREE.DoubleSide }), [x, 2.4, -2.5]); rod(scene, 1.7, 0.6, 0.75, tin, x, -2.5); }
  const hot = mesh(scene, new THREE.CircleGeometry(1.84, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#c4532a", emissive: "#ff5a1f", emissiveIntensity: 0.5, roughness: 0.15 }), [-9.5, 3.85, -2.5], false);
  mesh(scene, new THREE.CircleGeometry(1.84, 48).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#a9d8ee", roughness: 0.1 }), [9.5, 3.8, -2.5], false);
  const ice = new THREE.MeshPhysicalMaterial({ color: "#dff4ff", roughness: 0.15, transparent: true, opacity: 0.75, clearcoat: 1 });
  [[8.7, -3.1], [10.2, -3.3], [9.3, -1.6], [10.4, -2], [8.6, -2.1]].forEach(([x, z], i) => { const c = mesh(scene, new THREE.BoxGeometry(0.8, 0.7, 0.75), ice, [x, 3.95, z]); c.rotation.set(i, i * 1.3, i * 0.7); });
  const steam = Array.from({ length: 9 }, (_, i) => { const s = glow(scene, 2.2, 0.1, "#ffd9c4"); s.position.set(-9.5, 4, -2.5); s.userData.at = i / 9; return s; });
  const bismuth = metal("#a98f9b", 0.45);
  box(scene, [19.6, 0.55, 0.8], bismuth, [0, 5, -2.5]);
  for (const x of [-9.5, 9.5]) box(scene, [0.6, 2.6, 0.7], bismuth, [x, 3.8, -2.5]);
  for (const x of [-9.5, 9.5]) mesh(scene, new THREE.SphereGeometry(0.42, 24, 16), looks.copper, [x, 5.3, -2.3]);

  // --- The needle, hung over the copper strip on a flat ribbon ---------------------
  const strip: V[] = [[-9.5, 5.3, -2.3], [-8, 5.1, 0], [-5, 5, 1.2], [0, 5, 1.2], [4.5, 4.8, 1.2], [5, 2.2, 4], [3.6, 1.35, 5.6]];
  cord(scene, strip, 0.16, looks.copper, 0.3);
  const home: V[] = [[-3.6, 1.35, 5.6], [-6, 1.2, 6.4], [-11.5, 1, 5], [-11.8, 0.9, -5.2], [0, 0.9, -5.8], [11.8, 0.9, -5.2], [11.6, 4, -3.6], [9.5, 5.3, -2.3]];
  cord(scene, home, 0.16, looks.copper, 0.3);
  const face = new THREE.Group();
  face.position.set(0, 0, 1.2);
  scene.add(face);
  rod(face, 2.9, 4.55, 4.75, looks.wood);
  for (const x of [-2.4, 2.4]) rod(face, 0.2, 0.6, 4.55, looks.brass, x, 0);
  rod(face, 2.7, 5.35, 7.9, looks.glass, 0, 0, false, 96);
  ring(face, 2.7, 5.4, 0.08, looks.brass);
  rod(face, 2.85, 7.9, 8.1, looks.glass, 0, 0, false, 96);
  ring(face, 2.8, 8, 0.08, looks.brass);
  rod(face, 0.7, 8.1, TOP, looks.glass, 0, 0, false);
  rod(face, 0.85, 8.1, 8.5, looks.brass);
  rod(face, 0.85, TOP - 0.5, TOP, looks.brass);
  const hung = new THREE.Group();
  hung.position.y = NEEDLE;
  face.add(hung);
  needle(hung, 4.4, 0.42).rotation.y = Math.PI / 2;
  // The line the needle has to come back to.
  const zero = mesh(face, new THREE.BoxGeometry(5.1, 0.03, 0.09), new THREE.MeshBasicMaterial({ color: "#49ace9" }), [0, 5.75, 0], false);
  const head = new THREE.Group();
  head.position.y = TOP;
  face.add(head);
  const scale = drawing(512, 512, (g) => {
    g.fillStyle = "#d9a94f";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#3a2408";
    for (let d = 0; d < 100; d += 2) {
      const a = (d / 100) * Math.PI * 2, inner = d % 10 ? 220 : 190;
      g.lineWidth = d % 10 ? 3 : 7;
      g.beginPath();
      g.moveTo(256 + Math.sin(a) * 246, 256 + Math.cos(a) * 246);
      g.lineTo(256 + Math.sin(a) * inner, 256 + Math.cos(a) * inner);
      g.stroke();
    }
  });
  const grips = [
    mesh(head, new THREE.CylinderGeometry(1.9, 1.9, 0.28, 96), [looks.brass, new THREE.MeshStandardMaterial({ map: scale, metalness: 0.7, roughness: 0.35 }), looks.brass], [0, 0.14, 0]),
    mesh(head, new THREE.CylinderGeometry(0.55, 0.7, 1, 24), looks.brass, [0, 0.75, 0]),
    mesh(head, new THREE.BoxGeometry(0.26, 0.45, 2.2), looks.brass, [0, 1.35, 0]),
    mesh(head, new THREE.ConeGeometry(0.18, 0.7, 24).rotateX(Math.PI / 2), looks.blue, [0, 0.42, 1.6]),
  ];
  const LINKS = 260, points = new Float32Array((LINKS + 1) * 6), ribbon = new THREE.BufferGeometry();
  ribbon.setAttribute("position", new THREE.BufferAttribute(points, 3));
  ribbon.setIndex(Array.from({ length: LINKS }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
  mesh(face, ribbon, new THREE.MeshStandardMaterial({ color: "#f4cf73", metalness: 0.9, roughness: 0.3, side: THREE.DoubleSide })).frustumCulled = false;
  function wind(bottom: number, top: number) {
    for (let i = 0; i <= LINKS; i++) {
      const t = i / LINKS, a = bottom + (top - bottom) * t, x = Math.cos(a) * 0.16, z = -Math.sin(a) * 0.16, y = NEEDLE + 0.2 + (TOP - NEEDLE) * t;
      points.set([x, y, z, -x, y, -z], i * 6);
    }
    ribbon.attributes.position.needsUpdate = true;
    ribbon.computeVertexNormals();
  }

  // --- The wire being tested, clipped between two cups of mercury -------------------
  for (const x of [-3.6, 3.6]) { rod(scene, 0.75, 0.6, 1.4, looks.wood, x, 5.6); rod(scene, 0.55, 1.38, 1.44, looks.silver, x, 5.6); }
  /** Zigzags on the board. Longer wires get more, and wider, turns. */
  const shape = (inches: number): V[] => {
    const turns = Math.max(1, Math.round(Math.sqrt(inches) * 0.9)), deep = 0.5 + Math.min(inches, 40) * 0.055, out: V[] = [[3.6, 1.4, 5.6], [3.2, 1, 6]];
    for (let i = 0; i <= turns * 2; i++) out.push([3 - (6 * i) / (turns * 2), 0.85, 6.1 + (i % 2 ? deep : 0)]);
    out.push([-3.2, 1, 6], [-3.6, 1.4, 5.6]);
    return out;
  };
  const LENGTHS = [2, 10, 34, 66];
  const wires = LENGTHS.map((n) => {
    const g = new THREE.Group();
    scene.add(g);
    cord(g, shape(n), 0.09, metal("#e6b48f", 0.25), 0.3);
    return { n, g, run: flow(g, [...strip, ...shape(n), ...home], 44, 0.17, 0.3) };
  });

  // Looking down: only the needle and its line, without the brass top in the way.
  const down = new THREE.PerspectiveCamera(36, 1, 0.5, 60);
  down.position.set(0, 15.5, 1.2);
  down.up.set(0, 0, -1);
  down.lookAt(0, NEEDLE, 1.2);
  down.layers.set(1);
  hung.traverse((o) => o.layers.enable(1));
  zero.layers.enable(1);
  const rim = ring(face, 2.62, 5.6, 0.05, looks.brass, false);
  rim.layers.enable(1);

  // --- State -----------------------------------------------------------------
  let inches = 2, on = false, heat = 1, turn = 0, shownTurn = 0, off = 0, speed = 0, live = false;
  let dial: ReturnType<Kit["slider"]> | null = null;
  stage.handle({ parts: grips, live: () => live, read: () => turn, move: (v) => dial?.set(Math.round(v)), perPixel: -1 });
  const reading = () => (on ? ohm(inches, heat) : 0);
  const calm = () => still || (Math.abs(speed) < 4 && Math.abs(turn - shownTurn) < 1);
  let clock = 0;
  function frame(dt: number) {
    clock += dt;
    shownTurn = ease(shownTurn, turn, dt, 9, still);
    // Past a point the needle is lying across the strip and can't be pushed any further.
    const goal = 62 * Math.tanh((reading() - shownTurn) / 62);
    if (still) off = goal; else for (let i = 0; i < 4; i++) { speed += ((goal - off) * 30 - speed * 5) * (dt / 4); off += speed * (dt / 4); }
    hung.rotation.y = off * RAD;
    const top = (-shownTurn / 100) * Math.PI * 2;
    head.rotation.y = top;
    wind(off * RAD, top);
    (zero.material as THREE.MeshBasicMaterial).color.set(Math.abs(off) < 1.5 ? "#6fe0a4" : "#49ace9");
    wires.forEach((w) => { w.g.visible = w.n === inches; if (w.g.visible) w.run(dt, reading() / 4200); });
    (hot.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.1 + heat * 0.6;
    steam.forEach((s) => { const t = (s.userData.at + (still ? 0 : clock * 0.22)) % 1; s.position.set(-9.5 + Math.sin(t * 7 + s.userData.at * 20) * 0.7, 4 + t * 4.5, -2.5); s.material.opacity = Math.sin(t * Math.PI) * 0.16 * heat; });
  }
  const start = (o: { inches: number; on: boolean; turn?: number; heat?: number }) => (jump: boolean) => {
    inches = o.inches; on = o.on; turn = o.turn ?? 0; heat = o.heat ?? 1; live = false;
    if (jump) { shownTurn = turn; off = 62 * Math.tanh((reading() - turn) / 62); speed = 0; }
  };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  /** Turn the top until the needle is back on its line. How far you turned is the reading. */
  const balance = (ask: string, help: string, done: () => void) => {
    dial = kit.slider({ label: "Turn the brass top", min: 0, max: 380, value: turn, input: (v) => (turn = v) });
    live = true;
    const node = [para(help), kit.reading(() => `${Math.abs(Math.round(off))}°`, () => (Math.abs(off) < 1.5 ? "on the line" : "off the line")),
      kit.aim({ off: () => reading() - shownTurn, near: 2.5, calm, high: "The current is winning. Turn the top further.", low: "Too far. Turn it back a bit.", done: () => { turn = Math.round(reading()); live = false; done(); } }), dial.node];
    return { ask, node };
  };
  const go = (b: { ask: string; node: Node[] }) => { tell(b.ask, ...b.node); dial!.input.focus({ preventScroll: true }); };
  /** Two bars: the wire you put in, and the rest of the loop, which never goes away. */
  const bars = (list: number[]) => el("div", { className: "bars" }, ...list.map((n) => {
    const bar = el("div", {}, el("i", { textContent: String(n) }), el("i", { className: "rest", textContent: "?" }), el("span", { textContent: String(Math.round(ohm(n))) }));
    (bar.children[0] as HTMLElement).style.flexBasis = `${(n / (66 + REST)) * 78}%`;
    (bar.children[1] as HTMLElement).style.flexBasis = `${(REST / (66 + REST)) * 78}%`;
    return bar;
  }));
  const quarters = (n: number) => `${Math.floor(n) || (n % 1 ? "" : 0)}${["", "¼", "½", "¾"][(n % 1) * 4]}`;
  /** Length × current for the three readings in the notebook, once this much extra wire is added to each. */
  const products = (extra: number) => readings(["Wire + extra", "Current", "Multiplied"], [2, 10, 34].map((n) => {
    const read = Math.round(ohm(n));
    return [`${n} + ${quarters(extra)} = ${quarters(n + extra)}`, `× ${read}`, `= ${Math.round((n + extra) * read)}`];
  }));
  const beats: Beat[] = [
    { shot: "whole", enter: start({ inches: 2, on: false }), labels: [["hot", "Boiling water"], ["ice", "Crushed ice"]], play: () =>
      tell("Swap a short wire for a long one, and less current gets through. How much less?", para("In 1826 Georg Ohm wanted a rule. Batteries fade as you use them, so he used heat. Join two metals, keep one end boiling and one end icy, and you get a small push that never fades."), onward("See the meter")) },
    { shot: "meter", inset: true, enter: start({ inches: 2, on: false }), labels: [["ribbon", "Coulomb’s twisting wire"], ["needle", "Ørsted’s needle"]], play: () =>
      tell("His meter is two experiments you’ve already done, stuck together.", para("Current in the copper strip pushes the magnetic needle round. The twisting ribbon pulls it back. Clip in a 2 inch wire and let the current flow."), row(button("Clip in the wire", () => {
        on = true;
        const b = balance("The needle is knocked off its line. Turn the top to bring it back.", "How far you have to turn it is how strong the current is.", () =>
          found("327. That’s your first current reading.", para("It means 3 full turns and a bit, counted in hundredths of a turn. Ohm wrote down 326¾."), onward("Write it down")));
        go(b);
      }))) },
    { shot: "meter", inset: true, enter: start({ inches: 10, on: true, turn: 327 }), book: 1, play: () =>
      go(balance("Now a 10 inch wire, five times as long. Turn the top until the needle is back.", "If five times the wire meant a fifth of the current, you’d expect about 65.", () =>
        found("241. That’s nowhere near a fifth.", para("Something else must be holding the current back too. The short wire was never the only thing in its way."), onward("Try a longer one")))) },
    { shot: "meter", inset: true, enter: start({ inches: 34, on: true, turn: 241 }), book: 2, play: () =>
      go(balance("34 inches this time.", "Keep going until the needle is on its line.", () =>
        found("134. Now look at the whole loop, not just your wire.", bars([2, 10, 34]), para("The rest of the loop holds current back as well, just as if it were some extra wire. But how much extra?"), onward("Work it out")))) },
    { shot: "meter", inset: true, enter: start({ inches: 34, on: true, turn: 134 }), book: 3, play: () => {
      let extra = 0, table = products(extra);
      const s = kit.slider({ label: "Extra inches", min: 0, max: 40, step: 0.25, value: extra, show: quarters, input: (v) => { extra = v; const next = products(v); table.replaceWith(next); table = next; } });
      tell("How many inches of wire is the rest of the loop worth?", para("Twice the length should mean half the current. That’s like 2 × 6 and 4 × 3: both make 12. So add extra inches until all three answers nearly match."), table,
        kit.aim({ off: () => extra - REST, near: 0.3, calm: () => true, high: "Now the 2 inch wire’s answer is biggest. Take some off.", low: "The 34 inch wire’s answer is biggest. Add more.", done: () =>
          found("20¼ extra inches, and all three nearly match.", products(REST), para("They’re a few out because we rounded the readings. Ohm used 7285. So total length × current = 7285. Turn that round to get the current: 7285 ÷ total length."), onward("Put that on trial")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "meter", inset: true, enter: start({ inches: 66, on: true, turn: 134 }), book: 3, play: () =>
      go(balance("66 inches, a wire we haven’t tried. The rule says 7285 ÷ 86¼ = 84.", "Turn the top back and see if the rule is right.", () =>
        found("84. The rule knew before the needle did.", sum("66 + 20¼ = 86¼, and 7285 ÷ 86¼ = ", "84", "Everything in the way, added up. Ohm’s own needle said 83¼."), onward("What does 7285 mean?")))) },
    { shot: "whole", enter: start({ inches: 2, on: true, turn: 327 }), book: 4, curve: true, play: () => {
      const s = kit.slider({ label: "How hot, compared with boiling", min: 0, max: 100, value: 100, show: (v) => `${v}%`, input: (v) => { heat = v / 100; turn = Math.round(reading()); } });
      tell("7285 is the push. Let the water cool until the hot end is only half as hot, and watch.", para("The top is turning itself now, to keep the needle on its line."), kit.reading(() => String(Math.round(ohm(inches, heat))), () => "current"),
        kit.aim({ off: () => heat - 0.5, near: 0.02, calm: () => true, high: "Let it cool more.", low: "Too cold. Warm it up a bit.", done: () =>
          found("Half the push, half the current.", sum("current = ", "push ÷ everything in the way", "That’s Ohm’s law. We call the push volts, and what’s in the way ohms."), onward("See Ohm’s own numbers")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "whole", enter: start({ inches: 2, on: true, turn: 327 }), book: 4, curve: true, play: () =>
      tell("These are the readings he took on 8 January 1826.",
        readings(["Wire", "The rule", "Ohm read"], [2, 10, 34, 66, 130].map((n) => [`${n} in`, String(Math.round(ohm(n))), String(OHM_READ[n]).replace(".75", "¾").replace(".5", "½").replace(".25", "¼")])),
        para("One short rule, and it’s never more than a few out. He took eight wires and did the whole run five times."), onward("So what did it change?")) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, inset: down, spots: { hot: at(-9.5, 6.2, -2.5), ice: at(9, 5.6, -2.5), ribbon: at(0.4, 12, 1.2), needle: at(2.6, NEEDLE, 1.2) } };
}

export const ohmsWire: Experiment = {
  title: "Ohm, 1826",
  about: "Ohm’s apparatus in 3D: a bar joining boiling water to ice, a needle hanging on a ribbon, and a test wire",
  shots: {
    whole: { eye: [6, 21, 50], look: [0, 6.6, 0], aside: 0.15, phone: 2.05 },
    meter: { eye: [3, 22, 45], look: [0, 7, 1], aside: 0.15, phone: 2.1 },
  },
  book: { x: "Inches", y: "Current", rows: [2, 10, 34, 66].map((n) => [n, Math.round(ohm(n))]), curve: (n) => ohm(n), from: 0, to: 72, top: 370 },
  build,
  recap: [
    "A 2 inch wire let through a current of 327.",
    "A 10 inch wire is five times as long, but the current only fell to 241, not to a fifth.",
    "That’s because the rest of the loop is in the way too. It counts as another 20¼ inches of wire.",
    "Add it on, and total length × current comes to about 7285 every time. So current = 7285 ÷ the total length.",
    "You tested 66 inches. 66 + 20¼ = 86¼, and 7285 ÷ 86¼ = 84. The needle agreed.",
    "You halved the heat, which halved the push, and the current halved too.",
    "So current = push ÷ everything in the way. Today that’s volts ÷ ohms.",
  ],
  chain: {
    line: "Volts, amps and ohms now fit in one line.",
    links: [
      { when: "1785 and 1820 · before", who: "Two borrowed ideas", what: "Coulomb’s twisting wire and Ørsted’s needle. Put them together and you can measure a current.", link: ["Back to Ørsted", "#orsted"] },
      { when: "1826 · you are here", who: "Ohm finds the rule", what: "Current is the push, divided by everything in its way. It’s the sum you’ll use more than any other.", here: true },
      { when: "1845 · next", who: "Kirchhoff does networks", what: "Ohm handles one loop. Kirchhoff works out what happens when wires split and join.", link: ["What happens at a join", "/electronics/discovery.html#junction"] },
      { when: "Today", who: "Your resistors", what: "Put 5 V across a 1 kΩ resistor, and 5 ÷ 1000 lets 5 thousandths of an amp through. That’s Ohm’s rule, on your breadboard.", link: ["Use it on a real build", "/electronics/bench-builds.html#parking"] },
    ],
    sources: [["his table, translated in a Cambridge thesis", "https://api.repository.cam.ac.uk/server/api/core/bitstreams/ebc5e738-7107-4347-902e-4c97a93ca8fd/content"], ["a rebuild of his apparatus", "https://www.uni-flensburg.de/en/working-group-physics/histolab/thematical-subsections/electricity/apparatus-for-the-determination-of-ohms-first-law-on-electrical-resistances"]],
    note: "The layout is simplified, the wires are drawn shorter than they were, and cooling the water by half is our own test.",
  },
};
