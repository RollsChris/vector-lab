// Copies the parts list from Chris's private vault into public/electronics/parts-data.js.
//   npm run parts -- "path/to/vault"      (or set OBSIDIAN_VAULT)
// The vault file is the master copy. Only what a build needs is published: where things are kept,
// personal notes, the wish list, the project log and unidentified items stay private.
// Close-up photos of the parts go to public/electronics/part-photos. Kit card pictures stay behind.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const PRIVATE = /\b(chris|hermes|kit card|photo|not seen|one seen|somewhere|label 791|labels seen|still in its pack|bag|under the)\b/i;

export function publicParts(bench) {
  return bench.parts
    .filter((part) => part.type !== "Unidentified")
    .map((part) => {
      const note = (part.note ?? "").split(/(?<=[.”])\s+(?=[A-Z0-9])/).filter((s) => s && !PRIVATE.test(s)).join(" ");
      const seen = !/not seen yet|only the booklet/i.test(part.note ?? "") && !/is it in the/i.test(part.check ?? "");
      const pic = part.pic === "photo" && !/only the booklet/i.test(part.note ?? "");
      return { id: part.id, name: part.name, type: part.type, qty: part.qty, seen, ...(note && { note }), ...(part.words && { words: part.words }), ...(pic && { pic }) };
    });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const vault = process.argv[2] ?? process.env.OBSIDIAN_VAULT;
  if (!vault) throw new Error('Say where the vault is: npm run parts -- "path/to/vault"');
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(vault, "Courses/Electronics/My bench data.js"), "utf8"), { window });
  const parts = publicParts(window.bench);
  const file = path.join(path.dirname(fileURLToPath(import.meta.url)), "../public/electronics/parts-data.js");
  fs.writeFileSync(file, `// Written by scripts/sync-parts.mjs. Don't edit: change the vault list and run it again.\nwindow.partsUpdated = ${JSON.stringify(window.bench.updated)};\nwindow.partsList = [\n${parts.map((p) => "  " + JSON.stringify(p)).join(",\n")}\n];\n`);
  const from = path.join(vault, "Courses/Electronics/Part photos");
  const to = path.join(path.dirname(file), "part-photos");
  const wanted = new Set(parts.filter((p) => p.pic).map((p) => `${p.id}.jpg`));
  fs.mkdirSync(to, { recursive: true });
  for (const old of fs.readdirSync(to)) if (!wanted.has(old)) fs.rmSync(path.join(to, old));
  for (const name of wanted) fs.copyFileSync(path.join(from, name), path.join(to, name));
  console.log(`${parts.length} parts written, ${window.bench.parts.length - parts.length} unidentified left out, ${wanted.size} photos copied`);
}
