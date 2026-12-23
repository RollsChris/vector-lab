import { restGap, turnFor, twist } from "./balance";
import { createScene, type Shot } from "./scene";

const KEY = "ink.coulomb.v1";
const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

interface Saved { beat: number }
const blank = (): Saved => ({ beat: 0 });
function load(): Saved {
  try { return { ...blank(), ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Saved>) }; } catch { return blank(); }
}
let saved = load();
const save = () => localStorage.setItem(KEY, JSON.stringify(saved));

const view = $("view"), down = $("down"), body = $("body"), line = $("line"), chain = $("chain");
const scene = createScene(view, down, still, (value) => dialTo(value));

// --- Small builders ----------------------------------------------------------
function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}
const para = (text: string) => el("p", { textContent: text });
const button = (text: string, onclick: () => void, main = true) => el("button", { textContent: text, onclick, className: main ? "go" : "" });
const row = (...items: Node[]) => el("div", { className: "do" }, ...items);
function tell(text: string, ...rest: Node[]) {
  line.textContent = text;
  body.replaceChildren(...rest);
}
const sum = (working: string, answer: string, note: string) => el("p", { className: "sum" }, working, el("em", { textContent: answer }), el("small", { textContent: note }));

// --- The notebook ------------------------------------------------------------
const READINGS = [36, 18, 9, 12];
function writeBook(count: number, curve: boolean) {
  const rows = READINGS.slice(0, count).map((gap) => [gap, Math.round(twist(turnFor(gap), gap))]).sort((a, b) => b[0] - a[0]);
  $("book").hidden = !count;
  $("book").querySelector("tbody")!.replaceChildren(...rows.map(([gap, push]) => el("tr", {}, el("td", { textContent: `${gap}°` }), el("td", { textContent: String(push) }))));
  const x = (gap: number) => (gap / 40) * 200, y = (push: number) => 100 - (push / 620) * 96;
  const path = Array.from({ length: 60 }, (_, i) => 8.7 + (i / 59) * 31).map((gap, i) => `${i ? "L" : "M"}${x(gap).toFixed(1)} ${y(twist(turnFor(gap), gap)).toFixed(1)}`).join("");
  $("book").querySelector("svg")!.innerHTML = `<path d="M0 0V100H200" fill="none" stroke="#35506a"/>${curve ? `<path d="${path}" fill="none" stroke="#49ace9" stroke-width="2"/>` : ""}${rows.map(([gap, push]) => `<circle cx="${x(gap)}" cy="${y(push)}" r="4.5" fill="#e0b05c"/>`).join("")}<text x="200" y="110" text-anchor="end" font-size="10" fill="#9db2c0">gap</text><text x="5" y="9" font-size="10" fill="#9db2c0">push</text>`;
}

// --- Turning the top -----------------------------------------------------------
let turn = 0;
/** This close to the gap asked for, in degrees, counts as there. */
const NEAR = 0.3;
let task: { gap: number; steady: number; done: () => void } | null = null;
let slider: HTMLInputElement | null = null;
function dialTo(value: number) {
  if (!task) return;
  turn = Math.min(Math.max(Math.round(value), 0), 620);
  scene.turnTo(turn);
  if (slider) slider.value = String(turn);
  $("turned").textContent = `${turn}°`;
}
/** Asks for a gap, and calls back once the ball has settled there. */
function turnUntil(gap: number, done: () => void) {
  slider = el("input", { type: "range", min: "0", max: "620", step: "1", id: "dial", value: String(turn) });
  slider.oninput = () => dialTo(+slider!.value);
  const label = el("label", { htmlFor: "dial" }, "Turn the brass top", el("output", { id: "turned", textContent: `${turn}°` }));
  task = { gap, steady: 0, done };
  scene.hold(true);
  return [el("p", { id: "gapNow", ariaLive: "off" }), el("p", { id: "nudge" }), el("div", { id: "turning" }, label, slider)];
}

// --- The beats -----------------------------------------------------------------
type Mark = [Parameters<typeof scene.place>[0], string];
let marks: Mark[] = [];
function label(next: Mark[]) {
  marks = next;
  $("labels").replaceChildren(...marks.map(([, text]) => el("span", { textContent: text })));
}
interface Beat { shot: Shot; charged: boolean; turn: number; book: number; curve?: boolean; labels?: Mark[]; down?: boolean; play: () => void }
const next = () => go(saved.beat + 1);

/** One go on the instrument: turn the top to a gap, then see what it took. */
function squeeze(gap: number, ask: string, help: string, found: string, meaning: string, on: string) {
  const top = Math.round(turnFor(gap));
  return () => {
    tell(ask, para(help), ...turnUntil(gap, () => {
      tell(found, sum(`${top} + ${gap} = `, String(top + gap), "Turned at the top + swung at the bottom = all the twist in the wire"), para(meaning), row(button(on, next)));
      line.focus({ preventScroll: true });
    }));
    slider!.focus({ preventScroll: true });
  };
}

