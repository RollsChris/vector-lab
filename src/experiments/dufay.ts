import * as THREE from "three";
import { WEIGHT, leafPush } from "./models";
import { ease, type Rig, type Stage } from "./stage";
import { el, type Beat, type Experiment, type Kit } from "./lesson";

const TOUCH = 0.85;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, metal, mesh, glow, table, cord, box } = stage;
  const bench = new THREE.Group(), pair = new THREE.Group();
  scene.add(bench, pair);
  table(bench, 0, 40);

  // --- The glass tube, held from behind so its near end is what the leaf sees ----------
  const tube = new THREE.Group();
  bench.add(tube);
  const glassy = new THREE.MeshPhysicalMaterial({ color: "#bfe6ee", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.5 });
  mesh(tube, new THREE.CapsuleGeometry(0.42, 11, 12, 40).rotateX(Math.PI / 2), glassy, [0, 0, -4.8]);
  const tubeGlow = glow(tube, 4);

  // --- The gold leaf --------------------------------------------------------------------
  const flat = new THREE.PlaneGeometry(1.05, 0.85, 8, 7), p = flat.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, 0.12 * Math.sin(p.getX(i) * 7) * Math.cos(p.getY(i) * 6 + 1));
  flat.computeVertexNormals();
  const leaf = mesh(bench, flat, Object.assign(metal("#ffcf4d", 0.25), { side: THREE.DoubleSide, emissive: new THREE.Color("#7a5200"), emissiveIntensity: 0.5 }));
  const leafGlow = glow(leaf, 2);

  // --- Other things to rub, on a handle from the left --------------------------------------
  const THINGS: { name: string; kind: 1 | -1; skin: THREE.Material }[] = [
    { name: "Copal", kind: -1, skin: new THREE.MeshPhysicalMaterial({ color: "#e0a63a", roughness: 0.15, clearcoat: 1, emissive: "#5a3300", emissiveIntensity: 0.35 }) },
    { name: "Rock crystal", kind: 1, skin: new THREE.MeshPhysicalMaterial({ color: "#eaf6ff", roughness: 0.03, clearcoat: 1, transparent: true, opacity: 0.6 }) },
    { name: "Amber", kind: -1, skin: new THREE.MeshPhysicalMaterial({ color: "#d98218", roughness: 0.12, clearcoat: 1, emissive: "#7a3300", emissiveIntensity: 0.35 }) },
    { name: "Wool", kind: 1, skin: plain("#d9d2c4", 1) },
    { name: "Sealing wax", kind: -1, skin: plain("#9c1d18", 0.35) },
    { name: "Silk", kind: -1, skin: plain("#8a5fc0", 0.3) },
  ];
  const lump = new THREE.Group();
  bench.add(lump);
  const body = mesh(lump, new THREE.SphereGeometry(0.72, 40, 28).scale(1, 0.85, 0.9), THINGS[0].skin);
  mesh(lump, new THREE.CylinderGeometry(0.1, 0.1, 7, 14).rotateZ(Math.PI / 2), looks.wood, [-4.1, 0, 0]);
  const lumpGlow = glow(lump, 3.6);

  // --- Two hanging balls, each with a kind of charge you can flip --------------------------
  pair.visible = false;
  box(pair, [9, 0.35, 0.5], looks.wood, [0, 9.4, 0]);
  const red = plain("#ff7b6b", 0.4), blue = new THREE.MeshStandardMaterial({ color: "#49ace9", emissive: "#1c7fc4", emissiveIntensity: 0.6 });
  const balls = [-1, 1].map((side) => {
    const g = new THREE.Group();
    g.position.set(side * 1.7, 9.2, 0);
    pair.add(g);
    cord(g, [[0, 0, 0], [0, -6.2, 0]], 0.025, looks.silver);
    const ball = mesh(g, new THREE.SphereGeometry(0.85, 40, 28), red, [0, -7, 0]);
    const across = box(ball, [0.75, 0.16, 0.1], looks.paper, [0, 0, 0.84]), up = box(ball, [0.16, 0.75, 0.1], looks.paper, [0, 0, 0.84]);
    across.castShadow = up.castShadow = false;
    return { g, ball, up, side, kind: 1, lean: 0 };
  });

  // --- State -----------------------------------------------------------------
  let tubeY = 4, shownY = 4, charged = false, kind = 0, x = 0, y = 12, vx = 0, vy = 0, free = false, stuck: "tube" | "lump" | null = null;
  let which = 0, out = 9, shownOut = 9, lumpOn = false, lumpHere = false, clock = 0, lumpAt = 7.2;
  function step(dt: number) {
    if (!free) return;
    if (stuck === "lump") { x = -shownOut + TOUCH; y = lump.position.y; return; }
    const things: [number, number, number, "tube" | "lump"][] = [[0, shownY, charged ? 1 : 0, "tube"], [-shownOut, lump.position.y, lumpOn ? THINGS[which].kind : 0, "lump"]];
    let ax = -x * 0.35, ay = -WEIGHT;
    for (const [tx, ty, charge, name] of things) {
      const dx = x - tx, dy = y - ty, r = Math.hypot(dx, dy) || 0.01, f = leafPush(kind, charge, r) * (name === "lump" && charge * kind < 0 ? 2.2 : 1);
      ax += (f * dx) / r;
      ay += (f * dy) / r;
      if (r < TOUCH && charge) {
        if (!kind) { kind = charge; vx = (dx / r) * 2; vy = 6; } else if (kind !== charge && name === "lump") { stuck = "lump"; vx = vy = 0; return; }
      }
    }
    const air = Math.exp(-dt * 3.2);
    vx = (vx + ax * dt) * air;
    vy = (vy + ay * dt) * air;
    x += vx * dt;
    // A fast lift must carry the leaf up, not jump past it and push it down to the table.
    y = Math.max(0.3, y + vy * dt, charged && kind > 0 ? shownY + TOUCH : 0);
  }
  function frame(dt: number) {
    clock += dt;
    shownY = ease(shownY, tubeY, dt, 5, still);
    shownOut = ease(shownOut, out, dt, 5, still);
    lump.position.set(-shownOut, lumpAt, 0);
    lump.visible = lumpHere;
    if (still) for (let i = 0; i < 900; i++) step(0.01); else for (let i = 0; i < 6; i++) step(dt / 6);
    tube.position.y = shownY;
    leaf.visible = free;
    leaf.position.set(x, y + (still || stuck ? 0 : Math.sin(clock * 2.1) * 0.06), stuck ? 0.5 : 0);
    leaf.rotation.set(0.5 + Math.sin(clock * 1.3) * (still ? 0 : 0.25), Math.sin(clock * 0.9) * (still ? 0 : 0.6), Math.sin(clock * 1.7) * (still ? 0 : 0.2));
    tubeGlow.material.opacity = ease(tubeGlow.material.opacity, charged ? 0.6 : 0, dt, 5, still);
    leafGlow.material.opacity = ease(leafGlow.material.opacity, kind ? 0.45 : 0, dt, 8, still);
    lumpGlow.material.opacity = ease(lumpGlow.material.opacity, lumpOn ? 0.5 : 0, dt, 5, still);
    bench.visible = stage.shot !== "pair";
    pair.visible = !bench.visible;
    const same = balls[0].kind === balls[1].kind;
    for (const b of balls) {
      b.lean = ease(b.lean, same ? 0.34 : -0.12, dt, 3, still);
      b.g.rotation.z = b.lean * b.side;
      b.up.visible = b.kind > 0;
      b.ball.material = b.kind > 0 ? red : blue;
    }
  }
  /** The leaf already floating above the rubbed tube. */
  const floating = () => { charged = true; free = true; kind = 1; stuck = null; x = 0; y = tubeY + 3.2; vx = vy = 0; };
  const start = (o: { floating: boolean; lump?: boolean }) => (jump: boolean) => {
    lumpHere = !!o.lump;
    tubeY = 4; out = 9; lumpOn = false; which = 0; body.material = THINGS[0].skin;
    if (o.floating) { if (jump || !free || stuck) floating(); } else { charged = false; free = false; kind = 0; stuck = null; }
    if (jump) { shownY = tubeY; shownOut = out; }
  };
  const slow = () => still || Math.hypot(vx, vy) < 0.35;

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, row, button, onward } = kit;
  const beats: Beat[] = [
    { shot: "whole", enter: start({ floating: false }), labels: [["tube", "A glass tube"]], play: () =>
      tell("Rubbed things pull on everything. That’s all anyone was sure of. Then a scrap of gold ran away.", para("In 1733 Charles du Fay was rubbing a glass tube and dropping gold leaf onto it. The leaf is so thin that it floats like a feather."), onward("Try it")) },
    { shot: "whole", enter: start({ floating: false }), play: () =>
      tell("Rub the tube, then let a leaf fall onto it.", row(button("Rub it and drop the leaf", () => {
        charged = true; free = true; kind = 0; stuck = null; x = 0.35; y = 10.5; vx = vy = 0;
        tell("Watch what it does when it touches.");
        let t = 0;
        kit.each((dt) => { if (kind) t += dt; });
        kit.when(() => kind === 1 && (still || t > 1.2) && slow(), () => found("It was pulled in, it touched, and it shot away.", para("Now it hangs in the air above the tube. When it touched, it picked up some of whatever the glass has. From then on, the glass pushes it off."), onward("Chase it")));
      }))) },
    { shot: "whole", enter: start({ floating: true }), play: () => {
      let moved = 0, last = 4;
      const s = kit.slider({ label: "Lift the tube", min: 2, max: 8, step: 0.1, value: 4, show: (v) => `${Math.round((v - 2) * 10)} cm`, input: (v) => { moved += Math.abs(v - last); last = tubeY = v; } });
      tell("Try to catch it. Lift the tube up to the leaf.", para("It wants to fall. See if you can get the tube to touch it again."), s.node);
      s.input.focus({ preventScroll: true });
      kit.when(() => moved > 1.5 && slow() && Math.abs(shownY - tubeY) < 0.1, () => found("You can’t. It always keeps its distance.", para("The leaf rides on the push. Du Fay could walk it round the room like that, never touching it."), onward("Try something else on it")));
    } },
    { shot: "whole", enter: start({ floating: true, lump: true }), labels: [["lump", "Copal, a hard tree resin"]], play: () => {
      const s = kit.slider({ label: "Bring the copal closer", min: 0, max: 100, value: 0, show: (v) => `${v}%`, input: (v) => { lumpOn = true; out = 9 - v * 0.075; } });
      tell("Du Fay rubbed a lump of copal and brought that to the floating leaf.", para("He was sure what would happen. The leaf runs from a rubbed thing, so it should run from this one too."), s.node);
      s.input.focus({ preventScroll: true });
      kit.when(() => stuck === "lump", () => found("It leapt straight onto it, and stayed there.", para("He wrote that this “disconcerted me prodigiously”. The leaf runs from rubbed glass, but it can’t get enough of rubbed resin. So they can’t be the same thing."), onward("Sort the others")));
    } },
    { shot: "whole", enter: start({ floating: true, lump: true }), play: () => {
      const away = el("p"), pulled = el("p"), tried = new Set<number>(), done = onward("So what are the two kinds?");
      done.style.visibility = "hidden";
      const list = () => {
        const names = (k: number) => [...tried].filter((i) => THINGS[i].kind === k).map((i) => THINGS[i].name.toLowerCase()).join(", ");
        away.replaceChildren(el("b", { textContent: "Pushes it, like glass: " }), names(1) || "none yet");
        pulled.replaceChildren(el("b", { textContent: "Pulls it, like copal: " }), names(-1) || "none yet");
      };
      const picks = THINGS.slice(1).map((t, i) => {
        const b = el("button", { textContent: t.name });
        b.onclick = () => {
          which = i + 1; body.material = t.skin; lumpOn = true; shownOut = 9; out = 2.6;
          floating();
          picks.forEach((q) => q.setAttribute("aria-pressed", String(q === b)));
          kit.clear();
          let wait = 0;
          kit.each((dt) => (wait += dt));
          kit.when(() => stuck === "lump" || (t.kind === 1 && (still || wait > 1.6)), () => {
            tried.add(which);
            list();
            if (tried.size >= 4) done.style.visibility = "";
          });
        };
        return b;
      });
      list();
      tell("Rub other things and hold them near the leaf. Which side is each one on?", row(...picks), away, pulled, done);
    } },
    { shot: "pair", cut: true, enter: () => balls.forEach((b) => (b.kind = 1)), play: () => {
      const seen = new Set<string>();
      const say = el("p");
      const flips = balls.map((b, i) => button(i ? "Flip the right one" : "Flip the left one", () => {
        b.kind = -b.kind;
        const same = balls[0].kind === balls[1].kind;
        seen.add(balls.map((q) => q.kind).join());
        say.textContent = same ? "Same kind: they push apart." : "Different kinds: they pull together.";
        if (seen.size >= 3) found("Same kinds push. Different kinds pull.", say, row(...flips), para("That’s all there is to it. Du Fay called them glass-like and resin-like. We call them plus and minus. The leaf took plus from the tube, so the tube pushed it and the resin pulled it."), onward("So what did it change?"));
      }, false));
      say.textContent = "Same kind: they push apart.";
      tell("Here are two balls with a charge each. Flip them and see.", say, row(...flips));
    } },
  ];
  return { frame, beats, spots: { tube: () => new THREE.Vector3(0.5, shownY, 0.6), lump: () => lump.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(-0.4, 1.5, 0)) } };
}

