import * as THREE from "three";
import { TOUCHING, restGap, settle, turnFor, twist, type Swing } from "./coulombBalance";
import { ease, type Rig, type Stage } from "./stage";
import { el, readings, setLine as $line, type Beat, type Experiment, type Kit } from "./lesson";

// Inches, y up. The glass case is Coulomb's 12 x 12; the tube above it is drawn 14 tall instead of 24 so it fits the
// screen, and the wire and balls are drawn thicker so you can see them. Angles start at the fixed ball, at the front.
const CASE = 6, LID = 12, TOP = 26, BALLS = 7.2, REACH = 4.6, BALL = 0.27;
const RAD = Math.PI / 180;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, drawing, mesh, rod, ring, glow, table } = stage;
  const { brass, silver, amber, pith, glass, wood } = looks;
  const above = new THREE.PerspectiveCamera(43, 1, 0.5, 60);
  above.position.set(0, 22.5, 0);
  above.up.set(0, 0, -1);
  above.lookAt(0, BALLS, 0);
  above.layers.set(1); // only the balls, the needle and the scale: the brass top would be in the way

  // --- What stays still ------------------------------------------------------
  const balance = new THREE.Group();
  scene.add(balance);
  table(balance, -1.5);
  rod(balance, 7.4, -1.5, -0.5, wood);
  rod(balance, 6.7, -0.5, 0, wood);
  rod(balance, CASE, 0, LID, glass, 0, 0, false, 128);
  rod(balance, CASE + 0.25, LID, LID + 0.3, glass, 0, 0, false, 128);
  ring(balance, CASE, 0.08, 0.11, brass);
  ring(balance, CASE + 0.2, LID + 0.15, 0.1, new THREE.MeshStandardMaterial({ color: "#bcd8ea", roughness: 0.1, transparent: true, opacity: 0.55 }), false);
  rod(balance, 1.35, LID + 0.3, LID + 0.9, brass);
  rod(balance, 0.85, LID + 0.9, TOP, glass, 0, 0, false);
  rod(balance, 1.05, TOP - 0.7, TOP, brass);

  /** Coulomb's paper strip, marked 0 to 360 and stuck round the glass. */
  const strip = drawing(8192, 128, (g) => {
    g.fillStyle = "#e9dcbd";
    g.fillRect(0, 0, 8192, 128);
    g.fillStyle = g.strokeStyle = "#2a2015";
    g.font = "600 52px Georgia,serif";
    g.textAlign = "center";
    for (let d = 0; d < 360; d++) {
      const x = (d / 360) * 8192 + 4;
      g.lineWidth = d % 10 ? 3 : 6;
      g.beginPath();
      g.moveTo(x, 0);
      g.lineTo(x, d % 10 ? (d % 5 ? 22 : 34) : 48);
      g.stroke();
      if (d && d % 10 === 0) g.fillText(String(d), x, 106);
    }
  });
  mesh(balance, new THREE.CylinderGeometry(CASE - 0.04, CASE - 0.04, 1, 160, 1, true), new THREE.MeshStandardMaterial({ map: strip, roughness: 0.9, side: THREE.DoubleSide, transparent: true, opacity: 0.94 }), [0, BALLS - 1.6, 0], false);
  /** The same scale laid flat, seen only by the camera that looks down. */
  const flat = mesh(balance, new THREE.RingGeometry(CASE - 0.95, CASE - 0.1, 160), new THREE.MeshBasicMaterial({ map: drawing(1024, 1024, (g) => {
    g.fillStyle = "#e9dcbd";
    g.fillRect(0, 0, 1024, 1024);
    g.fillStyle = g.strokeStyle = "#2a2015";
    g.font = "600 38px Georgia,serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    for (let d = 0; d < 360; d += 5) {
      const s = Math.sin(d * RAD), c = Math.cos(d * RAD), inner = d % 10 ? 442 : 434;
      g.lineWidth = d % 10 ? 2 : 4;
      g.beginPath();
      g.moveTo(512 + s * 428, 512 + c * 428);
      g.lineTo(512 + s * inner, 512 + c * inner);
      g.stroke();
      if (d % 30 === 0) g.fillText(String(d), 512 + s * 472, 512 + c * 472);
    }
  }) }), [0, BALLS - 0.4, 0], false);
  flat.rotation.x = -Math.PI / 2;
  flat.layers.set(1);

  rod(balance, 0.09, BALLS + BALL * 0.8, LID + 0.8, amber, 0, REACH);
  rod(balance, 0.34, LID + 0.3, LID + 0.55, amber, 0, REACH);
  const fixed = mesh(balance, new THREE.SphereGeometry(BALL, 40, 24), pith, [0, BALLS, REACH]);

  // --- What turns ------------------------------------------------------------
  const needle = new THREE.Group();
  needle.position.y = BALLS;
  balance.add(needle);
  mesh(needle, new THREE.CylinderGeometry(0.06, 0.06, REACH * 1.62, 16).rotateX(Math.PI / 2), amber, [0, 0, REACH * 0.19]);
  const hanging = mesh(needle, new THREE.SphereGeometry(BALL, 40, 24), pith, [0, 0, REACH]);
  mesh(needle, new THREE.CylinderGeometry(0.62, 0.62, 0.03, 40).rotateX(Math.PI / 2), plain("#e9dcbd", 0.9), [0, 0, -REACH * 0.62]);
  rod(needle, 0.12, -0.45, 0.55, brass);
  for (const part of [fixed, needle]) part.traverse((o) => o.layers.enable(1));
  const head = new THREE.Group();
  head.position.y = TOP;
  balance.add(head);
  const marks = drawing(512, 512, (g) => {
    g.fillStyle = "#d9a94f";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#3a2408";
    for (let d = 0; d < 360; d += 5) {
      g.lineWidth = d % 30 ? 3 : 7;
      g.beginPath();
      g.moveTo(256 + Math.sin(d * RAD) * 246, 256 + Math.cos(d * RAD) * 246);
      g.lineTo(256 + Math.sin(d * RAD) * (d % 30 ? 218 : 192), 256 + Math.cos(d * RAD) * (d % 30 ? 218 : 192));
      g.stroke();
    }
  });
  const face = new THREE.MeshStandardMaterial({ map: marks, metalness: 0.7, roughness: 0.35 });
  const plate = mesh(head, new THREE.CylinderGeometry(2.1, 2.1, 0.28, 96), [brass, face, brass], [0, 0.14, 0]);
  const knob = mesh(head, new THREE.CylinderGeometry(0.62, 0.78, 1.1, 24), brass, [0, 0.8, 0]);
  const grip = mesh(head, new THREE.BoxGeometry(0.28, 0.5, 2.5), brass, [0, 1.45, 0]);
  const pointer = mesh(head, new THREE.ConeGeometry(0.2, 0.8, 24).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#49ace9", emissive: "#1c7fc4", emissiveIntensity: 0.9 }), [0, 0.42, 1.75]);

  /** The wire as a flat ribbon, so you can see it wind up. */
  const LINKS = 360, from = BALLS + 0.55, until = TOP + 0.1;
  const ribbon = new THREE.BufferGeometry();
  const points = new Float32Array((LINKS + 1) * 6);
  ribbon.setAttribute("position", new THREE.BufferAttribute(points, 3));
  ribbon.setIndex(Array.from({ length: LINKS }, (_, i) => [i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2]).flat());
  const strand = new THREE.MeshStandardMaterial({ color: "#eef4fa", metalness: 0.85, roughness: 0.3, side: THREE.DoubleSide, emissive: "#49ace9", emissiveIntensity: 0 });
  const wire = mesh(balance, ribbon, strand);
  wire.frustumCulled = false;
  function wind(bottom: number, top: number) {
    for (let i = 0; i <= LINKS; i++) {
      const t = i / LINKS, a = (bottom + (top - bottom) * t) * RAD, x = Math.cos(a) * 0.12, z = -Math.sin(a) * 0.12, y = from + (until - from) * t;
      points.set([x, y, z, -x, y, -z], i * 6);
    }
    ribbon.attributes.position.needsUpdate = true;
    ribbon.computeVertexNormals();
    strand.emissiveIntensity = Math.min(1, Math.abs(bottom - top) / 600) * 0.75;
  }

  // --- Charge ----------------------------------------------------------------
  const glows = [fixed, hanging].map((ball) => {
    const s = glow(ball, 2.3);
    s.layers.enable(1);
    return s;
  });
  const pin = new THREE.Group();
  balance.add(pin);
  mesh(pin, new THREE.SphereGeometry(0.2, 24, 16), silver);
  mesh(pin, new THREE.CylinderGeometry(0.05, 0.05, 1.4, 12).rotateX(Math.PI / 2), silver, [0, 0, 0.8]);
  mesh(pin, new THREE.CylinderGeometry(0.16, 0.16, 4, 20).rotateX(Math.PI / 2), plain("#8d1f16", 0.35), [0, 0, 3.4]);
  pin.visible = false;
  const arcPaint = new THREE.MeshBasicMaterial({ color: "#49ace9" });
  const arc = mesh(balance, new THREE.BufferGeometry(), arcPaint, [0, BALLS, 0], false);
  arc.layers.enable(1);

  // --- Why it is squared: the push spreading over tiles ------------------------
  const spread = new THREE.Group();
  spread.visible = false;
  scene.add(spread);
  const SOURCE = -9, GAP = 6, TILE = 2;
  glow(mesh(spread, new THREE.SphereGeometry(0.5, 40, 24), pith, [SOURCE, 0, 0], false), 5, 1);
  const walls = [1, 2, 3].map((n) => {
    const wall = new THREE.Group(), fill = new THREE.MeshBasicMaterial({ color: "#49ace9", transparent: true, side: THREE.DoubleSide, depthWrite: false });
    wall.position.x = SOURCE + GAP * n;
    for (let i = 0; i < n * n; i++) {
      const tile = mesh(wall, new THREE.PlaneGeometry(TILE * 0.95, TILE * 0.95).rotateY(-Math.PI / 2), fill, [0, ((i % n) - (n - 1) / 2) * TILE, (Math.floor(i / n) - (n - 1) / 2) * TILE], false);
      tile.add(new THREE.LineSegments(new THREE.EdgesGeometry(tile.geometry), new THREE.LineBasicMaterial({ color: "#8dd4ff" })));
    }
    spread.add(wall);
    return { wall, fill };
  });
  const rays = new THREE.LineSegments(new THREE.BufferGeometry(), new THREE.LineBasicMaterial({ color: "#8dd4ff", transparent: true, opacity: 0.6 }));
  spread.add(rays);
  function showWall(n: number) {
    walls.forEach(({ wall, fill }, i) => { wall.visible = i < n; fill.opacity = i === n - 1 ? 0.6 / n + 0.12 : 0.05; });
    const x = SOURCE + GAP * n, half = (TILE * n) / 2;
    rays.geometry.setFromPoints([[half, half], [half, -half], [-half, half], [-half, -half]].flatMap(([y, z]) => [new THREE.Vector3(SOURCE, 0, 0), new THREE.Vector3(x, y, z)]));
  }
  showWall(1);

  // --- State -----------------------------------------------------------------
  let swing: Swing = { gap: TOUCHING, speed: 0 };
  let turn = 0, shownTurn = 0, charge = 0, charged = false, touch = 0, live = false, arcFor = -1;
  let dial: ReturnType<Kit["slider"]> | null = null;
  stage.handle({ parts: [plate, knob, grip, pointer], live: () => live, read: () => turn, move: (v) => dial?.set(Math.round(v)), perPixel: -1.6 });
  const calm = () => Math.abs(swing.speed) < 1.2 && Math.abs(turn - shownTurn) < 0.5;

  function frame(dt: number) {
    if (touch > 0) {
      touch = Math.max(0, touch - dt / 1.5);
      const away = Math.abs(touch - 0.45) / 0.55;
      pin.visible = touch > 0;
      pin.position.set(0.23, BALLS, REACH + 0.42 + away ** 2 * 9);
      if (touch < 0.45) charged = true;
    }
    charge = ease(charge, charged ? 1 : 0, dt, 7, still);
    glows.forEach((g) => (g.material.opacity = charge * 0.8));
    shownTurn = ease(shownTurn, turn, dt, 9, still);
    swing = still ? { gap: charged ? restGap(turn) : TOUCHING, speed: 0 } : settle(swing, shownTurn, charged, dt);
    needle.rotation.y = swing.gap * RAD;
    head.rotation.y = -shownTurn * RAD;
    wind(swing.gap, -shownTurn);
    arc.visible = charged;
    if (charged && Math.abs(swing.gap - arcFor) > 0.05) {
      arcFor = swing.gap;
      arc.geometry.dispose();
      arc.geometry = new THREE.TorusGeometry(REACH, 0.055, 8, 64, swing.gap * RAD).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2);
    }
    balance.visible = stage.shot !== "spread";
    spread.visible = stage.shot === "spread";
  }
  /** Starts a step with the balls charged or not, and the top turned this far. */
  const start = (on: boolean, value: number) => (jump: boolean) => {
    live = false;
    turn = value;
    if (!jump) return;
    charged = on;
    charge = on ? 1 : 0;
    touch = 0;
    pin.visible = false;
    shownTurn = value;
    swing = { gap: on ? restGap(value) : TOUCHING, speed: 0 };
  };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward, label } = kit;
  /** One go on the instrument: turn the top to a gap, then see what it took. */
  const squeeze = (gap: number, ask: string, help: string, result: string, meaning: string, on: string) => () => {
    const top = Math.round(turnFor(gap));
    dial = kit.slider({ label: "Turn the brass top", min: 0, max: 620, value: turn, show: (v) => `${v}°`, input: (v) => (turn = v) });
    live = true;
    tell(ask, para(help),
      kit.reading(() => `${swing.gap.toFixed(1)}°`, () => `gap, with ${Math.round(twist(turn, swing.gap))}° of twist in the wire`),
      kit.aim({ off: () => swing.gap - gap, near: 0.3, calm, high: "Still too far apart. Wind it up more.", low: "Too close now. Turn it back a bit.", done: () => {
        turn = top;
        live = false;
        found(result, sum(`${top} + ${gap} = `, String(top + gap), "The two ends turned opposite ways, so add them: that’s all the twist in the wire"), para(meaning), onward(on));
        label([["wire", `↻ Top: ${top}° this way`], ["hanging", `↺ Ball: ${gap}° the other way`]]);
      } }),
      dial.node);
    dial.input.focus({ preventScroll: true });
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start(false, 0), play: () =>
      tell("Rub two things and they can push each other apart. Closer pushes harder. How much harder?", para("People had guessed. In 1785, Charles-Augustin de Coulomb built this to find out. It’s your turn on it."), onward("Step up to it")) },
    { shot: "case", enter: start(false, 0), labels: [["fixed", "This ball is fixed", "left"], ["hanging", "This one hangs from the wire"]], play: () =>
      tell("One ball can’t move. The other hangs from a fine silver wire, so the tiniest push swings it.", para("As it swings, it twists the wire, and the wire fights back. Twice the twist takes twice the push."),
        row(button("Charge both balls", () => {
          if (still) charged = true; else touch = 1;
          tell("Watch the balls.");
          kit.when(() => charged && calm() && Math.abs(swing.gap - 36) < 0.6, () => {
            found("They pushed apart, and stopped 36° away.", sum("0 + 36 = ", "36", "Turned at the top + swung at the bottom = all the twist in the wire"), para("The brass top grips its end of the wire and hasn’t moved. Only the ball’s end turned. The ball stopped where the wire’s fight matched the push, so the twist tells us the push: 36."), onward("Write it down"));
            stage.look("turn");
            label([["neck", "This end is held still: 0°"], ["hanging", "This end swung 36°"]]);
          });
        }))) },
    { shot: "turn", enter: start(true, 0), book: 1, inset: true, labels: [["top", "Turn this to twist the wire"]], play: squeeze(18,
      "Now squeeze them to half the gap. Turn the top until it reads 18°.", "You’re turning the top the opposite way to the ball, like wringing out a towel. Both turns wind the wire tighter, so they add up.",
      "Half the gap took four times the push.", "You might expect half the gap to take twice the push, which is 72. It took 144.", "Write it down") },
    { shot: "turn", enter: start(true, 126), book: 2, inset: true, play: squeeze(9,
      "Was that a fluke? Halve the gap again, to 9°.", "Keep winding. You’ll need more than one full turn this time.",
      "Four times again. It wasn’t a fluke.", "144 became 576. Twice as close, four times the push, both times. Why four and not two?", "Show me why") },
    { shot: "spread", cut: true, enter: start(true, 567), play: () => {
      const says: [string, string, string][] = [["Picture the push spreading out from the ball, like light from a bulb. Up close, it all lands on one tile.", "1", "1 wide × 1 tall = 1 tile"], ["Twice as far, the patch is twice as wide and twice as tall. Count the tiles: four.", "¼", "2 wide × 2 tall = 4 tiles sharing the same push"], ["Three times as far, it’s three wide and three tall. That’s where 3\u00a0×\u00a03 comes from: nine tiles.", "1⁄9", "3 wide × 3 tall = 9 tiles sharing the same push"]];
      const answer = el("p", { className: "sum" }), on = onward("Now go closer instead");
      on.style.visibility = "hidden";
      const steps = says.map(([text, part, note], i) => {
        const b = el("button", { textContent: `${i + 1}× away` });
        b.onclick = () => {
          showWall(i + 1);
          $line(text);
          answer.replaceChildren("push on each = ", el("em", { textContent: part }), el("small", { textContent: note }));
          steps.forEach((s) => s.setAttribute("aria-pressed", String(s === b)));
          if (i === 2) on.style.visibility = "";
        };
        return b;
      });
      tell("", answer, row(...steps), on);
      steps[0].click();
    } },
    { shot: "turn", enter: start(true, 567), book: 3, inset: true, play: squeeze(12,
      "Now put the rule on trial, at a gap it has never seen: 12°.", "You started at 36°. 36 ÷ 12 = 3, so this is three times closer. Run the tiles backwards: what was spread over 3 × 3 = 9 tiles now lands on one, so the push should be 9 times the first one. That’s 9 × 36 = 324. Turn it back to 12° and see.",
      "324, just as the rule said.", "It gave the right answer before you measured it. That’s what turns three readings into a law.", "See what Coulomb got") },
    { shot: "whole", enter: start(true, 312), book: 4, curve: true, play: () =>
      tell("You just did what he did. These are his real readings.",
        readings(["Gap", "You", "Coulomb"], [["36°", "36", "36° → 36"], ["18°", "144", "18° → 144"], ["9°", "576", "8½° → 575½"]]),
        para("Yours are neater because this one is a model that follows the rule exactly. His charge slowly leaked away, so he had to be quick. He published with just three readings."), onward("So what did it change?")) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, inset: above, spots: { neck: at(0, TOP - 2.6, 0), wire: at(0, 16.5, 0), fixed: at(0, BALLS, REACH), hanging: () => hanging.getWorldPosition(new THREE.Vector3()), top: at(0, TOP + 1, 0) } };
}

