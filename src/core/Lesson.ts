import type GUI from "lil-gui";
import type * as THREE from "three";
import type { TickFn, Viewport } from "./Viewport";

/**
 * Everything a lesson needs to draw itself and wire up controls.
 *
 * Listeners, ticks and drags registered here are released by the manager when the lesson
 * is left, and the viewport's camera, helpers and rotation are reset for the next one.
 * Each registration returns a stop function for lessons that need to stop early.
 */
export interface LessonContext {
  viewport: Viewport;
  gui: GUI; // a fresh lil-gui panel, cleared between lessons
  /** Renders the lesson's explanatory text into the info panel (HTML allowed). */
  setInfo: (html: string) => void;
  /** Listen for events inside the info panel; survives `setInfo` re-renders. */
  onInfo: <K extends keyof HTMLElementEventMap>(
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
  ) => () => void;
  /** Run `fn` every animation frame while the lesson is mounted. */
  onTick: (fn: TickFn) => () => void;
  /** Drag `handles` across the z=0 plane; see `createDragControls`. */
  drag: (
    handles: THREE.Object3D[],
    onDrag: (index: number, point: THREE.Vector3) => void,
  ) => () => void;
}

export type LessonCategory =
  | "Foundations"
  | "Shape"
  | "Trigonometry"
  | "Calculus"
  | "Physics"
  | "Programming";

export type LessonDifficulty = "Foundation" | "Core" | "Applied" | "Advanced";

export interface Lesson {
  readonly id: string;
  readonly title: string;
  /** Short one-liner for the sidebar. */
  readonly blurb: string;
  /** Sidebar section. */
  readonly category: LessonCategory;
  /** Rough difficulty level. */
  readonly difficulty: LessonDifficulty;
  /** IDs of lessons that are useful to complete first. */
  readonly prerequisites: readonly string[];
  /** Build scene objects + controls. Add 3D content to ctx.viewport.world. */
  enter(ctx: LessonContext): void;
  /**
   * Optional extra teardown. The manager already disposes everything under
   * `viewport.world` and releases what was registered through the context.
   */
  exit?(): void;
}
