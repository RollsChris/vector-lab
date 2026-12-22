import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { STLLoader } from "three/addons/loaders/STLLoader.js";
import { ARM, BRACKET, POCKET_FLOOR, SCREW_RADIUS, SERVO, SWEEP, caseTop, screwFit } from "./fit";

type V = [number, number, number];
interface Stage { name: string; title: string; text: string[]; eye: V; look: V; labels: [string, V][]; ghost?: boolean }

const KEY = "ink.radar3d.v1";
const STAGES: Stage[] = [
  { name: "Servo", title: "Drop the servo into the stand", eye: [150, -150, 66], look: [0, 0, -30],
    text: ["Set the servo to its middle position first, so the sensor ends up facing forward. Then turn the supply off and unplug the USB.", "Feed the servo’s plug down through the pocket and out of the little window. Then lower the servo in until its two ears rest on top.", "Fill the tray with coins or nuts. The weight stops it tipping or walking about."],
    labels: [["Shaft", [0, 0, -1]], ["Ears rest on the stand", [-19, -6, -12]], ["Plug comes out here", [12, 0, -26]], ["Weights go in the tray", [18, -30, -50]]] },
  { name: "Arm", title: "Push the arm on and screw it down", eye: [78, -78, 66], look: [0, 0, -10],
    text: ["Use the flat, two-ended arm. Push it straight down onto the shaft, running front to back.", "The smallest screw goes through the middle, into the shaft."],
    labels: [["Middle screw", [0, 0, 3]], ["Flat arm", [13, 0, 1]]] },
  { name: "Bracket", title: "Sit the bracket on the arm", eye: [-98, -90, 66], look: [2, 0, 4],
    text: ["The arm drops into the groove under the bracket’s foot. The groove stops the bracket twisting.", "The tall plate goes at the front. You can still reach the middle screw through the big hole."],
    labels: [["Groove, over the arm", [-16, 0, 0]], ["Tall plate, at the front", [19, 14, 34]]] },
  { name: "Two screws", title: "Screw the bracket to the arm", eye: [-58, -70, 44], look: [0, 0, 1], ghost: true,
    text: ["This is what holds it on. Two small pointed screws go down through the slots and bite into the holes in the arm.", "Use the outermost holes you can see. Stop when each screw is snug: the arm is soft plastic.", "Do both before the sensor goes in, because it gets in the way of the front one."],
    labels: [["Front screw", [12, 0, 5]], ["Back screw", [-12, 0, 5]]] },
  { name: "Sensor", title: "Push the sensor in from behind", eye: [-178, -138, 104], look: [0, 0, 2],
    text: ["The two silver cans go through the two holes and grip there. No screws or glue.", "Keep the pins at the top, so the wires stay clear of the foot. Push on the edges of the board, not on the parts."],
    labels: [["Pins at the top", [12, 0, 41]], ["Cans go through the plate", [23, 13, 30]]] },
  { name: "Sweep", title: "Watch it sweep", eye: [196, -158, 122], look: [0, 0, -4],
    text: ["Everything above the shaft turns together. The servo and the stand stay still.", "The wires need enough slack to reach both ends. The blue cone is roughly what the sensor can see."],
    labels: [] },
];

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const view = $("view");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}") as { stage?: number; length?: number; out?: number };

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
view.prepend(renderer.domElement);
const scene = new THREE.Scene();
scene.background = new THREE.Color("#05070d");
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.55;
const camera = new THREE.PerspectiveCamera(34, 1, 1, 900);
camera.up.set(0, 0, 1);
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.enablePan = false;
renderer.domElement.style.touchAction = "pan-y"; // a finger moving up or down still scrolls the page
controls.minDistance = 45;
controls.maxDistance = 420;
// The page still scrolls over the model: only Ctrl + wheel (which is also a trackpad pinch) zooms.
view.addEventListener("wheel", (e) => { if (!e.ctrlKey) e.stopPropagation(); }, { capture: true });
const sun = new THREE.DirectionalLight("#ffffff", 2.4);
sun.position.set(60, -70, 130);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.35;
sun.shadow.bias = -0.0004;
Object.assign(sun.shadow.camera, { left: -110, right: 110, top: 110, bottom: -110 });
scene.add(sun);

