import * as THREE from "three";
import { FAR, kick } from "./models";
import { ease, type Rig, type Stage, type V } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";

const RAD = Math.PI / 180, Y = 2.6, DISH = 2.3;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, drawing, mesh, rod, ring, box, cord, table, flow, needle } = stage;
  table(scene, 0, 44);
  const coilSet = new THREE.Group(), ringSet = new THREE.Group();
  scene.add(coilSet, ringSet);

  // --- The meter: a needle that shows which way the current goes, and how much --------------
  const meter = new THREE.Group();
  meter.position.set(-1.5, 0, 6.2);
  scene.add(meter);
  rod(meter, DISH + 0.25, 0, 0.8, looks.wood);
  const card = drawing(512, 512, (g) => {
    g.fillStyle = "#e9dcbd";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = g.fillStyle = "#2a2015";
    for (let d = -80; d <= 80; d += 10) {
      const a = d * RAD, inner = d % 40 ? 208 : 186;
      g.lineWidth = d === 0 ? 10 : 5;
      g.beginPath();
      g.moveTo(256 + Math.sin(a) * 236, 256 - Math.cos(a) * 236);
      g.lineTo(256 + Math.sin(a) * inner, 256 - Math.cos(a) * inner);
      g.stroke();
    }
    g.font = "700 46px Georgia,serif";
    g.textAlign = "center";
    g.fillText("0", 256, 118);
  });
  mesh(meter, new THREE.CircleGeometry(DISH, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: card, roughness: 0.9 }), [0, 0.82, 0], false);
  ring(meter, DISH + 0.06, 0.84, 0.1, looks.brass);
  const hand = needle(meter, DISH * 1.75, 0.42);
  hand.position.y = 1.1;

  // --- The coil, on a card tube, and the magnet that slides into it ---------------------------
  const paper = Object.assign(plain("#d8c7a0", 0.95), { side: THREE.DoubleSide });
  mesh(coilSet, new THREE.CylinderGeometry(1, 1, 7, 64, 1, true).rotateZ(Math.PI / 2), paper, [0, Y, 0]);
  for (const x of [-2.6, 2.6]) box(coilSet, [0.7, Y - 0.8, 2.2], looks.wood, [x, (Y - 0.8) / 2, 0]);
  const layers = [1.08, 1.26, 1.44].map((r) => {
    const n = 26, pts = Array.from({ length: n * 14 + 1 }, (_, i) => { const t = i / (n * 14), a = t * n * Math.PI * 2; return new THREE.Vector3(-3 + t * 6, Y + Math.cos(a) * r, Math.sin(a) * r); });
    return mesh(coilSet, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 16, 0.085, 6), looks.copper);
  });
  const lead: V[] = [[-3, Y - 0.4, 1], [-4, 1, 2.4], [-4.2, 0.4, 4.4], [-3.9, 0.5, 6.2]], tail: V[] = [[0.9, 0.5, 6.2], [2.4, 0.4, 5.2], [3.6, 0.8, 2.6], [3, Y - 0.4, 1]];
  cord(coilSet, lead, 0.07, looks.copper);
  cord(coilSet, tail, 0.07, looks.copper);
  const runs = [flow(coilSet, lead, 6, 0.14, 0.5), flow(coilSet, tail, 7, 0.14, 0.5)];
  const magnet = new THREE.Group();
  coilSet.add(magnet);
  const long = 7.4;
  mesh(magnet, new THREE.CylinderGeometry(0.46, 0.46, long / 2, 40).rotateZ(Math.PI / 2), plain("#c8362c", 0.35), [-long / 4, 0, 0]);
  mesh(magnet, new THREE.CylinderGeometry(0.46, 0.46, long / 2, 40).rotateZ(Math.PI / 2), looks.silver, [long / 4, 0, 0]);

  // --- The iron ring with two separate coils ------------------------------------------------
  const hoop = new THREE.Group();
  hoop.position.set(1.5, 3.3, 0);
  ringSet.add(hoop);
  mesh(hoop, new THREE.TorusGeometry(2.5, 0.42, 20, 90), looks.iron);
  const wind = (from: number, to: number, m: THREE.Material) => {
    const n = 13, pts = Array.from({ length: n * 14 + 1 }, (_, i) => { const t = i / (n * 14), a = (from + (to - from) * t) * RAD, b = t * n * Math.PI * 2, r = 2.5 + Math.cos(b) * 0.54; return new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, Math.sin(b) * 0.54); });
    mesh(hoop, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), n * 16, 0.085, 6), m);
  };
  wind(-55, 55, looks.copper);
  wind(125, 235, looks.brass);
  box(ringSet, [1.6, 0.5, 1.6], looks.wood, [1.5, 0.25, 0]);
  const cell = new THREE.Group();
  cell.position.set(8.2, 0, 2.6);
  ringSet.add(cell);
  box(cell, [2, 1.5, 1.4], looks.wood, [0, 0.75, 0]);
  for (const x of [-0.6, 0.6]) rod(cell, 0.16, 1.5, 1.85, x < 0 ? looks.copper : looks.silver, x);
  const feed: V[] = [[7.6, 1.85, 2.6], [6.8, 2.6, 1.8], [5.6, 2, 0.6], [3.6, 1.4, 0.4], [2.95, 1.3, 0]], home: V[] = [[2.95, 5.3, 0], [4.8, 5.8, 0.4], [7.6, 4.4, 1.6], [8.8, 1.85, 2.6]];
  const feedWire = cord(ringSet, feed, 0.07, looks.copper);
  cord(ringSet, home, 0.07, looks.copper);
  const feeds = [flow(ringSet, feed, 7, 0.14, 0.5), flow(ringSet, home, 8, 0.14, 0.5)];
  const outA: V[] = [[0.05, 1.3, 0], [-2.4, 0.8, 1.6], [-4.3, 0.4, 4], [-3.9, 0.5, 6.2]], outB: V[] = [[0.9, 0.5, 6.2], [1.6, 0.4, 4.4], [-1.7, 1.2, 2], [-1.6, 4.6, 0.8], [0.05, 5.3, 0]];
  cord(ringSet, outA, 0.07, looks.brass);
  cord(ringSet, outB, 0.07, looks.brass);
  const outs = [flow(ringSet, outA, 7, 0.14, 0.5), flow(ringSet, outB, 9, 0.14, 0.5)];

  // --- State -----------------------------------------------------------------
  let out = FAR, goal = FAR, coils = 1, push = 0, shown = 0, best = 0, peak = 0, dip = 0, on = false, pulse = 0, after: (() => void) | null = null, wait = 0;
  function frame(dt: number) {
    let made = 0;
    const before = out;
    if (wait > 0 && (wait -= dt) <= 0) push = push || 1;
    if (push && wait <= 0) {
      // A steady push, all the way in over `push` seconds.
      out = still ? 0 : Math.max(0, out - (FAR / push) * dt);
      if (out === 0) { push = 0; goal = 0; }
    } else if (!after) out = ease(out, goal, dt, 9, still);
    const speed = dt > 0 ? (before - out) / dt : 0;
    if (still && before !== out) { made = Math.sign(before - out) * 8; } else made = kick((before + out) / 2, speed, coils);
    pulse *= Math.exp(-dt * 5);
    if (stage.shot === "ring") made = pulse;
    peak = Math.max(peak, made);
    dip = Math.min(dip, made);
    if (after && !push && wait <= 0 && out === 0 && Math.abs(shown) < 1.5) { const f = after; after = null; f(); }
    // The needle swings about 6 degrees for each unit, and can't go past the end of its scale.
    const lean = 82 * Math.tanh((made * 6) / 82);
    shown = still && made ? lean : ease(shown, lean, dt, 26, false);
    if (Math.abs(shown) > Math.abs(best)) best = shown;
    hand.rotation.y = -shown * RAD;
    magnet.position.set(out + 0.2, Y, 0);
    layers.forEach((l, i) => (l.visible = i < coils));
    const ringOn = stage.shot === "ring";
    coilSet.visible = !ringOn;
    ringSet.visible = ringOn;
    const go = Math.abs(shown) > 1 ? shown * 0.012 : 0;
    runs.forEach((f) => f(dt, go));
    outs.forEach((f) => f(dt, go));
    feeds.forEach((f) => f(dt, on ? 0.16 : 0));
    feedWire.visible = on;
  }
  const start = (o: { out?: number; coils?: number }) => (jump: boolean) => {
    goal = o.out ?? FAR; coils = o.coils ?? 1; push = 0; after = null; wait = 0; peak = dip = best = 0; on = false; pulse = 0;
    if (jump) { out = goal; shown = 0; }
  };
  const thrust = (seconds: number, done: () => void) => { out = goal = FAR; peak = dip = best = 0; push = seconds; wait = still ? 0.001 : 0.5; after = done; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward, label } = kit;
  const reading = () => kit.reading(() => `${Math.round(shown) || 0}°`, () => (Math.abs(shown) < 1.5 ? "needle at rest" : "needle swinging"));
  const slide = (value: number) => kit.slider({ label: "Slide the magnet", min: 0, max: 100, value, show: (v) => (v === 0 ? "outside" : v === 100 ? "all the way in" : `${v}% in`), input: (v) => (goal = FAR * (1 - v / 100)) });
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), labels: [["coil", "A coil of wire, joined to the meter"], ["magnet", "A bar magnet"]], play: () =>
      tell("A current can make a magnet. So can a magnet make a current?", para("Ørsted had shown the first half in 1820. For eleven years people looked for the other half, resting magnets beside wires, and saw nothing. Michael Faraday kept trying."), onward("Try it")) },
    { shot: "whole", enter: start({}), play: () => {
      const s = slide(0);
      let rest = 0;
      tell("There’s no battery here, just wire. Push the magnet into the coil.", para("Watch the needle, both while you push and after you stop."), reading(), s.node);
      s.input.focus({ preventScroll: true });
      kit.each((dt) => { rest = out < 1 && peak > 1 && Math.abs(shown) < 1.5 ? rest + dt : 0; });
      kit.when(() => rest > 0.9, () => found("It kicked, then went back to nothing.", para("And the magnet’s still in there. That’s what everyone had missed. A magnet sitting still does nothing, however strong it is. It has to be moving."), onward("Now pull it out")));
    } },
    { shot: "whole", enter: start({ out: 0 }), play: () => {
      const s = slide(100);
      let rest = 0;
      tell("Pull the magnet back out.", para("Look at which way the needle goes this time."), reading(), s.node);
      s.input.focus({ preventScroll: true });
      kit.each((dt) => { rest = out > FAR - 1 && dip < -1 && Math.abs(shown) < 1.5 ? rest + dt : 0; });
      kit.when(() => rest > 0.6, () => found("It kicked the other way.", para("In gives one direction, out gives the other. Faraday’s notebook for 17 October 1831 says just that: the needle moved, “but in the opposite direction”."), onward("Does speed matter?")));
    } },
    { shot: "whole", enter: start({}), play: () =>
      tell("Let’s make it a fair test. The same push, but timed.", para("First, all the way in over two seconds."), row(button("Take two seconds", () => {
        tell("Slowly.");
        thrust(2, () => found("A small kick: 3.", para("We’re counting the biggest push the coil gave. Now the same again, in half the time."), row(button("Take one second", () => {
          tell("Quicker.");
          thrust(1, () => found("Half the time, twice the kick: 6.", para("The magnet went just as far. It only got there sooner."), onward("Is it a rule?")));
        }))));
      }))) },
    { shot: "whole", enter: start({}), book: 2, play: () =>
      tell("Put it on trial. Half the time again should double it again: 2 × 6 = 12.", para("All the way in, in half a second."), row(button("Take half a second", () => {
        tell("Blink and you’ll miss it.");
        thrust(0.5, () => found("12. The faster it changes, the bigger the push.", sum("kick × time = ", "6, every time", "3 × 2, 6 × 1 and 12 × ½"), para("Faraday wrote that quicker movement gave a bigger effect. Franz Neumann turned it into a formula in 1845."), onward("Use more wire")));
      }))) },
    { shot: "whole", enter: start({}), book: 3, curve: true, play: () => {
      const tried = new Set<number>(), say = para("One layer of wire gave 6 for a one second push."), on = onward("What did he do first?");
      on.style.visibility = "hidden";
      const picks = [2, 3].map((n) => button(n === 2 ? "Two layers" : "Three layers", () => {
        coils = n;
        picks.forEach((b) => (b.disabled = true));
        thrust(1, () => {
          tried.add(n);
          say.textContent = `${n} layers: ${n} × 6 = ${n * 6}. Every loop adds its own little push.`;
          picks.forEach((b) => (b.disabled = false));
          if (tried.size === 2) on.style.visibility = "";
        });
      }, false));
      tell("Same magnet, same one second push. Wind on more wire.", say, row(...picks), on);
    } },
    { shot: "ring", cut: true, enter: start({}), labels: [["battery", "A battery"], ["left", "This coil goes to the meter", "left"]], play: () => {
      const switchOn = () => { on = true; pulse = 10; best = 0; label([]); };
      let quiet = 0;
      const hush = (then: () => void) => { quiet = 0; kit.each((dt) => (quiet = Math.abs(shown) < 1.5 ? quiet + dt : 0)); kit.when(() => quiet > (still ? 0.05 : 0.9) && Math.abs(best) > 1, then); };
      tell("Seven weeks earlier, he’d done it with no moving magnet at all.", para("Two separate coils on one iron ring. They don’t touch each other. The right one goes to a battery and the left one goes to the meter."), row(button("Connect the battery", () => {
        switchOn();
        tell("Watch the needle.", reading());
        hush(() => found("One kick, then nothing, though the battery’s still on.", para("A steady current makes a steady magnet, and a steady magnet does nothing."), row(button("Disconnect it", () => {
          on = false; pulse = -10; best = 0;
          tell("Watch again.", reading());
          hush(() => found("A kick the other way.", para("Switching on and off changes the magnetism in the iron, and the change is what counts. Power crossed from one wire to another with nothing joining them."), onward("So what did it change?")));
        }))));
      })));
    } },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { coil: at(-1.5, Y + 1.6, 0), magnet: () => new THREE.Vector3(out + 1, Y + 0.9, 0), battery: at(8.4, 2.2, 2.6), left: at(-1.3, 5, 0) } };
}

