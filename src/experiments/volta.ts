import * as THREE from "three";
import { PAIR, felt, pile } from "./models";
import { ease, type Rig, type Stage, type V } from "./stage";
import { el, type Beat, type Experiment, type Kit } from "./lesson";

const MOST = 45, THICK = 0.3, WET = 20;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, metal, mesh, rod, cord, glow, table, flow, ring } = stage;
  table(scene, 0, 40);
  rod(scene, 2, 0, 0.5, looks.wood);
  const zincSkin = metal("#b9c4cc", 0.45), wetSkin = plain("#6f8f7a", 0.55);
  const disc = (m: THREE.Material, r: number, h: number) => {
    const d = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h, 48), m, MOST);
    d.castShadow = d.receiveShadow = true;
    d.frustumCulled = false;
    scene.add(d);
    return d;
  };
  const copper = disc(looks.copper, 1.15, 0.1), wet = disc(wetSkin, 1.02, 0.1), zinc = disc(zincSkin, 1.15, 0.1);
  const rods = [0.5, 2.6, 4.7].map((a) => rod(scene, 0.09, 0.5, 1, looks.glass, Math.cos(a) * 1.35, Math.sin(a) * 1.35, false));

  // --- A glass of water with the two wires in it -----------------------------------------
  const cup = new THREE.Group();
  cup.position.set(7, 0, 1);
  scene.add(cup);
  rod(cup, 2, 0, 5, looks.glass, 0, 0, false, 72);
  ring(cup, 2, 5, 0.05, looks.silver);
  rod(cup, 1.93, 0.1, 4.1, new THREE.MeshPhysicalMaterial({ color: "#4f9fd0", transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false }), 0, 0, false, 72);
  const topY = 0.5 + WET * THICK + 0.05;
  const plus: V[] = [[1.1, 0.6, 0.5], [2.6, 0.5, 1.6], [4, 2.5, 1.8], [5.2, 5.8, 1.4], [6.1, 5.5, 1.1], [6.2, 3.6, 1], [6.2, 1.2, 1]];
  const minus: V[] = [[0.3, topY, 0], [2.4, topY + 1, 0.3], [6, topY + 0.6, 0.8], [7.7, 5.9, 1], [7.8, 3.6, 1], [7.8, 1.2, 1]];
  const wires = new THREE.Group();
  scene.add(wires);
  cord(wires, plus, 0.07, looks.copper);
  cord(wires, minus, 0.07, looks.copper);
  const run = flow(wires, plus, 12, 0.13, 0.5), back = flow(wires, [...minus].reverse(), 14, 0.13, 0.5);
  const froth = new THREE.MeshPhysicalMaterial({ color: "#eaf7ff", transparent: true, opacity: 0.75, roughness: 0.05 });
  // Twice as many on the wire from the zinc end: water gives two parts hydrogen to one of oxygen.
  const bubbles = Array.from({ length: 36 }, (_, i) => ({ m: mesh(cup, new THREE.SphereGeometry(0.075 + (i % 4) * 0.018, 10, 8), froth, [0, 0, 0], false), side: i % 3 ? 0.8 : -0.8, at: (i * 0.618) % 1, turn: i * 2.4 }));
  const spark = glow(scene, 2.4, 0);
  spark.position.set(0, 1.2, 1.2);

  // --- State -----------------------------------------------------------------
  let cu = 0, zn = 0, card = 0, pulled = false, slide = 0, water = false, shown = 0, going = 0, clock = 0, key = "";
  const m = new THREE.Matrix4();
  const volts = () => (pulled ? 0 : pile(Math.min(cu, zn, card)));
  function layout() {
    const now = [cu, zn, card, slide.toFixed(3)].join();
    if (now === key) return;
    key = now;
    let y = 0.5;
    for (let i = 0; i < Math.max(cu, zn); i++) {
      const out = i === 12 ? slide : 0;
      if (i < cu) { copper.setMatrixAt(i, m.makeTranslation(0, y + 0.05, 0)); y += 0.1; }
      if (i < card) { wet.setMatrixAt(i, m.makeTranslation(-out * 2.6, y + 0.05, out * 1.6)); y += 0.1; }
      if (i < zn) { zinc.setMatrixAt(i, m.makeTranslation(0, y + 0.05, 0)); y += 0.1; }
    }
    copper.count = cu; zinc.count = zn; wet.count = card;
    for (const d of [copper, zinc, wet]) d.instanceMatrix.needsUpdate = true;
    const h = Math.max(1.6, y + 0.4 - 0.5);
    for (const r of rods) { r.scale.y = h / 0.5; r.position.y = 0.5 + h / 2; }
  }
  function frame(dt: number) {
    clock += dt;
    slide = ease(slide, pulled ? 1 : 0, dt, 5, still);
    layout();
    shown = ease(shown, volts(), dt, 7, still);
    cup.visible = wires.visible = water;
    going = ease(going, water && !pulled ? 1 : 0, dt, 4, still);
    run(dt, going > 0.05 ? going * 0.12 : 0);
    back(dt, going > 0.05 ? going * 0.1 : 0);
    for (const b of bubbles) {
      const t = (b.at + (still ? 0 : clock * 0.33)) % 1;
      b.m.visible = going > 0.05;
      b.m.position.set(b.side + Math.sin(b.turn + t * 5) * 0.2, 1.2 + t * 2.85, Math.cos(b.turn + t * 4) * 0.2);
      b.m.scale.setScalar(going * (0.6 + t * 0.6));
    }
    spark.material.opacity = Math.max(0, spark.material.opacity - dt * 2.5);
  }
  const start = (pairs: number, wetWires = false) => (jump: boolean) => {
    cu = zn = card = pairs; pulled = false; water = wetWires;
    shown = volts();
    if (jump) { slide = 0; going = wetWires ? 1 : 0; }
  };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const meter = () => kit.reading(() => `${shown.toFixed(shown > 9.95 ? 1 : 2)} V`, () => "on a modern meter, end to end");
  const beats: Beat[] = [
    { shot: "whole", enter: start(WET), labels: [["top", "Copper, wet card, zinc, over and over"]], play: () =>
      tell("Rub something and you get one spark. Then it’s gone. Can you make electricity that keeps going?", para("Luigi Galvani had made dead frogs’ legs kick by touching them with two metals, and thought the electricity was in the frog. Alessandro Volta thought it was the metals. In 1800 he built this, with no frog in it."), onward("Build one")) },
    { shot: "close", enter: start(0), play: () =>
      tell("Start with a copper disc and put a zinc one on top.", meter(), row(button("Stack the two metals", () => {
        cu = zn = 1;
        found("Nothing. Two metals touching isn’t enough.", meter(), para("Volta’s trick was what he put between them: a bit of card soaked in salt water."), row(button("Slip in a wet card", () => {
          card = 1;
          found("There it is. About three-quarters of a volt.", meter(), para("Two different metals with something wet between them. That’s one pair, and it’s far too weak to feel."), onward("Stack more"));
        })));
      }))) },
    { shot: "tower", enter: start(1), play: () => {
      const s = kit.slider({ label: "Pairs in the stack", min: 1, max: 20, value: 1, input: (v) => (cu = zn = card = v) });
      tell("If every pair adds the same push, ten pairs should give 10 × 0.76 = 7.6 volts. Stack ten.", para("Always in the same order: copper, card, zinc. Turn one over and it would push the other way."), meter(),
        kit.aim({ off: () => cu - 10, near: 0.1, calm: () => Math.abs(shown - volts()) < 0.03, high: "That’s more than ten. Take some off.", low: "Keep stacking.", done: () =>
          found("7.6. The pushes add up.", sum(`10 × ${PAIR} = `, "7.6 volts", "Each pair lifts the charge a bit higher than the last"), para("That’s the idea he needed. Weak pairs, piled up, make something strong."), onward("How strong?")) }), s.node);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "tall", enter: start(1), play: () => {
      let top = 1;
      const s = kit.slider({ label: "Pairs in the stack", min: 1, max: MOST, value: 1, input: (v) => { cu = zn = card = v; top = Math.max(top, v); } });
      const say = el("p", { className: "sum" }), on = onward("Make it do something");
      on.style.visibility = "hidden";
      let last = "";
      kit.each(() => { const f = felt(cu); if (f !== last) { last = f; say.replaceChildren(el("em", { textContent: f }), el("small", { textContent: "what Volta said he felt" })); } if (top >= 40) on.style.visibility = ""; });
      tell("Volta had no meter. He wetted his hands and used himself.", para("One hand in water joined to the bottom, the other touching the top. Build it past 40 and see what he wrote. Please don’t copy him."), s.node, say, on);
      s.input.focus({ preventScroll: true });
    } },
    { shot: "water", enter: start(WET, true), labels: [["cup", "Bubbles on both wires"]], play: () =>
      tell("That same year, two people in London put the wires from a stack into water, and it bubbled.", para("William Nicholson and Anthony Carlisle were splitting water into two gases. A spark couldn’t do this, because it’s over at once. This keeps going for as long as you watch."), row(button("Pull out one wet card", () => {
        pulled = true;
        tell("One card out of twenty.");
        kit.when(() => slide > 0.95 && going < 0.06, () => found("Everything stops.", para("Charge goes out along one wire, through the water, back along the other and down through the stack. Break that loop anywhere and it stops everywhere."), row(button("Put it back", () => {
          pulled = false;
          tell("Watch the wires.");
          kit.when(() => slide < 0.05 && going > 0.9, () => found("And it’s off again.", para("That’s why a circuit has to be a circle. “Circuit” just means going round."), onward("Where does the push come from?")));
        }))));
      }))) },
    { shot: "close", enter: start(3), play: () =>
      tell("The zinc is the fuel.", para("Where it meets the salt water, the zinc slowly dissolves, and each bit that goes leaves charge behind. That’s what does the pushing. When the zinc is used up, the battery is flat."), para("Volta didn’t know that. He thought the two metals touching did it all, and that it would run for ever. People argued about it for years."), onward("So what did it change?")) },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { top: at(1.3, topY - 1.5, 0), cup: at(8.6, 5.2, 1) } };
}

