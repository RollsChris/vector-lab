import * as THREE from "three";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { dropCharge, hover } from "./models";

const LOW = 2, HIGH = 9;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, ring, box, cord, glow, table } = stage;
  table(scene, 0);
  // --- Two brass plates with a gap of air between them --------------------------------------
  rod(scene, 5, LOW - 0.5, LOW, looks.brass, 0, 0, true, 96);
  mesh(scene, new THREE.RingGeometry(0.3, 5, 96, 1).rotateX(-Math.PI / 2), looks.brass, [0, HIGH + 0.4, 0]);
  mesh(scene, new THREE.RingGeometry(0.3, 5, 96, 1).rotateX(Math.PI / 2), looks.brass, [0, HIGH, 0]);
  mesh(scene, new THREE.CylinderGeometry(5, 5, 0.4, 96, 1, true), looks.brass, [0, HIGH + 0.2, 0]);
  for (const a of [0.6, 2.7, 4.7]) rod(scene, 0.22, LOW, HIGH, looks.glass, Math.cos(a) * 4.5, Math.sin(a) * 4.5, false);
  for (const a of [0.6, 2.7, 4.7]) rod(scene, 0.35, 0, LOW - 0.5, looks.wood, Math.cos(a) * 4, Math.sin(a) * 4);
  // --- The eyepiece, the lamp and the battery bank ---------------------------------------------
  const scope = new THREE.Group();
  scope.position.set(5.8, 5.5, 5.2);
  scope.lookAt(0, 5.5, 0);
  scene.add(scope);
  mesh(scope, new THREE.CylinderGeometry(0.5, 0.65, 3.4, 40).rotateX(Math.PI / 2), looks.brass, [0, 0, -0.4]);
  rod(scene, 0.22, 0, 5, looks.iron, 6.1, 5.5);
  const bank = new THREE.Group();
  bank.position.set(-8.6, 0, 1);
  scene.add(bank);
  box(bank, [3.2, 2.2, 3.4], plain("#22384a", 0.5), [0, 1.1, 0]);
  for (const x of [-0.9, 0.9]) rod(bank, 0.2, 2.2, 2.7, looks.brass, x);
  cord(scene, [[-9.5, 2.7, 1], [-9.4, 7, 1], [-7.4, 9.6, 0.4], [-5, HIGH + 0.2, 0]], 0.08, looks.copper);
  cord(scene, [[-7.7, 2.7, 1], [-7, 3.2, 1], [-6, 1.9, 0.4], [-5, LOW - 0.25, 0]], 0.08, looks.copper);
  // --- The drop, much bigger than life, with its spare charges on it ----------------------------
  const drop = new THREE.Group();
  scene.add(drop);
  mesh(drop, new THREE.SphereGeometry(0.62, 40, 28), new THREE.MeshPhysicalMaterial({ color: "#ffd98a", roughness: 0.05, transparent: true, opacity: 0.75, clearcoat: 1 }), [0, 0, 0], false);
  glow(drop, 3.2, 0.5, "#ffe2a8");
  const minus = Array.from({ length: 4 }, () => box(drop, [0.3, 0.08, 0.06], new THREE.MeshBasicMaterial({ color: "#8dd4ff" }), [0, 0, 0.7]));
  const mist = Array.from({ length: 16 }, (_, i) => mesh(scene, new THREE.SphereGeometry(0.07 + (i % 3) * 0.02, 10, 8), new THREE.MeshBasicMaterial({ color: "#e0b05c" }), [Math.cos(i * 2.4) * (1.4 + (i % 5) * 0.6), 0, Math.sin(i * 2.4) * (1.4 + (i % 5) * 0.6)], false));
  const flash = glow(scene, 14, 0);
  flash.position.set(0, 5.5, 0);
  ring(scene, 5, HIGH + 0.4, 0.06, looks.brass);

  // --- State -----------------------------------------------------------------
  let volts = 0, lumps = 2, y = 8, speed = 0, clock = 0, showing = false, free = false;
  /** How much the plates pull up, against its weight. 1 is a draw. */
  const lift = () => volts / hover(lumps);
  function frame(dt: number) {
    clock += dt;
    speed = free ? (lift() - 1) * 2.6 : 0;
    if (still) y = free && Math.abs(lift() - 1) > 0.01 ? (lift() > 1 ? HIGH - 0.8 : LOW + 0.8) : 5.5; else y = Math.max(LOW + 0.8, Math.min(HIGH - 0.8, y + speed * dt));
    drop.position.y = y;
    minus.forEach((m, i) => { m.visible = showing && i < lumps; m.position.set(lumps === 1 ? 0 : (i % 2 ? 0.22 : -0.22), lumps < 3 ? 0 : i < 2 ? 0.18 : -0.18, 0.62); });
    drop.rotation.y = 0.15;
    mist.forEach((m, i) => (m.position.y = HIGH - 0.3 - ((clock * (0.35 + (i % 4) * 0.12) + i * 0.7) % (HIGH - LOW - 0.4))));
    flash.material.opacity = ease(flash.material.opacity, 0, dt, 5, still);
  }
  const start = (o: { volts?: number; lumps?: number; free?: boolean; showing?: boolean }) => (jump: boolean) => {
    volts = o.volts ?? 0; lumps = o.lumps ?? 2; free = !!o.free; showing = !!o.showing;
    if (jump) y = free && volts ? 5.5 : 8;
  };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const hold = (ask: string, help: string, then: () => void) => {
    const need = hover(lumps), s = kit.slider({ label: "Volts between the plates", min: 0, max: 1300, step: 50, value: volts, show: (v) => `${v} V`, input: (v) => (volts = v) });
    tell(ask, para(help), kit.aim({ off: () => volts - need, near: 1, calm: () => true, high: "It’s rising. Turn it down.", low: "It’s still sinking. Turn it up.", done: then }), s.node);
    s.input.focus({ preventScroll: true });
  };
  const xray = (to: number, then: () => void) => { flash.material.opacity = 0.9; lumps = to; then(); };
  const worked = (v: number) => sum(`1,920 ÷ ${v} = `, dropCharge(v).toFixed(1), "the drop’s weight, in these units ÷ the volts that held it");
  const beats: Beat[] = [
    { shot: "whole", enter: start({}), labels: [["drop", "One tiny drop of oil"], ["scope", "You watch it through here"]], play: () =>
      tell("Charge flows, stores and piles up. But is it smooth like water, or lumpy like sand?", para("Faraday’s metals hinted at lumps. In 1909 Robert Millikan and his student Harvey Fletcher found a way to look: a mist of oil drops, each too small to see without a lamp and a lens."), onward("Catch one")) },
    { shot: "whole", enter: start({ free: true }), play: () =>
      hold("The drop is sinking under its own weight. Turn up the volts until it hangs still.", "Spraying it has left it with a little spare charge, so the plates can pull it upwards.", () =>
        found("600 volts, and it just hangs there.", worked(600), para("The pull up matches its weight. It’s Stevin’s draw again. We know what the drop weighs, so the volts tell us its charge: 3.2, counted in tenths of a billionth of a billionth of a coulomb."), onward("Change its charge"))) },
    { shot: "whole", enter: start({ volts: 600, free: true }), book: 1, play: () =>
      tell("X-rays can knock charge on or off the same drop. Give it a flash.", row(button("Flash it", () => xray(3, () =>
        hold("It shot upwards, so it has more charge now. Find the new balance.", "It’s the same drop and the same weight. Only the charge has changed.", () => found("400 volts this time, so the charge is 4.8.", worked(400), onward("Flash it again"))))))) },
    { shot: "whole", enter: start({ volts: 400, lumps: 3, free: true }), book: 2, play: () =>
      tell("3.2, then 4.8. Flash it once more.", row(button("Flash it", () => xray(4, () =>
        hold("Up it goes again. Hold it still.", "Turn the volts down until it stops.", () => found("300 volts. The charge is 6.4.", worked(300), onward("Look at the three numbers"))))))) },
    { shot: "whole", enter: start({ volts: 300, lumps: 4, free: true, showing: true }), book: 3, play: () =>
      tell("3.2, 4.8, 6.4. It goes up by 1.6 every time, and never by anything in between.", sum("2 × 1.6,  3 × 1.6,  ", "4 × 1.6", "always a whole number of the same lump"), para("If charge were smooth, you’d sometimes see 3.9 or 5.1. He never did. If the lump is real, a drop with just one of them should need 1,200 volts."), row(button("Find a drop with one", () => { lumps = 1; volts = 600;
        hold("This one has a single lump. Does 1,200 volts hold it?", "1,920 ÷ 1.6 = 1,200.", () => found("It does. That’s one electron.", worked(1200), para("It’s the smallest charge there is, and every one is the same. When 1 amp flows, about 6 million million million of them go past every second."), onward("So what did it change?")));
      }))) },
  ];
  return { frame, beats, spots: { drop: () => new THREE.Vector3(0.5, y, 0), scope: () => new THREE.Vector3(6.4, 6.6, 6) } };
}

