import { coulomb } from "./coulomb";
import { galileo } from "./galileo";
import { gilbert } from "./gilbert";
import { runLesson, type Experiment } from "./lesson";
import { ohmsWire } from "./ohm";
import { orsted } from "./orsted";
import { showPath } from "./path";
import { createStage } from "./stage";

const EXPERIMENTS: Record<string, Experiment> = { gilbert, galileo, coulomb, orsted, ohm: ohmsWire };
const id = location.hash.slice(1), $ = (name: string) => document.getElementById(name)!;
// One experiment to a page load, so moving between them never leaves an old scene running.
addEventListener("hashchange", () => location.reload());

if (EXPERIMENTS[id]) {
  document.body.dataset.at = "lesson";
  const sound = $("sound") as HTMLButtonElement;
  sound.hidden = id !== "galileo";
  sound.onclick = () => { const off = document.body.dataset.sound !== "off"; document.body.dataset.sound = off ? "off" : "on"; sound.textContent = off ? "Sound off" : "Sound on"; };
  runLesson(id, EXPERIMENTS[id], () => createStage($("view"), $("down"), matchMedia("(prefers-reduced-motion: reduce)").matches));
} else {
  document.body.dataset.at = "path";
  showPath($("path"));
}