export const dufay: Experiment = {
  title: "Du Fay, 1733",
  about: "Du Fay’s experiment in 3D: a scrap of gold leaf floating above a rubbed glass tube",
  shots: {
    whole: { eye: [7, 10, 31], look: [-0.8, 6, 0], aside: 0.15, phone: 1.6 },
    pair: { eye: [2, 6, 30], look: [0, 5.4, 0], aside: 0.15, phone: 1.5 },
  },
  build,
  recap: [
    "You rubbed a glass tube and dropped gold leaf on it. The leaf was pulled in and touched the glass.",
    "When it touched, it picked up some of the glass’s charge. Then it shot away.",
    "You couldn’t catch it, because the glass kept pushing it off.",
    "You brought up rubbed copal, expecting another push. The leaf jumped onto it instead.",
    "If there were only one kind of charge, both would have pushed. So there are two kinds.",
    "Two of the same kind push apart. Two different kinds pull together.",
  ],
  chain: {
    line: "There are two kinds of charge, and that’s why it can push as well as pull.",
    links: [
      { when: "1600 · before", who: "Gilbert feels a pull", what: "His needle only ever turns towards rubbed things. Nobody has a reason to think there’s more than one kind.", link: ["Back to Gilbert’s needle", "#gilbert"] },
      { when: "1733 · you are here", who: "Du Fay finds two", what: "One scrap of gold runs from glass and jumps to resin. He expected to see the same thing twice.", here: true },
      { when: "1747 · next", who: "Franklin says plus and minus", what: "He sees it as having too much or too little of one thing. The names stuck, and they’re still on every battery." },
      { when: "1785", who: "Coulomb measures the push", what: "Same kinds push apart, but how hard? He puts two charged balls on a twisting wire.", link: ["Run Coulomb’s experiment", "#coulomb"] },
    ],
    sources: [["his 1733 paper, translated", "https://www.ifi.unicamp.br/~assis/Electricity.pdf"], ["his letter to the Royal Society", "https://jimclifford.ca/philosophical-transactions-ocr-1665-1869/articles/jstor-103851/"]],
    note: "The leaf’s movement is a model. The two hanging balls are ours, to show the rule.",
  },
};
