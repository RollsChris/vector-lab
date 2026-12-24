import * as THREE from "three";
import { beatAt, rolled } from "./models";
import type { Rig, Stage } from "./stage";
import { el, readings, tap, type Beat, type Experiment, type Kit } from "./lesson";

const UNIT = 1.45, LONG = 18.4 * UNIT, BEAT = 0.8, BALL = 0.62;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, looks, plain, metal, mesh, rod, box, glow, table, still } = stage;
  table(scene, 0, 46);
  // The board turns about its low end, so tipping it up lifts the far end.
  const board = new THREE.Group();
  board.position.set(LONG / 2, 1.6, 0);
  scene.add(board);
  const along = (units: number) => -LONG + 0.9 + units * UNIT;
  for (const z of [-0.95, 0.95]) box(board, [LONG, 0.8, 1.1], looks.wood, [-LONG / 2, 0, z]);
  box(board, [LONG, 0.35, 1], plain("#8b6a45", 0.35), [-LONG / 2, -0.2, 0]);
  box(board, [0.5, 1.4, 3.1], looks.wood, [-0.25, 0.3, 0]);
  const prop = box(scene, [1.2, 1, 3.4], looks.wood, [0, 0, 0]);
  for (const z of [-1, 1]) rod(scene, 0.35, 0, 1.5, looks.wood, LONG / 2 - 0.6, z);
  const ball = mesh(board, new THREE.SphereGeometry(BALL, 48, 32), metal("#c98a4b", 0.22));
  const strings = Array.from({ length: 4 }, () => {
    const g = new THREE.Group();
    board.add(g);
    const cord = new THREE.MeshStandardMaterial({ color: "#f1e2b8", roughness: 0.6, emissive: "#ffd27a", emissiveIntensity: 0 });
    for (const z of [-1.6, 1.6]) box(g, [0.14, 1.5, 0.14], looks.brass, [0, 0.55, z]);
    mesh(g, new THREE.CylinderGeometry(0.045, 0.045, 3.2, 8).rotateX(Math.PI / 2), cord, [0, 1.25, 0]);
    const bell = mesh(g, new THREE.SphereGeometry(0.24, 20, 14), looks.brass, [0, 1.4, 1.6]);
    return { g, cord, light: glow(bell, 3), at: 0, rung: 9 };
  });
  const dust = Array.from({ length: 5 }, () => mesh(board, new THREE.RingGeometry(BALL * 0.75, BALL * 0.9, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#49ace9", transparent: true, opacity: 0.8 }), [0, 0.45, 0], false));

  // --- State -----------------------------------------------------------------
  let tilt = 7, shownTilt = 7, time = -1, beat = -1, reach = 17, heard: number[] = [], after: (() => void) | null = null, wait = 0;
  /** A steeper board rolls faster: every beat gets shorter, and the pattern stays the same. */
  const quick = () => Math.sqrt(Math.sin((shownTilt * Math.PI) / 180) / Math.sin((7 * Math.PI) / 180));
  const strip = el("div", { className: "strip" });
  function drawStrip() {
    const to = 4.6, x = (t: number) => 8 + (t / to) * 304;
    strip.innerHTML = `<svg viewBox="0 0 320 74" role="img" aria-label="Clicks against an even beat"><text x="8" y="12">clicks</text><text x="8" y="68">even beat</text><path d="M8 38H312" stroke="#35506a"/>${[0, 1, 2, 3, 4].map((t) => `<path d="M${x(t)} 40v14" stroke="#6d8aa3" stroke-width="2"/>`).join("")}${heard.map((t) => `<path d="M${x(t)} 36v-16" stroke="#e0b05c" stroke-width="4" stroke-linecap="round"/>`).join("")}${time >= 0 ? `<circle cx="${x(Math.min(time, to))}" cy="38" r="4" fill="#49ace9"/>` : ""}</svg>`;
  }
  function frame(dt: number) {
    shownTilt += (tilt - shownTilt) * (still ? 1 : 1 - Math.exp(-dt * 5));
    const lean = (shownTilt * Math.PI) / 180;
    board.rotation.z = -lean;
    const high = 1.6 + Math.sin(lean) * (LONG - 1.4) - 0.45;
    prop.scale.y = high;
    prop.position.set(LONG / 2 - Math.cos(lean) * (LONG - 1.4), high / 2, 0);
    if (wait > 0 && (wait -= dt) <= 0) { time = 0; beat = -1; heard = []; }
    if (time >= 0) {
      const before = time;
      time += still ? 9 : (dt / BEAT) * quick();
      if (beat < Math.min(Math.floor(time), 4)) { beat = Math.floor(time); tap(260, 0.08); }
      strings.forEach((s) => {
        const t = beatAt(s.at);
        if (s.g.visible && t > before && t <= time) { s.rung = 0; heard.push(t); tap(1250, 0.22); }
      });
      drawStrip();
      if (rolled(time) >= reach) { time = -1; const f = after; after = null; f?.(); }
    }
    ball.position.set(along(Math.min(rolled(Math.max(time, 0)), 17)), 0.02 + BALL, 0);
    ball.rotation.z = -rolled(Math.max(time, 0)) * UNIT / BALL;
    strings.forEach((s) => { s.rung += dt; const lit = Math.max(0, 1 - s.rung * 2.2); s.cord.emissiveIntensity = lit * 2; s.light.material.opacity = lit; s.g.position.x += (along(s.at) - s.g.position.x) * (still ? 1 : 1 - Math.exp(-dt * 14)); });
  }
  const place = (...at: number[]) => strings.forEach((s, i) => { s.g.visible = i < at.length; if (i < at.length) s.at = at[i]; });
  const marks = (count: number) => dust.forEach((d, i) => { d.visible = i < count; d.position.x = along(rolled(i)); });
  const roll = (done: () => void) => { after = done; time = -1; heard = []; wait = still ? 0.001 : 0.25; drawStrip(); };
  const start = (at: number[], dots: number, slope = 7) => (jump: boolean) => {
    place(...at); marks(dots); tilt = slope; time = -1; wait = 0; after = null; heard = []; reach = 17; drawStrip();
    if (jump) { shownTilt = slope; strings.forEach((s) => (s.g.position.x = along(s.at))); }
  };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  /** Slide one string until its click lands on the beat. The ball rolls each time you let go. */
  const tune = (n: number, from: number, ask: string, result: string, working: string, meaning: string) => () => {
    const goal = n * n, nudge = el("p", { id: "nudge", textContent: "Slide the string, then let go to roll the ball." });
    const s = kit.slider({ label: `Move the ${n === 2 ? "second" : "third"} string`, min: (n - 1) ** 2 + 0.6, max: 16, step: 0.1, value: from, show: (v) => `${v.toFixed(1)} along`, input: (v) => (strings[n - 1].at = v) });
    reach = 16.9;
    s.input.onchange = () => roll(() => {
      const at = strings[n - 1].at;
      if (Math.abs(beatAt(at) - n) > 0.07) { nudge.textContent = at < goal ? "Too soon. It clicked before the beat, so slide it further down." : "Too late. It clicked after the beat, so slide it back up."; return; }
      strings[n - 1].at = goal;
      marks(n + 1);
      found(result, strip, sum(working, String(goal), meaning), onward(n === 2 ? "Now the third beat" : "Is it a rule?"));
    });
    tell(ask, para("The blue marks under the clicks are an even beat, like a drum. Get your click to land on it."), strip, nudge, s.node);
    s.input.focus({ preventScroll: true });
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start([4, 8, 12, 16], 0), play: () =>
      tell("Drop a stone and it’s over before you can measure anything. So how do falling things speed up?", para("Galileo’s trick was to slow falling down. He let a ball roll down a gentle slope instead. No clock could time it, so we’ll use strings that click as it passes."), onward("Let it go")) },
    { shot: "side", enter: start([4, 8, 12, 16], 0), play: () => {
      tell("The strings are the same distance apart. Listen to the clicks.", strip, row(button("Roll the ball", () => {
        tell("Listen.", strip);
        roll(() => found("The clicks bunch up. The ball is getting faster all the way down.", strip, para("Even spaces give uneven clicks. Galileo wanted it the other way round: where do the strings go to make the clicks even?"), onward("Move the strings")));
      })));
    } },
    { shot: "side", enter: start([1, 2.5], 2), play: tune(2, 2.5, "The first string clicks after one beat. Put the second where it clicks after two.", "In two beats it goes four times as far, not twice.", "2 beats: 2 × 2 = ", "times as far as in the first beat") },
    { shot: "side", enter: start([1, 4, 6.5], 3), play: tune(3, 6.5, "Now find the string that clicks after three beats.", "Three beats, nine times as far.", "3 beats: 3 × 3 = ", "times as far as in the first beat") },
    { shot: "side", enter: start([1, 4, 9, 16], 4), play: () =>
      tell("1, 4, 9. Put the rule on trial: four beats should be 4 × 4 = 16.", para("The last string is already at 16. If the rule is right, all four clicks land on the beat."), strip, row(button("Roll the ball", () => {
        tell("Listen for the fourth.", strip);
        roll(() => { marks(5); found("Right on the beat.", strip, sum("distance = ", "beats × beats", "It speeds up by the same amount every beat"), onward("What if it’s steeper?")); });
      }))) },
    { shot: "side", enter: start([1, 4, 9, 16], 5), play: () => {
      const on = onward("See Galileo’s own numbers");
      on.style.visibility = "hidden";
      const s = kit.slider({ label: "Tip the board up", min: 4, max: 24, value: 7, show: (v) => `${v}°`, input: (v) => (tilt = v) });
      s.input.onchange = () => roll(() => { if (tilt >= 14) on.style.visibility = ""; });
      tell("Same strings, steeper board. Do the clicks still come out even?", para("Tip it past 14° and let go. The beat gets quicker, but watch the spacing."), strip, s.node, on);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "side", enter: start([1, 4, 9, 16], 5, 7), play: () =>
      tell("The pattern survives any slope. Straight down is just the steepest slope of all.",
        readings(["Beats", "Galileo wrote", "4 × the one above"], [["2", "130", ""], ["4", "526", "520"], ["8", "2104", "2104"]]),
        para("These are from a page of his notes. Each time the beats double, the distance goes up four times. Nobody is certain how he marked the beats. Clicking strings are one historian’s idea."), onward("So what did it change?")) },
  ];
  drawStrip();
  const low = new THREE.Vector3();
  return { frame, beats, spots: { ball: () => ball.getWorldPosition(low.clone()) } };
}

export const galileo: Experiment = {
  title: "Galileo, early 1600s",
  about: "Galileo’s sloping board in 3D: a bronze ball rolls down a groove past strings that click",
  shots: {
    whole: { eye: [12, 18, 56], look: [0, 2, 0], aside: 0.18, phone: 1.95 },
    side: { eye: [5, 16, 56], look: [0, 2.6, 0], aside: 0.18, phone: 1.95 },
  },
  build,
  recap: [
    "A falling stone is too quick to time, so you slowed the fall down with a slope.",
    "With evenly spaced strings, the clicks bunched up. The ball was getting faster.",
    "You moved the strings until the clicks were even. They ended up at 1, 4 and 9.",
    "Those are 1 × 1, 2 × 2 and 3 × 3: the number of beats, multiplied by itself.",
    "Why multiplied by itself? Take twice as long and you travel for twice the time, at twice the average speed. 2 × 2 = 4 times as far.",
    "You tested four beats. 4 × 4 = 16, and the click landed on the beat.",
    "A steeper slope made it quicker, but the pattern stayed the same.",
  ],
  chain: {
    line: "Speeding up has a pattern, and you can measure it.",
    links: [
      { when: "Ancient Greece · before", who: "Aristotle’s answer", what: "Heavier things fall faster, in step with their weight. It sounds right, and it stood for nearly two thousand years." },
      { when: "Early 1600s · you are here", who: "Galileo measures", what: "He slows the fall down until he can put numbers on it. The speed grows by the same amount every beat.", here: true },
      { when: "1687 · next", who: "Newton explains it", what: "A steady push gives a steady gain in speed. Now you can work backwards: see something speed up, and you know there’s a push.", link: ["Test Newton’s rule", "#newton"] },
      { when: "1785", who: "Coulomb weighs a tiny push", what: "With pushes and distances sorted, someone can finally measure the pull Gilbert felt.", link: ["Run Coulomb’s experiment", "#coulomb"] },
    ],
    sources: [["Galileo’s notes, folio 107v", "https://www.imss.fi.it/ms72/HTML/F107_V/F107_V.HTM"], ["his 1638 description", "https://galileoandeinstein.phys.virginia.edu/lectures/gal_accn96.htm"], ["Drake’s clicking strings", "https://delanceyplace.com/view-archives.php?5214="]],
    note: "In print, Galileo said he timed the ball by weighing water that ran from a tank. The spacing of the strings here is a model.",
  },
};
