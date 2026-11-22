import * as THREE from "three";
import type { Viewport } from "./Viewport";

/**
 * Let the user drag a set of handle objects across the z=0 plane (for flat 2D lessons
 * viewed head-on). Orbit controls are paused while a handle is held so the camera doesn't
 * fight the drag. `onDrag(index, point)` receives the handle's index and the raw plane
 * point; the caller decides any constraint (e.g. snap onto a circle). Returns a disposer.
 */
export function createDragControls(
  viewport: Viewport,
  handles: THREE.Object3D[],
  onDrag: (index: number, point: THREE.Vector3) => void,
): () => void {
  const dom = viewport.renderer.domElement;
  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const hit = new THREE.Vector3();
  let active = -1;

  const toNdc = (e: PointerEvent): void => {
    const rect = dom.getBoundingClientRect();
    ndc.set(
      ((e.clientX - rect.left) / rect.width) * 2 - 1,
      -(((e.clientY - rect.top) / rect.height) * 2 - 1),
    );
  };

  const onDown = (e: PointerEvent): void => {
    toNdc(e);
    raycaster.setFromCamera(ndc, viewport.camera);
    const hits = raycaster.intersectObjects(handles, false);
    if (hits.length === 0) return;
    active = handles.indexOf(hits[0].object);
    if (active < 0) return;
    viewport.controls.enabled = false;
    dom.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent): void => {
    if (active < 0) return;
    toNdc(e);
    raycaster.setFromCamera(ndc, viewport.camera);
    if (raycaster.ray.intersectPlane(plane, hit)) onDrag(active, hit.clone());
  };

  const onUp = (e: PointerEvent): void => {
    if (active < 0) return;
    active = -1;
    viewport.controls.enabled = true;
    try {
      dom.releasePointerCapture(e.pointerId);
    } catch {
      // pointer capture may already be gone; ignore.
    }
  };

  dom.addEventListener("pointerdown", onDown);
  dom.addEventListener("pointermove", onMove);
  dom.addEventListener("pointerup", onUp);
  dom.addEventListener("pointerleave", onUp);

  return () => {
    dom.removeEventListener("pointerdown", onDown);
    dom.removeEventListener("pointermove", onMove);
    dom.removeEventListener("pointerup", onUp);
    dom.removeEventListener("pointerleave", onUp);
    viewport.controls.enabled = true;
  };
}
