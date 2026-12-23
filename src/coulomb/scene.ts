import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { TOUCHING, restGap, settle, type Swing } from "./balance";

// Inches, y up. The glass case is Coulomb's 12 x 12; the tube above it is drawn 14 tall instead of 24 so it fits the
// screen, and the wire and balls are drawn thicker so you can see them. Angles start at the fixed ball, at the front.
const CASE = 6, LID = 12, TOP = 26, BALLS = 7.2, REACH = 4.6, BALL = 0.27;
const RAD = Math.PI / 180;
type V = [number, number, number];
export type Shot = "whole" | "case" | "turn" | "spread";
const SHOTS: Record<Shot, { eye: V; look: V }> = {
  whole: { eye: [20, 24, 58], look: [0, 13, 0] },
  case: { eye: [7, 15, 27], look: [0, 7.4, 0] },
  turn: { eye: [13, 28, 48], look: [0, 14.8, 0] },
  spread: { eye: [-18, 12, 27], look: [-1.5, 0, 0] },
};

export function createScene(view: HTMLElement, down: HTMLElement, still: boolean, onTurn: (turn: number) => void) {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.3;
  view.append(renderer.domElement);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#04050b");
  scene.fog = new THREE.Fog("#04050b", 130, 220);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.42;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 300);
  const above = new THREE.PerspectiveCamera(43, 1, 0.5, 60);
  above.position.set(0, 22.5, 0);
  above.up.set(0, 0, -1);
  above.lookAt(0, BALLS, 0);
  above.layers.set(1); // only the balls, the needle and the scale: the brass top would be in the way
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, enablePan: false, enableZoom: false, minPolarAngle: 0.35, maxPolarAngle: 1.52 });

  const candle = new THREE.SpotLight("#ffc98a", 2600, 0, 0.62, 0.6);
  candle.position.set(20, 40, 24);
  candle.target.position.set(0, 6, 0);
  candle.castShadow = true;
  candle.shadow.mapSize.set(2048, 2048);
  candle.shadow.bias = -0.0005;
  candle.shadow.normalBias = 0.05;
  const cool = new THREE.DirectionalLight("#7fbfff", 0.9);
  cool.position.set(-30, 20, -20);
  scene.add(candle, candle.target, cool);
  candle.layers.enable(1);
  cool.layers.enable(1);

  const metal = (color: string, roughness = 0.28) => new THREE.MeshStandardMaterial({ color, metalness: 0.95, roughness });
  const plain = (color: string, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, roughness });
  const brass = metal("#d6a146"), silver = metal("#e8edf2", 0.22), amber = plain("#a8561c", 0.3), pith = plain("#f3ead6", 0.85);
  const glass = new THREE.MeshPhysicalMaterial({ color: "#cfe6f5", transparent: true, opacity: 0.1, roughness: 0.04, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false });
  function mesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material, at: V = [0, 0, 0], shadow = true) {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(...at);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  const rod = (p: THREE.Object3D, r: number, y0: number, y1: number, m: THREE.Material, x = 0, z = 0, shadow = true, sides = 64) =>
    mesh(p, new THREE.CylinderGeometry(r, r, y1 - y0, sides), m, [x, (y0 + y1) / 2, z], shadow);
  const ring = (p: THREE.Object3D, r: number, y: number, thick: number, m: THREE.Material, shadow = true) =>
    mesh(p, new THREE.TorusGeometry(r, thick, 12, 128).rotateX(Math.PI / 2), m, [0, y, 0], shadow);
  function drawing(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    paint(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }

  // --- What stays still ------------------------------------------------------
  const balance = new THREE.Group();
  scene.add(balance);
  const grain = drawing(1024, 1024, (g) => {
    g.fillStyle = "#4a2a17";
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 420; i++) {
      const y = (i * 397) % 1024, a = 0.05 + ((i * 53) % 17) / 110;
      g.strokeStyle = i % 3 ? `rgba(18,8,3,${a})` : `rgba(160,98,54,${a * 0.6})`;
      g.lineWidth = 1 + (i % 4);
      g.beginPath();
      g.moveTo(0, y);
      g.bezierCurveTo(340, y + (i % 23) - 11, 680, y - (i % 19) + 9, 1024, y + (i % 7));
      g.stroke();
    }
  });
  const wood = new THREE.MeshStandardMaterial({ map: grain, roughness: 0.5 });
  // The table fades into the dark, so it has no edge.
  const fade = drawing(512, 512, (g) => {
    const r = g.createRadialGradient(256, 256, 60, 256, 256, 256);
    r.addColorStop(0, "#fff");
    r.addColorStop(1, "#000");
    g.fillStyle = r;
    g.fillRect(0, 0, 512, 512);
  });
  mesh(balance, new THREE.CircleGeometry(34, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: grain, alphaMap: fade, transparent: true, color: "#8a7a6c", roughness: 0.7 }), [0, -1.5, 0], false);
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
  const dial = drawing(512, 512, (g) => {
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
  const face = new THREE.MeshStandardMaterial({ map: dial, metalness: 0.7, roughness: 0.35 });
  const plate = mesh(head, new THREE.CylinderGeometry(2.1, 2.1, 0.28, 96), [brass, face, brass] as unknown as THREE.Material, [0, 0.14, 0]);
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
  const halo = drawing(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, "rgba(160,220,255,.95)");
    r.addColorStop(0.3, "rgba(73,172,233,.42)");
    r.addColorStop(1, "rgba(73,172,233,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  const glows = [fixed, hanging].map((ball) => {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(2.3);
    s.layers.enable(1);
    ball.add(s);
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
  const sourceGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  sourceGlow.scale.setScalar(5);
  mesh(spread, new THREE.SphereGeometry(0.5, 40, 24), pith, [SOURCE, 0, 0], false).add(sourceGlow);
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
  let turn = 0, shownTurn = 0, charge = 0, charged = false, touch = 0, live = false, fly = 0, arcFor = -1;
  let shot: Shot = "whole";
  const eye = new THREE.Vector3(), look = new THREE.Vector3();
  const narrow = () => view.clientWidth <= 820;

  function resize() {
    const w = view.clientWidth, h = view.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Words sit on the left on a wide screen and underneath on a phone, so the balance moves out of their way.
    if (narrow()) camera.setViewOffset(w, h, 0, h * 0.2, w, h);
    else camera.setViewOffset(w, h, -w * 0.09, 0, w, h);
    aim(true);
  }
  function aim(jump: boolean) {
    const s = SHOTS[shot];
    look.set(...s.look);
    const back = narrow() ? (shot === "spread" ? Math.max(1, 1.45 / camera.aspect) : shot === "case" ? 1.75 : 1.65) : 1;
    eye.set(...s.eye).sub(look).multiplyScalar(back).add(look);
    if (jump || still) { camera.position.copy(eye); controls.target.copy(look); fly = 0; } else fly = 1;
  }
  controls.addEventListener("start", () => (fly = 0));

  // Drag the brass top itself, as well as the slider.
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let held: { x: number; turn: number } | null = null;
  const over = (e: PointerEvent) => {
    const box = renderer.domElement.getBoundingClientRect();
    mouse.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2);
    ray.setFromCamera(mouse, camera);
    return live && ray.intersectObjects([plate, knob, grip, pointer]).length > 0;
  };
  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (!over(e)) return;
    controls.enabled = false;
    held = { x: e.clientX, turn };
    renderer.domElement.setPointerCapture(e.pointerId);
  }, { capture: true });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (held && live) onTurn(held.turn + (held.x - e.clientX) * 1.6);
    else renderer.domElement.style.cursor = over(e) ? "ew-resize" : "";
  });
  const drop = () => { held = null; controls.enabled = true; };
  renderer.domElement.addEventListener("pointerup", drop);
  renderer.domElement.addEventListener("pointercancel", drop);

  const spot = new THREE.Vector3();
  function frame(dt: number) {
    if (touch > 0) {
      touch = Math.max(0, touch - dt / 1.5);
      const away = Math.abs(touch - 0.45) / 0.55;
      pin.visible = touch > 0;
      pin.position.set(0.23, BALLS, REACH + 0.42 + away ** 2 * 9);
      if (touch < 0.45) charged = true;
    }
    charge += ((charged ? 1 : 0) - charge) * (still ? 1 : 1 - Math.exp(-dt * 7));
    glows.forEach((g) => (g.material.opacity = charge * 0.8));
    shownTurn += (turn - shownTurn) * (still ? 1 : 1 - Math.exp(-dt * 9));
    swing = still ? { gap: charged ? restGap(turn) : TOUCHING, speed: 0 } : settle(swing, shownTurn, charged, dt);
    needle.rotation.y = swing.gap * RAD;
    head.rotation.y = -shownTurn * RAD;
    wind(swing.gap, -shownTurn);
    arc.visible = charged;
    if (charged && Math.abs(swing.gap - arcFor) > 0.05) {
      arcFor = swing.gap;
      arc.geometry.dispose();
      // A torus arc starts at +x and runs towards -z once laid flat, so turn it to start at the hanging ball's side.
      arc.geometry = new THREE.TorusGeometry(REACH, 0.055, 8, 64, swing.gap * RAD).rotateX(-Math.PI / 2).rotateY(-Math.PI / 2 );
    }
    balance.visible = shot !== "spread";
    spread.visible = shot === "spread";
    if (fly) {
      const k = 1 - Math.exp(-dt * 3.2);
      camera.position.lerp(eye, k);
      controls.target.lerp(look, k);
      if (camera.position.distanceTo(eye) < 0.05) fly = 0;
    }
    controls.update();
    const w = view.clientWidth, h = view.clientHeight;
    renderer.setViewport(0, 0, w, h);
    renderer.setScissorTest(false);
    renderer.render(scene, camera);
    if (!down.hidden) {
      const x = down.offsetLeft + 1, y = h - down.offsetTop - down.offsetHeight + 1, side = down.clientWidth;
      renderer.setViewport(x, y, side, side);
      renderer.setScissor(x, y, side, side);
      renderer.setScissorTest(true);
      renderer.render(scene, above);
      renderer.setScissorTest(false);
    }
  }
  new ResizeObserver(resize).observe(view);
  resize();

  return {
    frame, showWall,
    get gap() { return swing.gap; },
    get calm() { return Math.abs(swing.speed) < 1.2 && Math.abs(turn - shownTurn) < 0.5; },
    get charged() { return charged; },
    turnTo(value: number) { turn = value; },
    /** Lets the brass top be dragged. */
    hold(on: boolean) { live = on; if (!on) drop(); },
    charge() { if (still) charged = true; else touch = 1; },
    /** Puts the balance straight into a state, for coming back to the page. */
    set(on: boolean, value: number) { charged = on; charge = on ? 1 : 0; touch = 0; pin.visible = false; turn = shownTurn = value; swing = { gap: on ? restGap(value) : TOUCHING, speed: 0 }; },
    look(next: Shot, jump = false) { const cut = jump || (shot === "spread") !== (next === "spread"); shot = next; aim(cut); },
    /** Where a point on the balance is on the screen. */
    place(at: "wire" | "neck" | "fixed" | "hanging" | "top" | "scale") {
      if (at === "hanging") hanging.getWorldPosition(spot);
      else spot.set(...({ wire: [0, 18, 0], neck: [0, TOP - 2.6, 0], fixed: [0, BALLS, REACH], top: [0, TOP + 1, 0], scale: [CASE, BALLS - 1.6, 0] } as Record<string, V>)[at]);
      spot.project(camera);
      return { x: (spot.x * 0.5 + 0.5) * view.clientWidth, y: (-spot.y * 0.5 + 0.5) * view.clientHeight };
    },
  };
}