const paint = (color: string, more: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...more });
const blue = paint("#2368c4", { roughness: 0.35 });
const white = paint("#f1f3f5");
const steel = paint("#c9d2da", { metalness: 0.9, roughness: 0.3 });
const orange = paint("#f29a4a", { side: THREE.DoubleSide });
const pcb = paint("#1f5fae");
const black = paint("#15191f");

function add(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, at: V) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}
const box = (p: THREE.Object3D, x: [number, number], y: [number, number], z: [number, number], m: THREE.Material) =>
  add(p, new THREE.BoxGeometry(x[1] - x[0], y[1] - y[0], z[1] - z[0]), m, [(x[0] + x[1]) / 2, (y[0] + y[1]) / 2, (z[0] + z[1]) / 2]);
/** Upright cylinder from z0 to z1. */
const post = (p: THREE.Object3D, x: number, y: number, r: number, z0: number, z1: number, m: THREE.Material, tip = r) =>
  add(p, new THREE.CylinderGeometry(r, tip, z1 - z0, 40).rotateX(Math.PI / 2), m, [x, y, (z0 + z1) / 2]);

// --- What stays still: the stand and the servo -------------------------------
const bottom = caseTop - 22.7;
const table = bottom - POCKET_FLOOR;
const coin = [paint("#b8793e", { metalness: 0.7, roughness: 0.4 }), paint("#c4c8cc", { metalness: 0.8, roughness: 0.35 })];
for (const [i, [x, y]] of ([[-36, -26], [-14, -25], [9, -26], [32, -25], [36, -3], [33, 22], [10, 26], [-13, 25], [-36, 24], [-36, 0]] as [number, number][]).entries()) {
  post(scene, x, y, 9.5, table + 3.05, table + 5, coin[i % 2]);
  post(scene, x + (i % 3) - 1, y + (i % 2), 9.5, table + 5.05, table + 7, coin[(i + 1) % 2]);
}
const servo = new THREE.Group();
scene.add(servo);
const back = -SERVO.back, front = SERVO.front, half = SERVO.halfWidth, bossTop = caseTop + SERVO.bossHeight;
box(servo, [back, front], [-half, half], [bottom, caseTop], blue);
box(servo, [back - 4.7, front + 4.7], [-half, half], [bottom + 15.9, bottom + 18.4], blue);
box(servo, [back - 0.05, front + 0.05], [-half - 0.05, half + 0.05], [bottom + 4.4, bottom + 4.7], black);
box(servo, [-12, 1], [-half - 0.1, half + 0.1], [bottom + 6.5, bottom + 14], paint("#dfe8f2"));
post(servo, 0, 0, SERVO.bossRadius, caseTop, bossTop, blue);
post(servo, -(SERVO.bumpTo - SERVO.bumpRadius), 0, SERVO.bumpRadius, caseTop, bossTop, blue);
post(servo, 0, 0, 2.4, bossTop, bossTop + 3.2, white);
const cable = new THREE.CatmullRomCurve3([[front, 0, bottom + 3], [15, 0, bottom + 2.5], [24, 3, bottom - 8], [36, 9, table + 14], [51, 14, table + 13], [64, 17, table + 2]].map((p) => new THREE.Vector3(...(p as V))));
["#6b3f22", "#d83a3a", "#f08a24"].forEach((c, i) => add(servo, new THREE.TubeGeometry(cable, 30, 0.6, 8), paint(c), [0, (i - 1) * 1.25, 0]));

