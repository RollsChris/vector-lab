import * as THREE from "three";
import { fallen, gain } from "./models";
import type { Rig, Stage } from "./stage";
import { el, readings, tap, type Beat, type Experiment, type Kit } from "./lesson";

const INCH = 0.29, HIGH = 20.6, WHEEL = 22.6, R = 1.7;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, drawing, mesh, rod, ring, box, table } = stage;
  table(scene, 0, 40);
  box(scene, [9, 0.7, 5], looks.wood, [0.6, 0.35, -0.6]);
  box(scene, [1, WHEEL - 0.6, 1], looks.wood, [0, WHEEL / 2, -1.8]);
  box(scene, [3.4, 0.4, 2.6], looks.wood, [0, WHEEL - 2.2, -1.6]);

  // --- The wheel, sitting on two pairs of smaller ones so it hardly rubs ---------------
  const wheel = new THREE.Group();
  wheel.position.set(0, WHEEL, 0);
  scene.add(wheel);
  mesh(wheel, new THREE.TorusGeometry(R, 0.13, 14, 90), looks.brass);
  for (let i = 0; i < 3; i++) { const s = mesh(wheel, new THREE.CylinderGeometry(0.06, 0.06, R * 2, 10), looks.brass); s.rotation.z = (i * Math.PI) / 3; }
  mesh(scene, new THREE.CylinderGeometry(0.09, 0.09, 3.2, 16).rotateX(Math.PI / 2), looks.iron, [0, WHEEL, -0.9]);
  const small = [-0.62, 0.62].map((x) => mesh(scene, new THREE.TorusGeometry(0.68, 0.06, 10, 50), looks.brass, [x, WHEEL - 0.5, -1.5]));

  // --- The scale, in inches, and the ring that lifts the bar off ------------------------
  const marks = drawing(200, 2048, (g) => {
    g.fillStyle = "#e9dcbd";
    g.fillRect(0, 0, 200, 2048);
    g.fillStyle = g.strokeStyle = "#2a2015";
    g.font = "700 46px Georgia,serif";
    g.textBaseline = "middle";
    for (let n = 0; n <= 64; n++) {
      const y = ((n + 1) / 66) * 2048, big = n % 6 === 0;
      g.lineWidth = big ? 6 : 3;
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(big ? 80 : 42, y);
      g.stroke();
      if (big) g.fillText(String(n), 96, y);
    }
  });
  const inch = (n: number) => HIGH - n * INCH;
  mesh(scene, new THREE.BoxGeometry(1.7, 66 * INCH, 0.16), [looks.wood, looks.wood, looks.wood, looks.wood, new THREE.MeshStandardMaterial({ map: marks, roughness: 0.85 }), looks.wood], [R + 2.5, inch(32), -0.3]);
  const catcher = new THREE.Group();
  scene.add(catcher);
  ring(catcher, 0.95, 0, 0.09, looks.brass);
  catcher.children[0].position.x = R;
  box(catcher, [0.9, 0.12, 0.25], looks.brass, [R + 1.35, 0, 0]);

  // --- Two equal boxes on a thread, and the little bar that tips the balance -------------
  const load = (x: number) => {
    const g = new THREE.Group();
    scene.add(g);
    rod(g, 0.62, -1, 0, looks.brass, x);
    const extra = rod(g, 0.62, -2.05, -1.05, looks.brass, x);
    const thread = mesh(g, new THREE.CylinderGeometry(0.03, 0.03, 1, 8), looks.silver, [x, 0, 0], false);
    return { g, extra, thread };
  };
  const right = load(R), left = load(-R);
  const bars = [0.1, 0.26].map((y) => { const b = box(scene, [2.5, 0.12, 0.34], looks.blue, [R, 0, 0]); b.userData.up = y; return b; });
  const trail = Array.from({ length: 9 }, () => box(scene, [0.6, 0.07, 0.24], looks.blue, [R + 1.35, 0, 0.1]));

  // --- State -----------------------------------------------------------------
  let time = -1, shown = 0, pull = 0, weight = 1, held = 0, nudge = 0, until = 0, beat = 0, seen: number[] = [], after: (() => void) | null = null, wait = 0;
  const each = () => gain(pull, weight);
  const where = (t: number) => Math.min(fallen(t, held, each(), nudge), 63);
  function frame(dt: number) {
    if (wait > 0 && (wait -= dt) <= 0) { time = 0; beat = 0; seen = [0]; tap(420, 0.12); }
    if (time >= 0) {
      time = still ? until : Math.min(time + dt, until);
      while (beat < Math.floor(time + 1e-6)) { beat++; seen.push(where(beat)); tap(beat === held && pull ? 1250 : 420, 0.14); }
      shown = where(time);
      if (time >= until) { time = -1; const f = after; after = null; f?.(); }
    }
    const offAt = pull ? fallen(held, held, each()) : 0, gone = pull > 0 && shown >= offAt - 1e-6 && shown > 0;
    right.g.position.y = inch(shown);
    left.g.position.y = inch(60 - shown);
    for (const l of [right, left]) {
      const top = WHEEL - l.g.position.y;
      l.thread.scale.y = top;
      l.thread.position.y = top / 2;
      l.extra.visible = weight === 2;
    }
    wheel.rotation.z = (-shown * INCH) / R;
    small.forEach((s) => (s.rotation.z = (shown * INCH) / 6));
    catcher.visible = pull > 0;
    catcher.position.y = inch(offAt) + 0.02;
    bars.forEach((b, i) => { b.visible = i < pull; b.position.y = (gone ? inch(offAt) : inch(shown)) + b.userData.up; });
    trail.forEach((m, i) => { m.visible = i < seen.length; if (m.visible) m.position.y = inch(seen[i]); });
  }
  const start = (o: { pull?: number; weight?: number; held?: number }) => () => {
    pull = o.pull ?? 0; weight = o.weight ?? 1; held = o.held ?? 0; nudge = 0; time = -1; wait = 0; shown = 0; seen = []; after = null;
  };
  const run = (seconds: number, done: () => void) => { shown = 0; seen = []; until = seconds; after = done; wait = still ? 0.001 : 0.6; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const drop = (secs: number, ask: string, help: string, result: string, note: string, on: string) => () =>
    tell(ask, para(help), row(button("Let it go", () => {
      tell("Watch the ring lift the bar off.");
      run(secs + 2, () => found(result, sum(`speed after ${secs} second${secs > 1 ? "s" : ""} = `, `${6 * secs} inches a second`, `The blue marks show where it was each second. Once the bar’s gone, they’re ${6 * secs} inches apart.`), para(note), onward(on)));
    })));
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), play: () =>
      tell("Newton said a steady push makes a thing gain the same speed every second. How could you check that?", para("Falling things are too quick to time. In 1784 George Atwood showed a way round it: two equal weights on one thread, so each holds the other up."), onward("See it balance")) },
    { shot: "whole", enter: start({}), play: () =>
      tell("The two sides are equal, so nothing wins and nothing moves. Give one a nudge.", para("After the nudge, nothing is pushing it. Each blue mark is one second."), row(button("Nudge it", () => {
        tell("It’s on its own now.");
        nudge = 6;
        run(6, () => found("It just keeps going, at the same speed.", para("The marks are evenly spaced. With no push and hardly any rub, it doesn’t slow down. That’s Newton’s first law, and it’s why the wheel sits on smaller wheels."), onward("Now push it")));
      }))) },
    { shot: "whole", enter: start({ pull: 1, held: 1 }), play: drop(1, "Lay a little bar on one side. That’s the push.", "It’s only a quarter of an ounce, on 16 ounces of moving parts, so everything happens slowly. After one second, the ring lifts it off.", "One second of push, 6 inches a second of speed.", "The bar is off, so the speed stays put and you can measure it.", "Push for longer") },
    { shot: "whole", enter: start({ pull: 1, held: 2 }), book: 1, play: drop(2, "Same bar, but let it push for two seconds.", "We’ve moved the ring down to catch it later.", "Two seconds, 12 inches a second.", "The second second added 6 more, just like the first.", "Put that on trial") },
    { shot: "whole", enter: start({ pull: 1, held: 3 }), book: 2, play: drop(3, "If Newton’s right, three seconds should give 3 × 6 = 18.", "Every second of the same push should add the same 6.", "18. Newton’s rule holds.", "It gains 6 every second for as long as the push lasts.", "What sets the 6?") },
    { shot: "whole", enter: start({ pull: 1, held: 1 }), book: 3, curve: true, play: () => {
      const tried = new Map<string, number>([["The bar on its own", 6]]), table = el("div");
      const show = () => table.replaceChildren(readings(["One second of", "Speed"], [...tried].map(([k, v]) => [k, `${v} in/s`])));
      const picks: [string, number, number][] = [["Double the push", 2, 1], ["Double the weight", 1, 2]];
      const buttons = picks.map(([name, p, w]) => button(name, () => {
        pull = p; weight = w; held = 1;
        buttons.forEach((b) => (b.disabled = true));
        run(3, () => {
          tried.set(name, gain(p, w));
          show();
          buttons.forEach((b) => (b.disabled = false));
          if (tried.size === 3) found("Twice the push, twice the gain. Twice the weight, half the gain.", table, para("So the gain is the push, shared out over everything it has to move."), onward("Try both at once"));
        });
      }, false));
      show();
      tell("Change the push, then the weight. What happens to the 6?", para("Two bars push twice as hard. An extra box on each side makes twice as much to move."), row(...buttons), table);
    } },
    { shot: "whole", enter: start({ pull: 2, weight: 2, held: 1 }), play: () =>
      tell("Double both. Twice the push, shared over twice the weight, should land back on 6.", row(button("Let it go", () => {
        tell("Watch the marks.");
        run(3, () => found("6 again. That’s the whole rule.", sum("push = ", "weight × speed gained each second", "Newton’s second law. In a book you’ll see it as F = ma."), onward("See Atwood’s numbers")));
      }))) },
    { shot: "whole", enter: start({ pull: 1, held: 3 }), book: 3, curve: true, play: () =>
      tell("These are the figures in Atwood’s book of 1784.",
        readings(["Seconds", "Fallen", "Speed"], [["1", "3 in", "6 in/s"], ["2", "12 in", "12 in/s"], ["3", "27 in", "18 in/s"]]),
        para("He picked the weights so the answers came out as round numbers, then used the machine to show them. So they’re what the rule predicts, not a list of raw readings. And 3, 12, 27 is Galileo’s 1, 4, 9 again, times three."), onward("So what did it change?")) },
  ];
  return { frame, beats, spots: { wheel: () => new THREE.Vector3(0, WHEEL, 0) } };
}