export const coulomb: Experiment = {
  title: "Coulomb, 1785",
  about: "Coulomb’s balance in 3D: a small ball hanging from a wire inside a glass case, beside a fixed ball",
  shots: {
    whole: { eye: [20, 24, 58], look: [0, 13, 0] },
    case: { eye: [7, 15, 27], look: [0, 7.4, 0], phone: 1.75 },
    turn: { eye: [13, 28, 48], look: [0, 14.8, 0] },
    spread: { eye: [-18, 12, 27], look: [-1.5, 0, 0], phone: 3.1 },
  },
  book: { x: "Gap", y: "Push", unit: "°", order: -1, rows: [36, 18, 9, 12].map((gap) => [gap, Math.round(twist(turnFor(gap), gap))]), curve: (gap) => twist(turnFor(gap), gap), from: 8.7, to: 40, top: 620 },
  build,
  recap: [
    "You charged both balls. They pushed apart and stopped at 36°, where the twisting wire fought back just as hard. So the push there is 36.",
    "You wound the top to squeeze them to 18°, half the gap. It took 144 of twist, and 144 ÷ 36 = 4. Half the gap, four times the push.",
    "You halved it again to 9°. It took 576, and 576 ÷ 144 = 4. Four times again.",
    "Why four? The push spreads out like light from a bulb. Twice as far away, the patch is twice as wide and twice as tall, so 2 × 2 = 4 tiles share it.",
    "Three times as far away, it’s 3 wide and 3 tall. 3 × 3 = 9 tiles share it, so each gets a ninth.",
    "Going closer runs that backwards. From 36° to 12° is 36 ÷ 12 = 3 times closer, so the push should be 3 × 3 = 9 times bigger.",
    "9 × 36 = 324. You wound it to 12°, and the wire read 324.",
  ],
  chain: {
    line: "A push too small to feel became a number.",
    links: [
      { when: "1767 · before", who: "Priestley guesses", what: "Joseph Priestley suspects the push fades with distance the way gravity does. It’s a good hunch, but he doesn’t measure it.", link: ["Back to Gilbert’s needle", "#gilbert"] },
      { when: "1785 · you are here", who: "Coulomb measures", what: "The twisting wire settles it: half the gap, four times the push. Electricity now has a rule you can calculate with.", here: true },
      { when: "1820 · next", who: "Ørsted joins two worlds", what: "Coulomb’s charge sat still. Twenty years later a battery keeps it moving, and a compass needle notices.", link: ["Go to Ørsted’s needle", "#orsted"] },
      { when: "Today", who: "Your Arduino", what: "Moving charge against that push takes energy. The 5 V on the pin is that energy, for each unit of charge.", link: ["See where volts come from", "#volta"] },
    ],
    sources: [["Coulomb’s own account, translated", "https://skullsinthestars.com/2026/03/19/coulombs-remarkable-experiment-in-electricity-1785/"]],
    note: "The tube is drawn shorter than the real one, and the wire and balls thicker, so you can see them.",
  },
};