// --- What turns ------------------------------------------------------------
const turn = new THREE.Group();
scene.add(turn);
/** A part that arrives in one stage, sliding in from an offset. */
const parts: { group: THREE.Group; stage: number; from: V; t: number }[] = [];
function part(stage: number, from: V, parent: THREE.Object3D = turn, group = new THREE.Group()) {
  parent.add(group);
  parts.push({ group, stage, from, t: 0 });
  return group;
}
part(0, [0, 0, 48], scene, servo);
const armTop = BRACKET.grooveDepth, armUnder = armTop - ARM.thickness;
const HOLES = [6, 8, 10, 12, 14];
const arm = part(1, [0, 0, 26]);
{
  const w = ARM.width / 2, end = ARM.half - w;
  const shape = new THREE.Shape();
  shape.absarc(end, 0, w, -Math.PI / 2, Math.PI / 2, false);
  shape.absarc(-end, 0, w, Math.PI / 2, Math.PI * 1.5, false);
  for (const h of HOLES) for (const s of [h, -h]) shape.holes.push(new THREE.Path().absarc(s, 0, 0.55, 0, Math.PI * 2, true) as THREE.Path);
  add(arm, new THREE.ExtrudeGeometry(shape, { depth: ARM.thickness, bevelEnabled: false, curveSegments: 20 }), white, [0, 0, armUnder]);
  post(arm, 0, 0, ARM.hub, bossTop + 0.2, armTop, white);
}
const middle = part(1, [0, 0, 44]);
post(middle, 0, 0, 1.9, armTop, armTop + 1.2, steel);
box(middle, [-1.3, 1.3], [-0.25, 0.25], [armTop + 1.15, armTop + 1.25], black);
box(middle, [-0.25, 0.25], [-1.3, 1.3], [armTop + 1.15, armTop + 1.25], black);

const bracket = part(2, [0, 0, 34]);
const loader = new STLLoader();
const stand = loader.loadAsync("/electronics/radar-stand.stl").then((g) => add(scene, g, paint("#4b6a8a"), [0, 0, table]));
const ready = loader.loadAsync("/electronics/radar-bracket.stl").then((g) => {
  // The file lies on its front face for printing. Stand it back up: x = 21 - z, y = y, z = x.
  g.applyMatrix4(new THREE.Matrix4().set(0, 0, -1, 21, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1));
  add(bracket, g, orange, [0, 0, 0]);
});

const screws = part(3, [0, 0, 30]);
const sensor = part(4, [-34, 0, 0]);
box(sensor, [11.9, 13.5], [-22.5, 22.5], [11.9, 32.1], pcb);
for (const y of [-13, 13]) {
  const can = new THREE.Mesh(new THREE.CylinderGeometry(7.95, 7.95, 12, 48).rotateZ(Math.PI / 2), steel);
  can.position.set(19.5, y, 22);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.4, 0.3, 48).rotateZ(Math.PI / 2), black);
  mesh.position.set(25.5, y, 22);
  can.castShadow = true;
  sensor.add(can, mesh);
}
box(sensor, [13.5, 17], [-5, 5], [12.6, 16.4], steel);
for (const [y, z] of [[-14, 21], [0, 20], [13, 22]]) box(sensor, [10.2, 11.9], [y - 3, y + 3], [z - 2, z + 2], black);
box(sensor, [9.4, 11.9], [-5.1, 5.1], [29, 31.5], black);
const PINS = [-3.81, -1.27, 1.27, 3.81];
for (const y of PINS) { box(sensor, [10.3, 10.9], [y - 0.3, y + 0.3], [31, 40], steel); box(sensor, [9.4, 11.8], [y - 1.15, y + 1.15], [34, 48], black); }

