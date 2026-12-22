import { Progress } from "../core/Progress";
import type { Hit } from "./search";
import type { Subject } from "./types";

/** What a subject card shows. `next` is absent until the subject has been started. */
export interface SubjectProgress {
  done: number;
  total: number;
  unit: string;
  next?: { name: string; href: string };
}

function stored<T>(key: string): Partial<T> {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as Partial<T> | null) ?? {};
  } catch {
    return {};
  }
}

const at = (entries: readonly Hit[], href: string | undefined) => entries.find((entry) => entry.href === href);

/** Subjects that kept progress before this page existed have their own reader. */
const READERS: Record<string, (entries: readonly Hit[]) => SubjectProgress> = {
  maths(entries) {
    const progress = new Progress();
    const { done, total } = progress.overall();
    return { done, total, unit: "lessons", next: at(entries, `/maths/index.html#${progress.lastVisited}`) };
  },
  electronics() {
    const seen = stored<{ done: number; total: number; next: { id: string; name: string } }>("ink.discovery.v1.summary");
    const next = seen.done ? seen.next : undefined;
    return {
      done: seen.done ?? 0,
      total: seen.total ?? 36,
      unit: "discoveries",
      next: next && { name: next.name, href: `/electronics/discovery.html#${next.id}` },
    };
  },
};

/** Everything else uses the ticks saved by public/topic.js. */
export function progressOf(subject: Subject, entries: readonly Hit[]): SubjectProgress {
  const reader = READERS[subject.id];
  if (reader) return reader(entries);
  const done = stored<{ done: string[] }>(`lab.${subject.id}`).done ?? [];
  const finished = (entry: Hit) => done.includes(entry.href);
  const count = entries.filter(finished).length;
  return {
    done: count,
    total: entries.length,
    unit: "pages",
    next: count > 0 ? entries.find((entry) => !finished(entry)) : undefined,
  };
}