export const faradayCoil: Experiment = {
  title: "Faraday, 1831",
  about: "Faraday’s experiment in 3D: a bar magnet slides into a coil of wire joined to a needle meter",
  shots: {
    whole: { eye: [7, 19, 40], look: [4.4, 1.6, 1.6], aside: 0.17, phone: 1.9 },
    ring: { eye: [4, 13, 30], look: [2, 2.2, 2], aside: 0.17, phone: 1.7 },
  },
  book: { x: "Seconds", y: "Kick", rows: [[2, 3], [1, 6], [0.5, 12]], curve: (t) => 6 / t, from: 0.44, to: 2.3, top: 14 },
  build,
  recap: [
    "You pushed the magnet into the coil. The needle kicked, then went back to nothing with the magnet still inside.",
    "So a magnet sitting still does nothing. It has to be moving.",
    "You pulled it out and the needle kicked the other way.",
    "You timed the push. Two seconds gave 3, one second gave 6 and half a second gave 12. Half the time, twice the kick.",
    "You wound on more wire. Every layer added its own 6.",
    "You switched a battery on and off in a separate coil. The needle kicked each time, because the magnetism in the ring changed.",
    "So it’s the change that makes the push, not the magnet itself.",
  ],
  chain: {
    line: "Move a magnet near a wire and you’ve made electricity.",
    links: [
      { when: "1820 · before", who: "Ørsted finds one half", what: "A current turns a compass needle. If electricity makes magnetism, surely it works the other way round too?", link: ["Back to Ørsted’s needle", "#orsted"] },
      { when: "1831 · you are here", who: "Faraday finds the other", what: "It does, but only while something is changing. In America, Joseph Henry was finding much the same thing.", here: true },
      { when: "1832 · next", who: "Pixii keeps it moving", what: "He puts the magnet on a crank and spins it, so the change never stops. The current goes one way, then the other.", link: ["See the wave it makes", "/electronics/discovery.html#wave"] },
      { when: "Today", who: "Your phone charger", what: "Inside is Faraday’s ring: two coils that don’t touch, with the current in one switching thousands of times a second." },
    ],
    sources: [["Faraday’s notebook entries", "https://archive.org/details/lifelettersoffar02joneiala"], ["his published Researches", "https://gutenberg.org/files/14986/14986-h/14986-h.htm"]],
    note: "The kick sizes are a model, in units of our own. Our needle is quicker than his was. The layers test follows Emil Lenz’s later work.",
  },
};