export const millikan: Experiment = {
  title: "Millikan, 1909",
  about: "A drop of oil in 3D, hanging in the air between two brass plates",
  shots: { whole: { eye: [3, 8.6, 32], look: [-0.8, 5, 0], aside: 0.19, phone: 1.75 } },
  book: { x: "Volts", y: "Charge", rows: [600, 400, 300].map((v) => [v, +dropCharge(v).toFixed(1)]), curve: dropCharge, from: 280, to: 700, top: 7, order: -1 },
  build,
  recap: [
    "A drop of oil was sinking. You turned up the volts until the pull up matched its weight, and it hung still.",
    "The more charge a drop has, the fewer volts it needs. So the volts tell you the charge: 600 volts meant 3.2.",
    "You changed its charge with X-rays and balanced it again. 400 volts meant 4.8, and 300 volts meant 6.4.",
    "3.2, 4.8 and 6.4 are 2, 3 and 4 lots of 1.6. Nothing ever landed in between.",
    "So charge comes in lumps of 1.6. A drop with one lump should need 1,920 ÷ 1.6 = 1,200 volts, and it did.",
    "That lump is the charge on one electron. A current is a crowd of them going past.",
  ],
  chain: {
    line: "Charge comes in lumps, and every lump is the same.",
    links: [
      { when: "1833 · before", who: "Faraday’s fixed helpings", what: "Every bit of metal took the same amount of charge to move. It hinted at a lump, but he couldn’t see one.", link: ["Back to the silver", "#faraday-weigh"] },
      { when: "1909 · you are here", who: "Millikan’s drops", what: "Twelve years earlier J. J. Thomson had found the electron. This is how big its charge is.", here: true },
      { when: "1927 · next", who: "Black’s amplifier", what: "If electrons are loose, light things, a small push can steer a great many of them.", link: ["Steer them", "#black"] },
      { when: "Today", who: "Your ESP32", what: "Each bit in its flash memory is a small number of electrons, trapped or not." },
    ],
    sources: [["the oil drop experiment", "https://en.wikipedia.org/wiki/Oil_drop_experiment"], ["Harvey Fletcher’s part in it", "https://en.wikipedia.org/wiki/Harvey_Fletcher"]],
    note: "The drop and its weight are made up so the sums come out round. The 1.6 is real. Millikan’s own runs mostly timed drops falling and rising.",
  },
};