const BEATS: Beat[] = [
  { shot: "whole", charged: false, turn: 0, book: 0, play: () =>
    tell("Rub two things and they can push each other apart. Closer pushes harder. How much harder?", para("People had guessed. In 1785, Charles-Augustin de Coulomb built this to find out. It’s your turn on it."), row(button("Step up to it", next))) },
  { shot: "case", charged: false, turn: 0, book: 0, labels: [["fixed", "This ball is fixed"], ["hanging", "This one hangs from the wire"]], play: () => {
    tell("One ball can’t move. The other hangs from a fine silver wire, so the tiniest push swings it.", para("As it swings, it twists the wire, and the wire fights back. Twice the twist takes twice the push."),
      row(button("Charge both balls", () => {
        scene.charge();
        tell("Watch the balls.");
        after = () => {
          tell("They pushed apart, and stopped 36° away.", sum("0 + 36 = ", "36", "Turned at the top + swung at the bottom = all the twist in the wire"), para("The brass top grips its end of the wire and hasn’t moved. Only the ball’s end turned. The ball stopped where the wire’s fight matched the push, so the twist tells us the push: 36."), row(button("Write it down", next)));
          scene.look("turn");
          label([["neck", "This end is held still: 0°"], ["hanging", "This end swung 36°"]]);
          line.focus({ preventScroll: true });
        };
      })));
  } },
  { shot: "turn", charged: true, turn: 0, book: 1, down: true, labels: [["top", "Turn this to twist the wire"]], play: squeeze(18,
    "Now squeeze them to half the gap. Turn the top until it reads 18°.", "You’re winding up the wire to force the balls together. Watch how much twist it takes.",
    "Half the gap took four times the push.", "You might expect half the gap to take twice the push, which is 72. It took 144.", "Write it down") },
  { shot: "turn", charged: true, turn: 126, book: 2, down: true, play: squeeze(9,
    "Was that a fluke? Halve the gap again, to 9°.", "Keep winding. You’ll need more than one full turn this time.",
    "Four times again. It wasn’t a fluke.", "144 became 576. Halve the gap and the push goes up 2 × 2 times.", "Write it down") },
  { shot: "turn", charged: true, turn: 567, book: 3, down: true, play: squeeze(12,
    "Now put the rule on trial, at a gap it has never seen: 12°.", "12 is a third of 36. If the rule is right, the push goes up 3 × 3 = 9 times, and 9 × 36 = 324. Turn it back to 12° and see.",
    "324, just as the rule said.", "It gave the right answer before you measured it. That’s what turns three readings into a law.", "But why 3 × 3?") },
  { shot: "spread", charged: true, turn: 312, book: 0, play: () => {
    const says: [string, string, string][] = [["One step away, the push lands on one tile.", "1", "all of it on 1 tile"], ["Twice as far, it has spread over 2 × 2 tiles.", "¼", "each tile gets a quarter"], ["Three times as far, 3 × 3 tiles. It thins out both ways, across and up.", "1⁄9", "each tile gets a ninth"]];
    const answer = el("p", { className: "sum" });
    const on = row(button("See what Coulomb got", next));
    on.style.visibility = "hidden";
    const steps = says.map(([text, part, note], i) => {
      const b = el("button", { textContent: `${i + 1}× away` });
      b.onclick = () => {
        scene.showWall(i + 1);
        line.textContent = text;
        answer.replaceChildren("push on each = ", el("em", { textContent: part }), el("small", { textContent: note }));
        steps.forEach((s) => s.setAttribute("aria-pressed", String(s === b)));
        if (i === 2) on.style.visibility = "";
      };
      return b;
    });
    tell("", answer, row(...steps), on);
    steps[0].click();
  } },
  { shot: "whole", charged: true, turn: 312, book: 4, curve: true, play: () => {
    const cells = [["36°", "36", "36° → 36"], ["18°", "144", "18° → 144"], ["9°", "576", "8½° → 575½"]];
    tell("You just did what he did. These are his real readings.",
      el("table", { className: "his" }, el("thead", {}, el("tr", {}, ...["Gap", "You", "Coulomb"].map((t) => el("th", { textContent: t })))), el("tbody", {}, ...cells.map((r) => el("tr", {}, ...r.map((t) => el("td", { textContent: t })))))),
      para("Yours are neater because this one is a model that follows the rule exactly. His charge slowly leaked away, so he had to be quick. He published with just three readings."),
      row(button("So what did it change?", next)));
  } },
  { shot: "whole", charged: true, turn: 312, book: 0, play: () => {
    const card = (when: string, who: string, what: string, link: string, href: string, here = false) =>
      el("li", { className: here ? "here" : "" }, el("time", { textContent: when }), el("h3", { textContent: who }), el("p", { textContent: what }), ...(link ? [el("a", { href, textContent: link })] : []));
    chain.replaceChildren(
      Object.assign(el("h2", { textContent: "A push too small to feel became a number." }), { tabIndex: -1 }),
      el("ol", {},
        card("1767 · before", "Priestley guesses", "Joseph Priestley suspects the push fades with distance the way gravity does. It’s a good hunch, but he doesn’t measure it.", "Start from the rubbed ruler →", "/electronics/discovery.html#static"),
        card("1785 · you are here", "Coulomb measures", "The twisting wire settles it: half the gap, four times the push. Electricity now has a rule you can calculate with.", "", "", true),
        card("1826 · next", "Ohm borrows the wire", "Georg Ohm hangs a magnetic needle on the same kind of twisting wire and uses it to measure current. That gives us resistance.", "Go to Ohm’s experiment →", "/electronics/discovery.html#wire"),
        card("Today", "Your Arduino", "Moving charge against that push takes energy. The 5 V on the pin is that energy, for each unit of charge.", "See where volts come from →", "/electronics/discovery.html#voltage")),
      el("footer", {}, "Drawn from ", el("a", { href: "https://skullsinthestars.com/2026/03/19/coulombs-remarkable-experiment-in-electricity-1785/", textContent: "Coulomb’s own account, translated" }), " and a ", el("a", { href: "https://www.uni-flensburg.de/en/working-group-physics/histolab/thematical-subsections/electricity/apparatus-for-the-determination-of-ohms-first-law-on-electrical-resistances", textContent: "rebuild of Ohm’s apparatus" }), ". The tube is drawn shorter than the real one, and the wire and balls thicker, so you can see them."));
  } },
];

