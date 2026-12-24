import * as THREE from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { STICK, tug } from "./models";
import { ease, type Rig, type Stage } from "./stage";
import { el, type Beat, type Experiment, type Kit } from "./lesson";

const RAD = Math.PI / 180, PIVOT = 4.6;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, metal, mesh, rod, ring, glow, table } = stage;
  const bench = new THREE.Group(), inside = new THREE.Group();
  scene.add(bench, inside);
  table(bench, 0);
  rod(bench, 1.7, 0, 0.35, looks.wood);
  ring(bench, 1.7, 0.36, 0.06, looks.brass);
  rod(bench, 0.22, 0.35, 3.6, looks.brass);
  mesh(bench, new THREE.ConeGeometry(0.2, 1, 24), looks.brass, [0, 4.1, 0]);
  const needle = new THREE.Group();
  needle.position.y = PIVOT;
  bench.add(needle);
  const blade = new THREE.Shape([[-0.28, 0], [0, 2.9], [0.28, 0], [0, -2.9]].map(([x, y]) => new THREE.Vector2(x, y)));
  mesh(needle, new THREE.ExtrudeGeometry(blade, { depth: 0.07, bevelEnabled: false }).rotateX(-Math.PI / 2), looks.silver);
  mesh(needle, new THREE.SphereGeometry(0.24, 24, 16), looks.silver, [0, 0.08, 0]);

  // --- The things he rubbed ----------------------------------------------------
  const THINGS: { name: string; works: boolean; skin: THREE.Material }[] = [
    { name: "Amber", works: true, skin: new THREE.MeshPhysicalMaterial({ color: "#d98218", roughness: 0.12, clearcoat: 1, emissive: "#7a3300", emissiveIntensity: 0.35 }) },
    { name: "Glass", works: true, skin: new THREE.MeshPhysicalMaterial({ color: "#bfe6ee", roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.55 }) },
    { name: "Sulphur", works: true, skin: plain("#e3cf3a", 0.85) },
    { name: "Sealing wax", works: true, skin: plain("#9c1d18", 0.35) },
    { name: "Silver", works: false, skin: metal("#e8edf2", 0.22) },
    { name: "Copper", works: false, skin: metal("#c9713f", 0.3) },
  ];
  const holder = new THREE.Group();
  bench.add(holder);
  const rough = new THREE.IcosahedronGeometry(0.95, 8);
  rough.deleteAttribute("normal");
  rough.deleteAttribute("uv");
  const lump = mergeVertices(rough), p = lump.attributes.position;
  for (let i = 0; i < p.count; i++) { const k = 1 + 0.07 * Math.sin(p.getX(i) * 4 + p.getY(i) * 3) * Math.cos(p.getZ(i) * 4); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * 0.82, p.getZ(i) * k); }
  lump.computeVertexNormals();
  const thing = mesh(holder, lump, THINGS[0].skin, [0, PIVOT + 0.1, 0]);
  rod(holder, 0.1, 0.4, PIVOT - 0.6, looks.wood);
  rod(holder, 0.75, 0, 0.4, looks.wood);
  const aura = glow(thing, 4.4);
  const cloth = mesh(bench, new THREE.TorusGeometry(1.15, 0.42, 14, 40, Math.PI * 1.5), plain("#cfc4ae", 1));
  cloth.visible = false;

  // --- Inside the needle -------------------------------------------------------
  inside.visible = false;
  mesh(inside, new THREE.CapsuleGeometry(1.7, 9, 12, 48).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: "#a9c4d8", transparent: true, opacity: 0.16, roughness: 0.1, depthWrite: false }), [3.5, 0, 0], false);
  const big = mesh(inside, lump.clone().scale(2.6, 2.6, 2.6), THINGS[0].skin, [-8, 0, 0]);
  const bigAura = glow(big, 9);
  const pluses: THREE.Mesh[] = [], minuses: { ball: THREE.Mesh; home: number }[] = [];
  const red = plain("#ff7b6b", 0.4), sky = new THREE.MeshStandardMaterial({ color: "#49ace9", emissive: "#1c7fc4", emissiveIntensity: 0.6 });
  for (let i = 0; i < 8; i++) for (const row of [-1, 0, 1]) {
    const x = -1.3 + i * 1.38, z = row * 0.85, y = row ? -0.35 : 0.6;
    pluses.push(mesh(inside, new THREE.SphereGeometry(0.26, 20, 14), red, [x, y, z], false));
    minuses.push({ ball: mesh(inside, new THREE.SphereGeometry(0.2, 20, 14), sky, [x + 0.42, y + 0.25, z], false), home: x + 0.42 });
  }

  // --- State -----------------------------------------------------------------
  let angle = 40, shownAngle = 40, distance = 5.6, shownDistance = 5.6, rubbed = false, charge = 0, rubbing = 0, which = 0;
  let heading = 0, speed = 0, travelled = 0, needleTravelled = 0, pushed = 0, shownPush = 0;
  function frame(dt: number) {
    if (rubbing > 0) {
      rubbing = Math.max(0, rubbing - dt / 1.5);
      cloth.visible = rubbing > 0;
      if (rubbing < 0.15) rubbed = true;
    }
    shownAngle = ease(shownAngle, angle, dt, 9, still);
    shownDistance = ease(shownDistance, distance, dt, 7, still);
    holder.position.set(Math.sin(shownAngle * RAD) * shownDistance, 0, Math.cos(shownAngle * RAD) * shownDistance);
    cloth.position.set(holder.position.x, PIVOT + 0.1 + Math.sin(rubbing * 40) * 0.5, holder.position.z);
    cloth.rotation.set(Math.PI / 2, 0, rubbing * 9);
    const live = rubbed && THINGS[which].works;
    charge = ease(charge, live ? 1 : 0, dt, 6, still);
    aura.material.opacity = charge * 0.6;
    // The needle doesn't mind which end points: it lines up with the rubbed thing.
    const force = live ? tug(shownAngle * RAD - heading, shownDistance) : 0;
    const before = heading;
    if (still) { if (live && Math.abs(force) > STICK) heading = shownAngle * RAD - Math.round((shownAngle * RAD - heading) / Math.PI) * Math.PI; }
    else if (Math.abs(speed) > 0.02 || Math.abs(force) > STICK) {
      speed += (force * 16 - speed * 3.2) * dt;
      heading += speed * dt;
    } else speed = 0;
    needleTravelled += Math.abs(heading - before) / RAD;
    needle.rotation.y = heading;
    needle.rotation.z = Math.sin(performance.now() / 700) * 0.008;
    bench.visible = stage.shot !== "inside";
    inside.visible = !bench.visible;
    shownPush = ease(shownPush, pushed, dt, 5, still);
    bigAura.material.opacity = shownPush * 0.8;
    for (const m of minuses) m.ball.position.x = m.home + shownPush * 0.62;
  }
  const start = (o: { angle: number; distance: number; rubbed: boolean; heading?: number }) => (jump: boolean) => {
    angle = o.angle; distance = o.distance; rubbed = o.rubbed; which = 0; thing.material = THINGS[0].skin;
    rubbing = 0; cloth.visible = false; travelled = needleTravelled = 0;
    if (jump) { shownAngle = angle; shownDistance = distance; heading = (o.heading ?? 0) * RAD; speed = 0; charge = rubbed ? 1 : 0; }
  };
  const rub = () => { if (still) rubbed = true; else rubbing = 1; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, row, button, onward } = kit;
  const carry = () => {
    let last = angle;
    const s = kit.slider({ label: "Carry it round the needle", min: -140, max: 140, value: angle, show: (v) => `${v}°`, input: (v) => { travelled += Math.abs(v - last); last = angle = v; } });
    return s;
  };
  const beats: Beat[] = [
    { shot: "whole", enter: start({ angle: 40, distance: 5.6, rubbed: false }), play: () =>
      tell("Rub a lump of amber on cloth and it picks up dust. Nothing is touching the dust. So what’s pulling it?", para("People had known this trick since ancient Greece. In 1600, William Gilbert built something to feel that pull: a light metal needle, balanced on a point."), onward("Try it")) },
    { shot: "close", enter: start({ angle: 40, distance: 5.6, rubbed: false }), labels: [["tip", "Turns at the slightest touch"], ["thing", "Amber"]], play: () => {
      const first = carry();
      tell("Carry the amber round the needle.", para("It’s just sitting there for now. You haven’t rubbed it."), first.node);
      first.input.focus({ preventScroll: true });
      kit.when(() => travelled > 90, () => {
        found("Nothing. The needle ignores it.", row(button("Now rub it on the cloth", () => {
          rub();
          tell("Rubbing.");
          kit.when(() => rubbed, () => {
            const again = carry();
            travelled = needleTravelled = 0;
            found("Now carry it round again.", again.node);
            again.input.focus({ preventScroll: true });
            kit.when(() => needleTravelled > 70 && travelled > 50, () => found("It follows you round, and nothing is touching it.", para("Same amber, same needle. The only thing that changed is the rubbing."), onward("How far does it reach?")));
          });
        })));
      });
    } },
    { shot: "wide", enter: (jump) => { start({ angle: 55, distance: 14, rubbed: true })(jump); heading = 0; speed = 0; }, play: () => {
      const s = kit.slider({ label: "Bring it closer", min: 0, max: 100, value: 0, show: (v) => `${(14 - v * 0.09).toFixed(1)} inches`, input: (v) => (distance = 14 - v * 0.09) });
      tell("Start far away, then bring it in slowly.", para("Watch for the moment the needle wakes up."), s.node);
      s.input.focus({ preventScroll: true });
      kit.when(() => distance < 11 && Math.abs(Math.sin(heading - shownAngle * RAD)) < 0.12 && Math.abs(speed) < 0.4, () =>
        found("Too far, and nothing. Close enough, and it swings.", para("The pull was there all along, but too weak to beat the rub of the point. Closer is stronger. How much stronger? That took another 185 years to answer."), onward("Is it only amber?")));
    } },
    { shot: "close", enter: start({ angle: 50, distance: 5.6, rubbed: false }), play: () => {
      const did = el("p"), not = el("p"), tried = new Set<number>(), done = onward("So what is it?");
      done.style.visibility = "hidden";
      const list = () => {
        const names = (works: boolean) => [...tried].filter((i) => THINGS[i].works === works).map((i) => THINGS[i].name.toLowerCase()).join(", ");
        did.replaceChildren(el("b", { textContent: "Turns it: " }), names(true) || "none yet");
        not.replaceChildren(el("b", { textContent: "Doesn’t: " }), names(false) || "none yet");
      };
      const picks = THINGS.map((t, i) => {
        const b = el("button", { textContent: t.name });
        b.onclick = () => {
          which = i; thing.material = t.skin; rubbed = false; charge = 0;
          angle = Math.round(heading / RAD) + 55;
          if (angle > 140) angle -= 180;
          rub();
          picks.forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
          kit.clear();
          kit.when(() => rubbed && (still || rubbing === 0), () => {
            tried.add(i);
            list();
            if (tried.size >= 4 && [...tried].some((n) => !THINGS[n].works)) done.style.visibility = "";
          });
        };
        return b;
      });
      list();
      tell("Pick things to rub. Does each one turn the needle?", row(...picks), did, not, done);
    } },
    { shot: "inside", cut: true, enter: () => { pushed = 0; }, labels: [["minus", "Blue: minus, free to move"], ["plus", "Red: plus, stuck in place"]], play: () => {
      const s = kit.slider({ label: "Rub the amber", min: 0, max: 100, value: 0, show: (v) => `${v}%`, input: (v) => (pushed = v / 100) });
      tell("Here’s what Gilbert couldn’t see. This is the inside of the needle.", para("It has the same amount of plus and minus, so it looks as if it has no charge at all. Now charge up the amber."), s.node);
      s.input.focus({ preventScroll: true });
      kit.when(() => shownPush > 0.8, () => found("The minuses shuffle away, so the pluses end up nearer.", para("Rubbed amber has spare minuses. They push the needle’s minuses back a touch. Near beats far, so the pull on the pluses wins. The needle never needed a charge of its own."), onward("So what did it change?")));
    } },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { tip: at(0, PIVOT + 0.4, 0), thing: () => thing.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0.8, 0, 0)), minus: () => minuses[22].ball.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(-3, 2.6, 0)), plus: () => pluses[12].getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, -2.4, 0)) } };
}

