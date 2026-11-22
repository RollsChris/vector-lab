import { describe, expect, it, vi } from "vitest";
import { LessonScope } from "../src/core/LessonScope";

describe("LessonScope", () => {
  it("runs every release exactly once", () => {
    const scope = new LessonScope();
    const a = vi.fn();
    const b = vi.fn();
    scope.add(a);
    scope.add(b);

    scope.release();
    scope.release();

    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
  });

  it("does not repeat a release the lesson already stopped early", () => {
    const scope = new LessonScope();
    const release = vi.fn();
    const stop = scope.add(release);

    stop();
    stop();
    scope.release();

    expect(release).toHaveBeenCalledTimes(1);
  });

  it("keeps releasing after one release throws", () => {
    const scope = new LessonScope();
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const after = vi.fn();
    scope.add(() => {
      throw new Error("boom");
    });
    scope.add(after);

    scope.release();

    expect(after).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);
    error.mockRestore();
  });

  it("stops delivering events once released", () => {
    const scope = new LessonScope();
    const target = new EventTarget();
    const handler = vi.fn();
    scope.listen(target, "click", handler);

    target.dispatchEvent(new Event("click"));
    scope.release();
    target.dispatchEvent(new Event("click"));

    expect(handler).toHaveBeenCalledTimes(1);
  });
});
