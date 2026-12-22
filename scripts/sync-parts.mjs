// Copies the parts list from Chris's private vault into public/electronics/parts-data.js.
//   npm run parts -- "path/to/vault"      (or set OBSIDIAN_VAULT)
// The vault file is the master copy. Only what a build needs is published: where things are kept,
// personal notes, the wish list, the project log and unidentified items stay private.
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
      return { id: part.id, name: part.name, type: part.type, qty: part.qty, seen, ...(note && { note }), ...(part.words && { words: part.words }) };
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
  console.log(`${parts.length} parts written, ${window.bench.parts.length - parts.length} unidentified left out`);
}
