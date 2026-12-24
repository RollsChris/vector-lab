import { coulomb } from "./coulomb";
import { dufay } from "./dufay";
import { faradayCoil } from "./faradayCoil";
import { galileo } from "./galileo";
import { gilbert } from "./gilbert";
import { hooke } from "./hooke";
import { runLesson, type Experiment } from "./lesson";
import { lever } from "./lever";
import { newton } from "./newton";
import { ohmsWire } from "./ohm";
import { orsted } from "./orsted";
import { showPath } from "./path";
import { rods } from "./rods";
import { createStage } from "./stage";
import { volta } from "./volta";
import { wedge } from "./wedge";

const EXPERIMENTS: Record<string, Experiment> = { gilbert, rods, lever, wedge, galileo, hooke, newton, dufay, coulomb, volta, orsted, ohm: ohmsWire, "faraday-coil": faradayCoil };
const id = location.hash.slice(1), $ = (name: string) => document.getElementById(name)!;
// One experiment to a page load, so moving between them never leaves an old scene running.
addEventListener("hashchange", () => location.reload());

if (EXPERIMENTS[id]) {
  document.body.dataset.at = "lesson";
  const sound = $("sound") as HTMLButtonElement;
  sound.hidden = !["galileo", "newton"].includes(id);
  sound.onclick = () => { const off = document.body.dataset.sound !== "off"; document.body.dataset.sound = off ? "off" : "on"; sound.textContent = off ? "Sound off" : "Sound on"; };
  runLesson(id, EXPERIMENTS[id], () => createStage($("view"), $("down"), matchMedia("(prefers-reduced-motion: reduce)").matches));
} else {
  document.body.dataset.at = "path";
  showPath($("path"));
}
