import * as THREE from "three";
import { ease, type Rig, type Stage } from "./stage";
import { type Beat, type Experiment, type Kit } from "./lesson";
import { warmth } from "./models";

const LAST = 150;

function build(stage: Stage, kit: Kit): Rig & { beats: Beat[] } {
  const { scene, still, looks, plain, mesh, rod, box, cord, glow, table } = stage;
  table(scene, 0);
  // --- A wooden tank of water round the end of a brass cannon ----------------------------
  const water = new THREE.MeshPhysicalMaterial({ color: "#2f7fb0", transparent: true, opacity: 0.35, roughness: 0.05, depthWrite: false });
  box(scene, [9, 0.4, 6], looks.wood, [0, 1.6, 0]);
  box(scene, [9, 4.6, 0.3], looks.wood, [0, 3.9, -2.9]);
  for (const x of [-4.4, 4.4]) box(scene, [0.3, 4.6, 6], looks.wood, [x, 3.9, 0]);
  box(scene, [9, 1.1, 0.3], looks.wood, [0, 2.2, 2.9]);
  box(scene, [8.6, 3.6, 5.6], water, [0, 3.6, 0]).castShadow = false;
  for (const x of [-4, 4]) for (const z of [-2.5, 2.5]) box(scene, [0.5, 1.5, 0.5], looks.wood, [x, 0.75, z]);
  const gun = new THREE.Group();
  gun.position.set(0, 3.8, 0);
  scene.add(gun);
  mesh(gun, new THREE.CylinderGeometry(1.35, 1.35, 6, 64).rotateZ(Math.PI / 2), looks.brass);
  mesh(gun, new THREE.CylinderGeometry(0.55, 0.55, 8, 32).rotateZ(Math.PI / 2), looks.brass, [6, 0, 0]);
  for (let i = 0; i < 6; i++) box(gun, [5.8, 0.12, 0.3], plain("#7a5520"), [0, Math.cos(i * 1.047) * 1.36, Math.sin(i * 1.047) * 1.36]).rotation.x = i * 1.047;
  const heat = glow(gun, 9, 0, "#ff9a5a");
  rod(scene, 0.35, 0, 2.9, looks.iron, -6.6, 0);
  mesh(scene, new THREE.CylinderGeometry(0.42, 0.42, 5, 32).rotateZ(Math.PI / 2), looks.iron, [-5.4, 3.8, 0]); // the blunt borer, held still
  // --- The horse walk that turns it ----------------------------------------------------
  const walk = new THREE.Group();
  walk.position.set(11.4, 0, 0);
  scene.add(walk);
  rod(walk, 0.4, 0, 5.2, looks.wood);
  mesh(walk, new THREE.CylinderGeometry(1.7, 1.7, 0.4, 40), looks.wood, [0, 4.9, 0]);
  box(walk, [9, 0.35, 0.4], looks.wood, [0, 2.8, 0]);
  const hide = plain("#6b4a33", 0.9);
  const horses = [-1, 1].map((side) => {
    const h = new THREE.Group();
    h.position.set(side * 4.3, 0, 0);
    h.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    walk.add(h);
    mesh(h, new THREE.CapsuleGeometry(0.62, 1.7, 8, 24).rotateZ(Math.PI / 2), hide, [0, 2.3, 0]);
    mesh(h, new THREE.CapsuleGeometry(0.32, 1.1, 8, 16).rotateZ(-0.7), hide, [1.5, 3.1, 0]);
    mesh(h, new THREE.CapsuleGeometry(0.27, 0.7, 8, 16).rotateZ(1.25), hide, [2.15, 3.55, 0]);
    cord(h, [[-1.4, 2.6, 0], [-1.8, 2.2, 0], [-1.85, 1.4, 0]], 0.09, plain("#2a1a10"));
    return [[-0.9, 0.3], [-0.9, -0.3], [0.9, 0.3], [0.9, -0.3]].map(([x, z]) => mesh(h, new THREE.CylinderGeometry(0.15, 0.11, 1.8, 12).translate(0, -0.9, 0), hide, [x, 1.9, z]));
  });
  // --- The thermometer ---------------------------------------------------------------
  const glassTube = rod(scene, 0.24, 4, 10.4, looks.glass, -2.6, 1.6, false);
  glassTube.renderOrder = 2;
  rod(scene, 0.1, 4, 10.4, looks.paper, -2.95, 1.45);
  const spirit = mesh(scene, new THREE.CylinderGeometry(0.13, 0.13, 1, 16).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ color: "#ff5a48" }), [-2.6, 4, 1.6], false);
  mesh(scene, new THREE.SphereGeometry(0.34, 24, 16), new THREE.MeshBasicMaterial({ color: "#ff5a48" }), [-2.6, 4, 1.6], false);
  const bubbles = Array.from({ length: 26 }, (_, i) => mesh(scene, new THREE.SphereGeometry(0.1 + (i % 4) * 0.035, 10, 8), looks.glass.clone(), [((i * 37) % 80) / 10 - 4, 0, ((i * 23) % 50) / 10 - 2.5], false));
  bubbles.forEach((b) => ((b.material as THREE.MeshPhysicalMaterial).opacity = 0.55));

  // --- State -----------------------------------------------------------------
  let minutes = 0, until = 0, clock = 0, turning = false;
  const RATE = 20; // minutes of 1798 for each second on screen
  function frame(dt: number) {
    clock += dt;
    turning = minutes < until;
    if (turning) minutes = still ? until : Math.min(until, minutes + dt * RATE);
    if (turning && !still) { gun.rotation.x += dt * 3.4; walk.rotation.y -= dt * 0.8; horses.forEach((legs, h) => legs.forEach((l, i) => (l.rotation.z = Math.sin(clock * 7 + i * 1.6 + h) * 0.38))); }
    const hot = (warmth(minutes) - 60) / 152;
    heat.material.opacity = ease(heat.material.opacity, hot * 0.75, dt, 5, still);
    spirit.scale.y = 0.5 + hot * 5.6;
    bubbles.forEach((b, i) => { b.visible = hot > 0.9; b.position.y = 2.2 + ((clock * 1.6 + i * 0.37) % 3.2); });
  }
  const start = (at: number) => (jump: boolean) => { until = at; if (jump || minutes > at) minutes = at; };

  // --- The steps -------------------------------------------------------------
  const { tell, found, para, sum, row, button, onward } = kit;
  const gauge = () => kit.reading(() => `${Math.round(warmth(minutes))}°F`, () => `after ${Math.floor(minutes / 60)} h ${String(Math.round(minutes % 60)).padStart(2, "0")} min`);
  const go = (to: number, then: () => void) => { until = to; tell("Round they go.", gauge()); kit.when(() => minutes >= to, then); };
  const beats: Beat[] = [
    { shot: "whole", enter: start(0), labels: [["borer", "A blunt borer, held still", "left"], ["gun", "The cannon turns round it"]], play: () =>
      tell("Pushing a charge against a field takes effort. So does rubbing. Where does all that effort go?", para("In 1798 Count Rumford ran a cannon works in Munich. Drilling the barrels made them scorching hot, and he wanted to know where the heat was coming from."), onward("Watch it")) },
    { shot: "whole", enter: start(0), play: () =>
      tell("He used a blunt borer, so it rubs and hardly cuts. Then he put the whole thing in a box of cold water.", para("There’s no fire anywhere, just two horses walking in a circle."), gauge(), row(button("Walk for an hour", () => go(60, () =>
        found("From 60° to 107°, with no fire.", gauge(), para("The horses push, the brass rubs, and the water warms up."), row(button("Another half hour", () => go(90, () => found("142° now. That’s 35 more.", gauge(), onward("What will it be next?")))))))))) },
    { shot: "whole", enter: start(90), play: () =>
      tell("Say the same walk always makes the same heat. Then the next half hour should add another 35.", sum("142 + 35 = ", "177°F", "the last reading, plus the same again"), gauge(), row(button("Try it", () => go(120, () =>
        found("178. He was only one degree off that.", gauge(), para("The heat hasn’t started to run out. If it had been stored in the brass, there’d be less left each time."), onward("Keep going")))))) },
    { shot: "whole", enter: start(120), play: () =>
      tell("Keep the horses going and see how far it gets.", gauge(), row(button("Walk on", () => go(LAST, () =>
        found("After two and a half hours it boiled.", gauge(), para("Rumford wrote about how astonished the crowd was, to see so much cold water boil without any fire. As long as the horses kept walking, the heat kept coming."), onward("What’s it made from?")))))) },
    { shot: "whole", enter: start(LAST), play: () => {
      let push = 3, far = 2;
      const bigger = new Set<string>(), answer = el(), on = onward("So what did it change?");
      on.style.visibility = "hidden";
      const show = () => { answer.replaceChildren(sum(`${push} × ${far} = `, `${push * far} joules`, "how hard you push × how far you go")); if (bigger.size === 2) on.style.visibility = ""; };
      show();
      tell("The effort turned into heat. You can count it: how hard you push, times how far you go.", para("Pushing with 3 newtons for 2 metres uses 6 joules of energy. Double each one and see."), answer,
        row(button("Push twice as hard", () => { push = push === 3 ? 6 : 3; bigger.add("push"); show(); }, false), button("Go twice as far", () => { far = far === 2 ? 4 : 2; bigger.add("far"); show(); }, false)), on);
    } },
  ];
  const at = (x: number, y: number, z: number) => () => new THREE.Vector3(x, y, z);
  return { frame, beats, spots: { borer: at(-6.6, 4.6, 0), gun: at(1.5, 5.6, 0) } };
}
const el = () => document.createElement("div");