export const newton: Experiment = {
  title: "Newton’s rule, 1687",
  about: "Atwood’s machine in 3D: two equal weights on a thread over a light wheel, beside a scale in inches",
  shots: { whole: { eye: [10, 15, 54], look: [1, 12, 0], aside: 0.14, phone: 1.55 } },
  book: { x: "Seconds", y: "Speed", rows: [1, 2, 3].map((n) => [n, n * gain(1, 1)]), curve: (n) => n * gain(1, 1), from: 0, to: 3.6, top: 22 },
  build,
  recap: [
    "Two equal weights held each other up, so nothing won and nothing moved.",
    "You nudged one and it kept going at the same speed. It doesn’t need a push to keep moving.",
    "You added a small push for one second. It gained 6 inches a second.",
    "Two seconds gave 12 and three gave 18. Every second of push adds another 6.",
    "Twice the push gave twice the gain. Twice the weight gave half the gain.",
    "So the push is shared out over everything it has to move. Double both and you’re back at 6.",
  ],
  chain: {
    line: "If something speeds up, there’s a push. Now you can work out how big.",
    links: [
      { when: "Early 1600s · before", who: "Galileo finds the pattern", what: "Falling things gain speed evenly. He doesn’t say what’s doing it.", link: ["Back to Galileo’s slope", "#galileo"] },
      { when: "1687 · you are here", who: "Newton says why", what: "A push changes speed, and weight shares it out. Nearly a century later, Atwood builds a machine where you can watch it happen.", here: true },
      { when: "1733 · next", who: "Du Fay sorts the sparks", what: "Rubbed glass and amber push and pull with nothing touching. But why do they sometimes push and sometimes pull?", link: ["Run Du Fay’s experiment", "#dufay"] },
      { when: "Today", who: "Your phone", what: "It knows which way up it is from a tiny weight on a tiny spring. That’s Hooke and Newton on one chip.", link: ["Back to Hooke’s spring", "#hooke"] },
    ],
    sources: [["Atwood’s 1784 book", "https://archive.org/details/b28764821"], ["Newton’s laws, in English", "https://en.wikisource.org/wiki/The_Mathematical_Principles_of_Natural_Philosophy_(1846)/Axioms,_or_Laws_of_Motion"]],
    note: "The doubling test is ours, on a model with no rub at all. Atwood’s rubbed a little.",
  },
};