const wires = ["#ff5d5d", "#ffd84d", "#5fe08a", "#8b9bad"].map((c) => {
  const mesh = new THREE.Mesh(new THREE.BufferGeometry(), paint(c));
  mesh.castShadow = true;
  scene.add(mesh);
  return mesh;
});
const cone = new THREE.Mesh(new THREE.ConeGeometry(15, 110, 48, 1, true).rotateZ(Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#49ace9", transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
cone.position.set(26 + 55, 0, 22);
turn.add(cone);

// --- State -----------------------------------------------------------------
let stage = Math.min(Math.max(saved.stage ?? 0, 0), STAGES.length - 1);
let angle = 90, heading = 1, playing = !still, wait = 0;
let fly = 0;
const eye = new THREE.Vector3(), look = new THREE.Vector3();
const length = $<HTMLInputElement>("length"), out = $<HTMLInputElement>("out"), ghost = $<HTMLInputElement>("ghost"), dial = $<HTMLInputElement>("angle");
if (saved.length) length.value = String(saved.length);
if (saved.out) out.value = String(saved.out);
const save = () => localStorage.setItem(KEY, JSON.stringify({ stage, length: +length.value, out: +out.value }));

STAGES.forEach((s, i) => {
  const li = document.createElement("li"), b = document.createElement("button");
  b.textContent = `${i + 1} ${s.name}`;
  b.onclick = () => go(i);
  li.append(b);
  $("steps").append(li);
});

function setGhost(on: boolean) {
  ghost.checked = on;
  orange.transparent = on;
  orange.opacity = on ? 0.32 : 1;
  orange.depthWrite = !on;
  orange.needsUpdate = true;
}
function go(next: number, jump = false) {
  stage = Math.min(Math.max(next, 0), STAGES.length - 1);
  const s = STAGES[stage];
  $("count").textContent = `Step ${stage + 1} of ${STAGES.length}`;
  $("title").textContent = s.title;
  $("text").replaceChildren(...s.text.map((t) => Object.assign(document.createElement("p"), { textContent: t })));
  $("steps").querySelectorAll("button").forEach((b, i) => (i === stage ? b.setAttribute("aria-current", "step") : b.removeAttribute("aria-current")));
  $<HTMLButtonElement>("back").disabled = stage === 0;
  $<HTMLButtonElement>("next").disabled = stage === STAGES.length - 1;
  $("sweeping").hidden = stage !== STAGES.length - 1;
  $("labels").replaceChildren(...s.labels.map(([t]) => Object.assign(document.createElement("span"), { textContent: t })));
  setGhost(!!s.ghost);
  cone.visible = stage === STAGES.length - 1;
  if (!cone.visible) angle = 90;
  for (const p of parts) if (jump || still) p.t = p.stage <= stage ? 1 : 0; else if (p.stage === stage) p.t = 0;
  look.set(...s.look);
  // A tall, narrow view needs the camera further back to fit the same width.
  eye.set(...s.eye).sub(look).multiplyScalar(Math.max(1, 1.15 / camera.aspect)).add(look);
  if (jump || still) { camera.position.copy(eye); controls.target.copy(look); fly = 0; } else fly = 1;
  save();
}
controls.addEventListener("start", () => (fly = 0));

function drawScrews() {
  const L = +length.value, r = +out.value;
  $("lengthNow").textContent = `${L} mm`;
  $("outNow").textContent = `${r} mm`;
  const fit = screwFit(L, r), says = $("says"), mm = (n: number) => `${n.toFixed(1)} mm`;
  says.className = fit.kind;
  says.textContent = fit.kind === "short" ? `Too short. It has to go through ${mm(L - fit.poke)} of plastic to hold properly.`
    : fit.kind === "clear" ? `Clear. The tip sticks out ${mm(fit.poke)} under the arm${Number.isFinite(fit.gap) ? ` and misses the servo by ${mm(fit.gap)}` : ""}.`
    : `Too long here. The tip would catch ${fit.on} as the arm turns. Use a shorter screw${r < 10 ? " or a hole further out" : ""}.`;
  screws.children.slice().forEach((c) => { (c as THREE.Mesh).geometry.dispose(); screws.remove(c); });
  const metal = fit.kind === "hits" ? paint("#ff5a5a", { metalness: 0.5, roughness: 0.35 }) : steel;
  for (const x of [r, -r]) {
    const top = BRACKET.footTop, point = Math.min(2, L / 2);
    post(screws, x, 0, 1.9, top, top + 1.3, metal);
    box(screws, [x - 1.3, x + 1.3], [-0.25, 0.25], [top + 1.25, top + 1.35], black);
    box(screws, [x - 0.25, x + 0.25], [-1.3, 1.3], [top + 1.25, top + 1.35], black);
    post(screws, x, 0, SCREW_RADIUS * 0.75, top - L + point, top, metal);
    post(screws, x, 0, SCREW_RADIUS * 0.75, top - L, top - L + point, metal, 0.05);
    for (let z = top - 0.6; z > top - L + point; z -= 0.8) add(screws, new THREE.TorusGeometry(SCREW_RADIUS * 0.8, 0.2, 6, 24), metal, [x, 0, z]);
  }
}
length.oninput = out.oninput = () => { drawScrews(); save(); };
ghost.onchange = () => setGhost(ghost.checked);
$("back").onclick = () => go(stage - 1);
$("next").onclick = () => go(stage + 1);
const showPlay = () => ($("play").textContent = playing ? "Pause" : "Play");
$("play").onclick = () => { playing = !playing; showPlay(); };
dial.oninput = () => { angle = +dial.value; playing = false; showPlay(); };

const wireAt = new THREE.Vector3();
let wiredFor = "";
function drawWires(slide: number) {
  const shown = stage >= 4 && slide > 0.98;
  wires.forEach((w) => (w.visible = shown));
  const key = `${shown}|${turn.rotation.z.toFixed(3)}`;
  if (!shown || key === wiredFor) return;
  wiredFor = key;
  turn.updateMatrixWorld();
  wires.forEach((w, i) => {
    const at = (x: number, y: number, z: number) => turn.localToWorld(wireAt.set(x, y, z)).clone();
    const y = PINS[i];
    const curve = new THREE.CatmullRomCurve3([at(10.6, y, 47), at(9, y, 58), at(-8, y * 1.1, 64), new THREE.Vector3(-38, y * 1.3 + 3, 34), new THREE.Vector3(-46, y * 1.3 + 2, -8), new THREE.Vector3(-48.5, y * 1.3, table + 13.2), new THREE.Vector3(-58, y * 1.3, table + 4), new THREE.Vector3(-70, y * 1.3, table + 1)]);
    w.geometry.dispose();
    w.geometry = new THREE.TubeGeometry(curve, 48, 0.75, 8);
  });
}

function resize() {
  const { clientWidth: w, clientHeight: h } = view;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(view);

const spot = new THREE.Vector3();
let last = performance.now();
function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  if (stage === STAGES.length - 1 && playing) {
    // The same steps as the sketch: 4 degrees, then about 90 ms to move and listen.
    wait += dt;
    if (wait > 0.09) {
      wait = 0;
      angle += SWEEP.step * heading;
      if (angle >= SWEEP.to || angle <= SWEEP.from) { angle = Math.min(Math.max(angle, SWEEP.from), SWEEP.to); heading = angle >= SWEEP.to ? -1 : 1; }
    }
  }
  dial.value = String(angle);
  $("angleNow").textContent = `${Math.round(angle)}°`;
  const goal = ((angle - 90) * Math.PI) / 180;
  turn.rotation.z += (goal - turn.rotation.z) * (still ? 1 : 1 - Math.exp(-dt * 22));
  for (const p of parts) {
    p.group.visible = p.stage <= stage;
    if (p.group.visible) p.t = Math.min(1, p.t + (p.stage < stage ? 1 : dt / 1.3));
    const away = (1 - p.t) ** 3;
    p.group.position.set(p.from[0] * away, p.from[1] * away, p.from[2] * away);
  }
  drawWires(parts[parts.length - 1].t);
  if (fly) {
    const k = 1 - Math.exp(-dt * 4);
    camera.position.lerp(eye, k);
    controls.target.lerp(look, k);
    if (camera.position.distanceTo(eye) < 0.3) fly = 0;
  }
  controls.update();
  renderer.render(scene, camera);
  [...$("labels").children].forEach((el, i) => {
    spot.set(...STAGES[stage].labels[i][1]).project(camera);
    const label = el as HTMLElement, w = view.clientWidth, h = view.clientHeight;
    const x = Math.min(Math.max((spot.x * 0.5 + 0.5) * w + 10, 6), w - label.offsetWidth - 6);
    label.style.transform = `translate(${x}px, ${(-spot.y * 0.5 + 0.5) * h - 12}px)`;
  });
  requestAnimationFrame(frame);
}
resize();
drawScrews();
showPlay();
go(stage, true);
void Promise.all([ready, stand]).then(() => { view.dataset.ready = "true"; });
requestAnimationFrame(frame);