let after: (() => void) | null = null;
function go(to: number, jump = false) {
  saved.beat = Math.min(Math.max(to, 0), BEATS.length - 1);
  save();
  const beat = BEATS[saved.beat], cut = !jump && !still && (beat.shot === "spread" || BEATS[saved.beat - 1]?.shot === "spread");
  task = null;
  after = null;
  scene.hold(false);
  const show = () => {
    turn = beat.turn;
    if (jump) scene.set(beat.charged, turn); else scene.turnTo(turn);
    scene.look(beat.shot, jump);
    $("fade").classList.remove("on");
  };
  if (cut) { $("fade").classList.add("on"); setTimeout(show, 350); } else show();
  const end = saved.beat === BEATS.length - 1;
  chain.hidden = !end;
  $("say").hidden = $("hint").hidden = end;
  down.hidden = !beat.down;
  label(beat.labels ?? []);
  writeBook(beat.book, !!beat.curve);
  $("dots").replaceChildren(...BEATS.map((_, i) => { const li = el("li", { className: i < saved.beat ? "done" : "" }); if (i === saved.beat) li.setAttribute("aria-current", "step"); return li; }));
  beat.play();
  if (!jump) (end ? chain.querySelector("h2")! : line).focus({ preventScroll: true });
}
$("again").onclick = () => { saved = blank(); go(0, true); };

let last = performance.now();
function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  scene.frame(dt);
  if (after && scene.charged && scene.calm && Math.abs(scene.gap - restGap(0)) < 0.6) { const then = after; after = null; then(); }
  if (task) {
    const out = document.getElementById("gapNow");
    if (out) out.replaceChildren(`${scene.gap.toFixed(1)}°`, el("small", { textContent: `gap, with ${Math.round(twist(turn, scene.gap))}° of twist in the wire` }));
    const off = scene.gap - task.gap, close = Math.abs(off) <= NEAR && scene.calm;
    const nudge = Math.abs(off) <= NEAR ? "Hold it there." : off > 0 ? "Still too far apart. Wind it up more." : "Too close now. Turn it back a bit.";
    if ($("nudge").textContent !== nudge) $("nudge").textContent = nudge;
    task.steady = close ? task.steady + dt : 0;
    if (task.steady > 0.45) {
      const { gap, done } = task;
      dialTo(turnFor(gap));
      task = null;
      scene.hold(false);
      done();
    }
  }
  [...$("labels").children].forEach((node, i) => {
    const tag = node as HTMLElement, at = scene.place(marks[i][0]);
    tag.hidden = marks[i][0] === "top" && view.clientWidth <= 820; // the slider says the same, and there is no room
    const x = marks[i][0] === "fixed" ? at.x - tag.offsetWidth - 16 : at.x + 18;
    tag.style.transform = `translate(${Math.min(Math.max(x, 6), view.clientWidth - tag.offsetWidth - 6)}px, ${at.y - 13}px)`;
  });
  requestAnimationFrame(frame);
}
go(saved.beat, true);
view.dataset.ready = "true";
requestAnimationFrame(frame);