export const gilbert: Experiment = {
  title: "Gilbert, 1600",
  about: "Gilbert’s needle in 3D: a light metal needle balanced on a point, and a lump of amber beside it",
  shots: {
    whole: { eye: [10, 11, 27], look: [0, 3.6, 0], aside: 0.12, phone: 1.55 },
    close: { eye: [5, 14, 25], look: [0, 3.8, 0], aside: 0.17, phone: 1.95 },
    wide: { eye: [2, 22, 36], look: [5, 3, 2], aside: 0.17, phone: 1.8 },
    inside: { eye: [2, 8, 37], look: [-0.5, 0, 0], aside: 0.17, phone: 2.4 },
  },
  build,
  recap: [
    "You carried plain amber round the needle and nothing happened.",
    "You rubbed the amber and the needle followed it. Rubbing was the only change, so rubbing made the pull.",
    "You started far away and came closer. The needle only woke up when the amber was near, so the pull gets stronger as you get closer.",
    "You rubbed other things. Some turned the needle and some didn’t, so it isn’t something special about amber.",
    "You looked inside the needle. The amber’s spare minuses push the needle’s minuses back, which leaves its pluses nearer.",
    "Near beats far, so the pull on the pluses wins. That’s why the needle turns with nothing touching it.",
  ],
  chain: {
    line: "It wasn’t amber’s magic. Lots of things can do it.",
    links: [
      { when: "Ancient Greece · before", who: "Amber picks up dust", what: "It’s a curiosity about one odd stone. The Greek word for amber is elektron, and that’s where we get “electricity”." },
      { when: "1600 · you are here", who: "Gilbert tests everything", what: "Glass, sulphur, sealing wax and more all turn his needle. Metals won’t, however hard he rubs. It’s now something to study, not a trick.", here: true },
      { when: "1733 · next", who: "Du Fay finds two kinds", what: "Rubbed glass pushes away what rubbed resin pulls in. So there must be two sorts of charge.", link: ["Run Du Fay’s experiment", "#dufay"] },
      { when: "1785", who: "Coulomb puts a number on it", what: "Closer pulls harder, but by how much? He twists a wire to find out.", link: ["Run Coulomb’s experiment", "#coulomb"] },
    ],
    sources: [["Gilbert of Colchester, 1901", "https://en.wikisource.org/wiki/Popular_Science_Monthly/Volume_59/August_1901/Gilbert_of_Colchester"], ["Gilbert’s needle", "https://en.wikipedia.org/wiki/Versorium"]],
    note: "The distances here are a model, not his measurements.",
  },
};
