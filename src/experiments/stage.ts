import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/** The room every experiment stands in: the light, the table, the camera, and the materials things are made of. */
export type V = [number, number, number];
/** Where the camera stands. `aside` is how far right of the words the scene sits, as a share of the width. `phone` is how many times further back it goes on a narrow screen. */
export interface Shot { eye: V; look: V; phone?: number; aside?: number }
/** An experiment's own moving parts. */
export interface Rig {
  frame(dt: number): void;
  /** Points a label can stick to, in the scene. */
  spots: Record<string, () => THREE.Vector3>;
  /** A second camera, for the small "looking down" picture. */
  inset?: THREE.Camera;
}
export type Stage = ReturnType<typeof createStage>;

export function createStage(view: HTMLElement, insetBox: HTMLElement, still: boolean) {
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
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, enablePan: false, enableZoom: false, minPolarAngle: 0.2, maxPolarAngle: 1.52 });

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

  // --- Making things ---------------------------------------------------------
  const metal = (color: string, roughness = 0.28) => new THREE.MeshStandardMaterial({ color, metalness: 0.95, roughness });
  const plain = (color: string, roughness = 0.6) => new THREE.MeshStandardMaterial({ color, roughness });
  function drawing(w: number, h: number, paint: (g: CanvasRenderingContext2D) => void) {
    const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
    paint(c.getContext("2d")!);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }
  function mesh(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material | THREE.Material[], at: V = [0, 0, 0], shadow = true) {
    const m = new THREE.Mesh(geometry, material as THREE.Material);
    m.position.set(...at);
    m.castShadow = shadow;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  }
  /** Upright cylinder from y0 to y1. */
  const rod = (p: THREE.Object3D, r: number, y0: number, y1: number, m: THREE.Material, x = 0, z = 0, shadow = true, sides = 64) =>
    mesh(p, new THREE.CylinderGeometry(r, r, y1 - y0, sides), m, [x, (y0 + y1) / 2, z], shadow);
  const ring = (p: THREE.Object3D, r: number, y: number, thick: number, m: THREE.Material, shadow = true) =>
    mesh(p, new THREE.TorusGeometry(r, thick, 12, 128).rotateX(Math.PI / 2), m, [0, y, 0], shadow);
  const box = (p: THREE.Object3D, size: V, m: THREE.Material, at: V) => mesh(p, new THREE.BoxGeometry(...size), m, at);
  /** A round cord or wire through the points given. */
  const cord = (p: THREE.Object3D, points: V[], r: number, m: THREE.Material, bend = 0.5) =>
    mesh(p, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)), false, "catmullrom", bend), points.length * 24, r, 12), m);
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
  const halo = drawing(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 4, 64, 64, 64);
    r.addColorStop(0, "rgba(160,220,255,.95)");
    r.addColorStop(0.3, "rgba(73,172,233,.42)");
    r.addColorStop(1, "rgba(73,172,233,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
  });
  function glow(parent: THREE.Object3D, size: number, opacity = 0, color = "#ffffff") {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, color, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(size);
    parent.add(s);
    return s;
  }
  const wood = new THREE.MeshStandardMaterial({ map: grain, roughness: 0.5 });
  const looks = {
    brass: metal("#d6a146"), silver: metal("#e8edf2", 0.22), copper: metal("#c9713f", 0.3), iron: metal("#6d7680", 0.4),
    amber: plain("#a8561c", 0.3), pith: plain("#f3ead6", 0.85), paper: plain("#e9dcbd", 0.9), wood,
    glass: new THREE.MeshPhysicalMaterial({ color: "#cfe6f5", transparent: true, opacity: 0.1, roughness: 0.04, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }),
    blue: new THREE.MeshStandardMaterial({ color: "#49ace9", emissive: "#1c7fc4", emissiveIntensity: 0.9 }),
  };
  /** A table that fades into the dark, so it has no edge. */
  function table(p: THREE.Object3D, y: number, r = 34) {
    const fade = drawing(512, 512, (g) => {
      const shade = g.createRadialGradient(256, 256, 60, 256, 256, 256);
      shade.addColorStop(0, "#fff");
      shade.addColorStop(1, "#000");
      g.fillStyle = shade;
      g.fillRect(0, 0, 512, 512);
    });
    return mesh(p, new THREE.CircleGeometry(r, 96).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: grain, alphaMap: fade, transparent: true, color: "#8a7a6c", roughness: 0.7 }), [0, y, 0], false);
  }

  /** Beads that run along a wire, to show something is moving in it. */
  function flow(p: THREE.Object3D, points: V[], count: number, size = 0.13, bend = 0.05) {
    const curve = new THREE.CatmullRomCurve3(points.map((q) => new THREE.Vector3(...q)), false, "catmullrom", bend);
    const dots = Array.from({ length: count }, () => mesh(p, new THREE.SphereGeometry(size, 12, 8), looks.blue, [0, 0, 0], false));
    let at = 0;
    return (dt: number, speed: number) => {
      at = (((at + dt * speed) % 1) + 1) % 1;
      dots.forEach((d, i) => { d.visible = Math.abs(speed) > 1e-4; d.position.copy(curve.getPointAt((at + i / count) % 1)); });
    };
  }
  /** A magnetic needle, red at the north end, lying along -z. */
  function needle(p: THREE.Object3D, length: number, width: number) {
    const g = new THREE.Group(), half = length / 2;
    p.add(g);
    for (const [dir, m] of [[-1, plain("#c8362c", 0.35)], [1, looks.silver]] as [number, THREE.Material][]) {
      const shape = new THREE.Shape([new THREE.Vector2(-width / 2, 0), new THREE.Vector2(width / 2, 0), new THREE.Vector2(0, half)]);
      const m3 = mesh(g, new THREE.ExtrudeGeometry(shape, { depth: 0.1, bevelEnabled: false }).rotateX(-Math.PI / 2), m);
      if (dir === 1) m3.rotation.y = Math.PI;
    }
    rod(g, width * 0.28, -0.05, 0.22, looks.brass);
    return g;
  }

  // --- The camera ------------------------------------------------------------
  let shots: Record<string, Shot> = {}, shot = "", fly = 0, rig: Rig | null = null;
  const eye = new THREE.Vector3(), look = new THREE.Vector3(), spot = new THREE.Vector3();
  const narrow = () => view.clientWidth <= 820;
  function resize() {
    const w = view.clientWidth, h = view.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // Words sit on the left on a wide screen and underneath on a phone, so the experiment moves out of their way.
    if (shot) aim(true);
  }
  function aim(jump: boolean) {
    const s = shots[shot], w = view.clientWidth, h = view.clientHeight;
    if (narrow()) camera.setViewOffset(w, h, 0, h * 0.2, w, h);
    else camera.setViewOffset(w, h, -w * (s.aside ?? 0.09), 0, w, h);
    look.set(...s.look);
    eye.set(...s.eye).sub(look).multiplyScalar(narrow() ? (s.phone ?? 1.65) : Math.max(1, 1.6 / camera.aspect)).add(look);
    if (jump || still) { camera.position.copy(eye); controls.target.copy(look); fly = 0; } else fly = 1;
  }
  controls.addEventListener("start", () => (fly = 0));

  // --- Dragging a part of the experiment -------------------------------------
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  let handle: { parts: THREE.Object3D[]; live: () => boolean; read: () => number; move: (value: number) => void; perPixel: number } | null = null;
  let held: { x: number; from: number } | null = null;
  const over = (e: PointerEvent) => {
    if (!handle?.live()) return false;
    const b = renderer.domElement.getBoundingClientRect();
    mouse.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
    ray.setFromCamera(mouse, camera);
    return ray.intersectObjects(handle.parts).length > 0;
  };
  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (!over(e)) return;
    controls.enabled = false;
    held = { x: e.clientX, from: handle!.read() };
    renderer.domElement.setPointerCapture(e.pointerId);
  }, { capture: true });
  renderer.domElement.addEventListener("pointermove", (e) => {
    if (held && handle?.live()) handle.move(held.from + (e.clientX - held.x) * handle.perPixel);
    else renderer.domElement.style.cursor = over(e) ? "ew-resize" : "";
  });
  const drop = () => { held = null; controls.enabled = true; };
  renderer.domElement.addEventListener("pointerup", drop);
  renderer.domElement.addEventListener("pointercancel", drop);

  new ResizeObserver(resize).observe(view);
  resize();

  return {
    THREE, scene, still, looks, metal, plain, drawing, mesh, rod, ring, box, cord, glow, table, flow, needle,
    get shot() { return shot; },
    use(next: Rig, views: Record<string, Shot>) { rig = next; shots = views; },
    /** Lets one part be dragged left and right, as well as moved with a slider. */
    handle(next: NonNullable<typeof handle>) { handle = next; },
    look(next: string, jump = false) { shot = next; aim(jump); },
    /** Where a named point is on the screen. */
    place(name: string) {
      spot.copy(rig!.spots[name]()).project(camera);
      return { x: (spot.x * 0.5 + 0.5) * view.clientWidth, y: (-spot.y * 0.5 + 0.5) * view.clientHeight };
    },
    frame(dt: number) {
      rig!.frame(dt);
      if (fly) {
        const k = 1 - Math.exp(-dt * 3.2);
        camera.position.lerp(eye, k);
        controls.target.lerp(look, k);
        if (camera.position.distanceTo(eye) < 0.05) fly = 0;
      }
      controls.update();
      renderer.setViewport(0, 0, view.clientWidth, view.clientHeight);
      renderer.setScissorTest(false);
      renderer.render(scene, camera);
      if (rig!.inset && !insetBox.hidden) {
        const x = insetBox.offsetLeft + 1, y = view.clientHeight - insetBox.offsetTop - insetBox.offsetHeight + 1, side = insetBox.clientWidth;
        renderer.setViewport(x, y, side, side);
        renderer.setScissor(x, y, side, side);
        renderer.setScissorTest(true);
        renderer.render(scene, rig!.inset);
        renderer.setScissorTest(false);
      }
    },
  };
}
/** Eases a value towards a goal, or jumps there when motion is turned off. */
export const ease = (from: number, to: number, dt: number, rate: number, still: boolean) => (still ? to : from + (to - from) * (1 - Math.exp(-dt * rate)));