export const volta: Experiment = {
  title: "Volta, 1800",
  about: "Volta’s pile in 3D: a stack of copper discs, wet card and zinc discs between glass rods",
  shots: {
    whole: { eye: [7, 9, 25], look: [0, 3.8, 0], aside: 0.15, phone: 1.5 },
    close: { eye: [3.6, 4.6, 10], look: [0, 0.8, 0], aside: 0.17, phone: 1.6 },
    tower: { eye: [6, 8, 22], look: [0, 3.2, 0], aside: 0.15, phone: 1.5 },
    tall: { eye: [9, 14, 40], look: [0, 7, 0], aside: 0.12, phone: 1.4 },
    water: { eye: [9, 9, 28], look: [3.4, 3.9, 0], aside: 0.17, phone: 1.75 },
  },
  build,
  recap: [
    "Copper touching zinc gave nothing.",
    "A wet card between them gave about 0.76 volts. It takes two different metals with something wet between them.",
    "You stacked ten pairs. Each adds its own push, so 10 × 0.76 = 7.6 volts.",
    "You pulled out one card and everything stopped. Charge has to go all the way round, so any gap stops all of it.",
    "The push comes from the zinc slowly dissolving. When the zinc is used up, the battery is flat.",
  ],
  chain: {
    line: "Electricity stopped being a spark and became something you could switch on.",
    links: [
      { when: "1785 · before", who: "Coulomb measures the push", what: "He knows how the push changes with distance: half the gap, four times the push. But his charge sits there and leaks away.", link: ["Back to Coulomb’s balance", "#coulomb"] },
      { when: "1800 · you are here", who: "Volta keeps it moving", what: "The first battery. Now anyone with some coins and salt water can have a steady current to experiment with.", here: true },
      { when: "1820 · next", who: "Ørsted tries it on a compass", what: "With a current that lasts, you can hold a wire over a compass and see what happens.", link: ["Run Ørsted’s experiment", "#orsted"] },
      { when: "Today", who: "A 9 V battery", what: "Open one up and there are six small cells inside, one after another, 1.5 volts each. It’s still Volta’s stack." },
    ],
    sources: [["Volta’s letter of 20 March 1800", "https://zenodo.org/record/2395798/files/article.pdf"], ["MagLab on the pile", "https://nationalmaglab.org/magnet-academy/watch-play/interactive-tutorials/voltaic-pile/"], ["the American Physical Society", "https://www.aps.org/apsnews/2006/03/this-month-in-physics-history"]],
    note: "Volta liked silver best; ours is copper. 0.76 volts a pair is a modern figure with nothing connected, and it drops when current flows.",
  },
};
