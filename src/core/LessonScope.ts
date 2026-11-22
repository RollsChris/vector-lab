/**
 * Everything a lesson registers while it is mounted. The manager releases the whole scope
 * when the lesson is left, so lessons never write their own teardown for listeners,
 * ticks or drags.
 */
export class LessonScope {
  private readonly releases = new Set<() => void>();

  /** Track a release function. The returned stop runs it once, early, if the lesson wants. */
  add(release: () => void): () => void {
    const once = (): void => {
      if (!this.releases.delete(once)) return;
      release();
    };
    this.releases.add(once);
    return once;
  }

  listen<E extends Event>(
    target: EventTarget,
    type: string,
    handler: (event: E) => void,
  ): () => void {
    const listener = handler as EventListener;
    target.addEventListener(type, listener);
    return this.add(() => target.removeEventListener(type, listener));
  }

  /** Run every outstanding release. One failing release does not stop the others. */
  release(): void {
    for (const release of [...this.releases]) {
      try {
        release();
      } catch (error) {
        console.error("Lesson cleanup failed", error);
      }
    }
    this.releases.clear();
  }
}
