import fs from "node:fs";
import path from "node:path";
import { STAGES } from "../src/curriculum/stages";
import type { CatalogueEntry } from "../src/home/types";

/**
 * Builds the maths catalogue from the lesson files themselves, so a new lesson is searchable
 * from the home page without being listed twice. Read as text because importing a lesson
 * pulls in three.js and needs a WebGL context.
 */
export function mathsCatalogue(root: string): CatalogueEntry[] {
  const dir = path.join(root, "src/lessons");
  const lessons = new Map<string, { title: string; blurb: string }>();
  for (const file of fs.readdirSync(dir).filter((name) => name.endsWith("Lesson.ts"))) {
    const source = fs.readFileSync(path.join(dir, file), "utf8");
    const field = (name: string) => new RegExp(`readonly ${name} =\\s*("(?:[^"\\\\]|\\\\.)*")`).exec(source)?.[1];
    const [id, title, blurb] = [field("id"), field("title"), field("blurb")];
    if (!id || !title || !blurb) throw new Error(`${file} needs an id, a title and a blurb`);
    lessons.set(JSON.parse(id), { title: JSON.parse(title).replace(/^\d+[a-z]?\s*·\s*/, ""), blurb: JSON.parse(blurb) });
  }
  return STAGES.flatMap((stage) =>
    stage.lessons.map((id) => {
      const lesson = lessons.get(id);
      if (!lesson) throw new Error(`No lesson file declares "${id}"`);
      return {
        kind: stage.title.split(" · ")[0],
        name: lesson.title,
        words: `${lesson.blurb} ${stage.title}`,
        href: `index.html#${id}`,
      };
    }),
  );
}
