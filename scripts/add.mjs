// npm run add -- "Subject"               makes a new subject
// npm run add -- "Subject" "Page title"  adds a page to it (and makes the subject if it's new)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const slug = (text) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const escape = (text) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;");

const page = (title, body) => `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(title)} · Learning Lab</title>
<link rel="stylesheet" href="/topic.css">
</head>
<body><script src="/site-bar.js"></script>
<main>
<h1>${escape(title)}</h1>
${body}
</main>
<script src="/topic.js"></script>
</body>
</html>
`;

/** Returns the files it wrote, relative to `publicDir`. Never overwrites a page. */
export function add(publicDir, subject, title) {
  const id = slug(subject ?? "");
  if (!id) throw new Error('Say what to add: npm run add -- "Subject" "Page title"');
  if (id === "maths") throw new Error("Maths lessons are 3D scenes in src/lessons. See README, \"Adding to the site\".");
  const dir = path.join(publicDir, id);
  const catalogue = path.join(dir, "catalogue.json");
  const wrote = [];
  const write = (name, text) => {
    if (fs.existsSync(path.join(dir, name))) throw new Error(`public/${id}/${name} already exists. Nothing was changed.`);
    fs.writeFileSync(path.join(dir, name), text, { flag: "wx" });
    wrote.push(`${id}/${name}`);
  };

  if (!fs.existsSync(catalogue)) {
    const bar = path.join(publicDir, "site-bar.js");
    const marker = "  // new subjects go above this line";
    const source = fs.readFileSync(bar, "utf8");
    if (!source.includes(marker)) throw new Error(`site-bar.js has lost its marker line: ${marker.trim()}`);
    fs.mkdirSync(dir, { recursive: true });
    write("index.html", page(subject, '<ul id="pages"></ul>'));
    write("catalogue.json", "[]\n");
    const row = `  { id: ${JSON.stringify(id)}, name: ${JSON.stringify(subject)}, href: "/${id}/index.html", blurb: "" },\n`;
    fs.writeFileSync(bar, source.replace(marker, () => row + marker));
    wrote.push("site-bar.js");
  } else if (!title) {
    throw new Error(`${subject} is already on the site. Give a page title to add to it.`);
  }

  if (title) {
    const name = slug(title);
    if (!name) throw new Error("That page title has no letters or numbers in it.");
    const sections = ["The idea", "How it works", "Worked example", "What it’s called"].map((h) => `<h2>${h}</h2>\n<p></p>`);
    // The electronics pages keep their own progress, so only made-here subjects get the button.
    const tick = id === "electronics" ? "" : '\n<button id="got-it" type="button">Mark as got it</button>';
    const html = page(title, sections.join("\n") + tick);
    write(`${name}.html`, id === "electronics" ? html.replace('<script src="/topic.js"></script>\n', "") : html);
    const entries = JSON.parse(fs.readFileSync(catalogue, "utf8"));
    entries.push({ kind: "Lesson", name: title, words: "", href: `${name}.html` });
    fs.writeFileSync(catalogue, `[\n${entries.map((entry) => " " + JSON.stringify(entry)).join(",\n")}\n]\n`);
    if (!wrote.includes(`${id}/catalogue.json`)) wrote.push(`${id}/catalogue.json`);
  }
  return wrote;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const wrote = add(path.resolve(import.meta.dirname, "../public"), process.argv[2], process.argv[3]);
    console.log(wrote.map((file) => `public/${file}`).join("\n"));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