export const rumford: Experiment = {
  title: "Rumford, 1798",
  about: "Rumford’s cannon in 3D: two horses turn a brass barrel against a blunt borer inside a tank of water",
  shots: { whole: { eye: [-1, 17, 44], look: [4.4, 3.6, 0], aside: 0.18, phone: 1.7 } },
  build,
  recap: [
    "Two horses turned a cannon against a blunt borer, in a box of cold water. There was no fire.",
    "After an hour the water had gone from 60° to 107°F. The rubbing was making heat.",
    "The next half hour added 35. If the heat keeps coming, the one after should add 35 too: 142 + 35 = 177. It read 178.",
    "It never ran out, and after two and a half hours it boiled. So the heat wasn’t stored in the brass. It came from the horses’ effort.",
    "You can count that effort: push × distance. 3 newtons for 2 metres is 3 × 2 = 6 joules.",
    "Push twice as hard, or go twice as far, and it takes twice the energy. That’s what energy means here, and it’s what a battery will hand to charge.",
  ],
  chain: {
    line: "Effort doesn’t disappear. It turns into something else.",
    links: [
      { when: "Before", who: "Heat as a fluid", what: "Most people thought heat was a kind of liquid, stored inside things and squeezed out." },
      { when: "1798 · you are here", who: "Rumford boils water", what: "A stored liquid would run out. This didn’t, so heat had to be a kind of motion.", here: true },
      { when: "1800 · next", who: "Volta’s stack", what: "Horses hand their effort to a cannon. A battery hands its effort to charge.", link: ["Build Volta’s stack", "#volta"] },
      { when: "1840s", who: "Joule counts it", what: "James Joule measured how much heat a given amount of work makes. The unit of energy has his name." },
    ],
    sources: [["Rumford’s 1798 paper and what it showed", "https://en.wikipedia.org/wiki/An_Experimental_Enquiry_Concerning_the_Source_of_the_Heat_which_is_Excited_by_Friction"], ["his life", "https://en.wikipedia.org/wiki/Benjamin_Thompson"]],
    note: "The times and temperatures are his. The machine is drawn much smaller and simpler than the real one, and the joules came later.",
  },
};
