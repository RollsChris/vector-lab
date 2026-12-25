import type { Rig, Shot, Stage } from "./stage";

/** Runs an experiment: one line at a time beside the scene, with things to do and no questions to answer. */
export interface Beat {
  shot: string;
  /** Puts the experiment in the state this step starts from. `jump` skips the movement, for coming back to the page. */
  enter?: (jump: boolean) => void;
  /** How many readings are in the notebook, and whether the curve through them is drawn. */
  book?: number;
  curve?: boolean;
  labels?: Mark[];
  inset?: boolean;
  /** Fades to black first, for a change of scene. */
  cut?: boolean;
  play: () => void;
}
export type Mark = [spot: string, text: string, side?: "left"];
export interface Book { x: string; y: string; unit?: string; rows: [number, number][]; curve: (x: number) => number; from: number; to: number; top: number; order?: 1 | -1 }
export interface Link { when: string; who: string; what: string; link?: [string, string]; here?: boolean }
export interface Experiment {
  title: string;
  /** What the picture shows, for someone who can't see it. */
  about: string;
  shots: Record<string, Shot>;
  book?: Book;
  build(stage: Stage, kit: Kit): Rig & { beats: Beat[] };
  /** What you did and why it matters, one step at a time, for the end. */
  recap: string[];
  chain: { line: string; links: Link[]; sources: [string, string][]; note: string };
}

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const KEY = "ink.path.v1";
export interface Progress { beats: Record<string, number>; done: string[] }
export function progress(): Progress {
  const blank = { beats: {}, done: [] };
  try { return { ...blank, ...(JSON.parse(localStorage.getItem(KEY) ?? "{}") as Partial<Progress>) }; } catch { return blank; }
}

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, props: Record<string, unknown> = {}, ...children: (Node | string)[]): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  Object.assign(node, props);
  node.append(...children);
  return node;
}

let sound: AudioContext | null = null;
/** A short click. */
export function tap(pitch: number, loud: number) {
  if (document.body.dataset.sound === "off") return;
  try {
    sound ??= new AudioContext();
    const o = sound.createOscillator(), g = sound.createGain(), t = sound.currentTime;
    o.type = "triangle";
    o.frequency.setValueAtTime(pitch, t);
    g.gain.setValueAtTime(loud, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
    o.connect(g).connect(sound.destination);
    o.start(t);
    o.stop(t + 0.13);
  } catch { /* no sound here: the picture shows the same thing */ }
}

/** Changes the big line without touching what is under it. */
export const setLine = (text: string) => { $("line").textContent = text; };
/** A small table: your readings beside the real ones. */
export const readings = (head: string[], rows: string[][]) =>
  el("table", { className: "his" }, el("thead", {}, el("tr", {}, ...head.map((t) => el("th", { textContent: t })))), el("tbody", {}, ...rows.map((r) => el("tr", {}, ...r.map((t) => el("td", { textContent: t }))))));

export type Kit = ReturnType<typeof createKit>;
/** What a step can put on the page. */
export function createKit(go: (step: number) => void) {
  const body = $("body"), line = $("line");
  let ticks: ((dt: number) => void)[] = [];
  let marks: Mark[] = [];
  /** Live readings keep going for as long as they are on the page, even once a task is over. */
  let readouts: { node: Node; draw: () => void }[] = [];
  const kit = {
    para: (text: string) => el("p", { textContent: text }),
    button: (text: string, onclick: () => void, main = true) => el("button", { textContent: text, onclick, className: main ? "go" : "" }),
    row: (...items: Node[]) => el("div", { className: "do" }, ...items),
    /** One line of working, with what it means underneath. */
    sum: (working: string, answer: string, note: string) => el("p", { className: "sum" }, working, el("em", { textContent: answer }), el("small", { textContent: note })),
    tell(text: string, ...rest: Node[]) {
      line.textContent = text;
      body.replaceChildren(...rest);
      readouts = readouts.filter((r) => body.contains(r.node));
    },
    /** A result: the same as tell, but it takes the focus so it gets read out. */
    found(text: string, ...rest: Node[]) {
      ticks = [];
      kit.tell(text, ...rest);
      line.focus({ preventScroll: true });
    },
    next: () => go(1),
    onward: (text: string) => kit.row(kit.button(text, kit.next)),
    label(next: Mark[]) {
      marks = next;
      $("labels").replaceChildren(...marks.map(([, text]) => el("span", { textContent: text })));
    },
    get marks() { return marks; },
    slider(o: { label: string; min: number; max: number; step?: number; value: number; show?: (v: number) => string; input: (v: number) => void }) {
      const show = o.show ?? String;
      const input = el("input", { type: "range", min: String(o.min), max: String(o.max), step: String(o.step ?? 1), id: "dial", value: String(o.value) });
      const out = el("output", { id: "turned", textContent: show(o.value) });
      const set = (value: number) => {
        const v = Math.min(Math.max(value, o.min), o.max);
        input.value = String(v);
        out.textContent = show(+input.value);
        o.input(+input.value);
      };
      input.oninput = () => set(+input.value);
      return { node: el("div", { id: "turning" }, el("label", { htmlFor: "dial" }, o.label, out), input), input, set };
    },
    /** A live reading, redrawn every frame. */
    reading(big: () => string, small: () => string) {
      const a = document.createTextNode(""), b = el("small"), node = el("p", { id: "gapNow", ariaLive: "off" }, a, b);
      readouts.push({ node, draw: () => { a.data = big(); b.textContent = small(); } });
      return node;
    },
    /** A moving strip of lines, each a list of heights from -1 to 1. `of` is how many will fill the strip, for a line still being drawn. */
    trace(lines: () => { color: string; at: number[]; of?: number }[], note: string) {
      const node = el("div", { className: "strip" }), svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("viewBox", "0 0 300 90");
      node.append(svg, el("small", { textContent: note }));
      readouts.push({ node, draw: () => {
        svg.innerHTML = `<path d="M0 45H300" stroke="#35506a"/>${lines().map((l) => `<polyline fill="none" stroke="${l.color}" stroke-width="2" points="${l.at.map((v, i) => `${((i / Math.max(1, (l.of ?? l.at.length) - 1)) * 300).toFixed(1)},${(45 - v * 40).toFixed(1)}`).join(" ")}"/>`).join("")}`;
      } });
      return node;
    },
    /** Says which way to go until `off` is within `near`, then calls back once it has stayed there. */
    aim(o: { off: () => number; near: number; calm: () => boolean; high: string; low: string; done: () => void }) {
      const node = el("p", { id: "nudge" });
      let steady = 0;
      ticks.push((dt) => {
        const off = o.off(), there = Math.abs(off) <= o.near, text = there ? "Hold it there." : off > 0 ? o.high : o.low;
        if (node.textContent !== text) node.textContent = text;
        steady = there && o.calm() ? steady + dt : 0;
        if (steady > 0.45) { steady = -Infinity; o.done(); }
      });
      return node;
    },
    /** A line saying what to do next, for a task with more than one part. */
    hint(text: () => string) {
      const node = el("p", { id: "nudge" });
      readouts.push({ node, draw: () => { const t = text(); if (node.textContent !== t) node.textContent = t; } });
      return node;
    },
    /** Calls back once, as soon as something is true. */
    when(ready: () => boolean, done: () => void) {
      let fired = false;
      ticks.push(() => { if (!fired && ready()) { fired = true; done(); } });
    },
    each(tick: (dt: number) => void) { ticks.push(tick); },
    clear() { ticks = []; },
    tick(dt: number) { for (const r of readouts) r.draw(); for (const t of ticks.slice()) t(dt); },
  };
  return kit;
}

function drawBook(book: Book, count: number, curve: boolean) {
  const box = $("book"), rows = book.rows.slice(0, count).sort((a, b) => (a[0] - b[0]) * (book.order ?? 1));
  box.hidden = !count;
  if (!count) return;
  box.querySelector("thead")!.replaceChildren(el("tr", {}, el("th", { textContent: book.x }), el("th", { textContent: book.y })));
  box.querySelector("tbody")!.replaceChildren(...rows.map(([a, b]) => el("tr", {}, el("td", { textContent: `${a}${book.unit ?? ""}` }), el("td", { textContent: String(b) }))));
  const x = (v: number) => (v / book.to) * 192, y = (v: number) => 100 - (v / book.top) * 94;
  const path = Array.from({ length: 60 }, (_, i) => book.from + ((book.to - book.from) * i) / 59).map((v, i) => `${i ? "L" : "M"}${x(v).toFixed(1)} ${y(book.curve(v)).toFixed(1)}`).join("");
  box.querySelector("svg")!.innerHTML = `<path d="M0 0V100H200" fill="none" stroke="#35506a"/>${curve ? `<path d="${path}" fill="none" stroke="#49ace9" stroke-width="2"/>` : ""}${rows.map(([a, b]) => `<circle cx="${x(a)}" cy="${y(b)}" r="4.5" fill="#e0b05c"/>`).join("")}<text x="200" y="112" text-anchor="end" font-size="10" fill="#9db2c0">${book.x.toLowerCase()}</text><text x="5" y="9" font-size="10" fill="#9db2c0">${book.y.toLowerCase()}</text>`;
}

export function runLesson(id: string, experiment: Experiment, makeStage: () => Stage) {
  const view = $("view"), chain = $("chain"), line = $("line"), inset = $("down");
  const saved = progress();
  const save = () => localStorage.setItem(KEY, JSON.stringify(saved));
  let at = saved.beats[id] ?? 0, switching = false;
  const stage = makeStage();
  const kit = createKit((step) => { if (!switching) go(at + step); });
  const rig = experiment.build(stage, kit);
  stage.use(rig, experiment.shots);
  document.title = `${experiment.title} · Discovery`;
  $("name").textContent = experiment.title;
  view.setAttribute("aria-label", experiment.about);
  const last = rig.beats.length; // the step after the beats is the chain

  function showChain() {
    const { line: text, links, sources, note } = experiment.chain, path = window.discoveryPath, after = path.after(id), sums = path.stops.find((s) => s.id === id)!.lessons[0];
    chain.replaceChildren(
      Object.assign(el("h2", { textContent: text }), { tabIndex: -1 }),
      el("section", { className: "recap" }, el("h3", { textContent: "What you just did, step by step" }), el("ol", {}, ...experiment.recap.map((t) => el("li", { textContent: t })))),
      el("h3", { className: "fits", textContent: "Where it fits in the story" }),
      el("ol", { className: "links" }, ...links.map((l) => el("li", { className: l.here ? "here" : "" }, el("time", { textContent: l.when }), el("h3", { textContent: l.who }), el("p", { textContent: l.what }), ...(l.link ? [el("a", { textContent: `${l.link[0]} →`, href: l.link[1] })] : [])))),
      el("div", { className: "do" }, ...(after ? [el("a", { className: "go", href: path.state().href(after), textContent: `Next: ${after.who}, ${after.when.replace("Early", "early")}` })] : []), el("a", { href: "#", className: after ? "plain" : "go", textContent: "Back to the timeline" }), el("a", { href: path.lesson(sums), className: "plain", textContent: "The sums behind it" })),
      el("footer", {}, "Drawn from ", ...sources.flatMap(([name, href], i) => [i ? (i === sources.length - 1 ? " and " : ", ") : "", el("a", { href, textContent: name })]), `. ${note}`));
  }
  function go(to: number, jump = false) {
    at = Math.min(Math.max(to, 0), last);
    saved.beats[id] = at;
    const end = at === last;
    if (end && !saved.done.includes(id)) saved.done.push(id);
    save();
    const beat = rig.beats[Math.min(at, last - 1)];
    kit.clear();
    const cut = !jump && !stage.still && !end && (beat.cut || rig.beats[at - 1]?.cut);
    // The words change with the scene, so nothing can be moved before it is really there.
    if (cut) {
      switching = true;
      $("fade").classList.add("on");
      setTimeout(() => { if (!switching) return; switching = false; show(beat, end, jump, true); }, 350);
    } else { switching = false; show(beat, end, jump, jump); }
  }
  function show(beat: Beat, end: boolean, jump: boolean, still: boolean) {
    if (!end || jump) { beat.enter?.(jump); stage.look(beat.shot, still); }
    $("fade").classList.remove("on");
    chain.hidden = !end;
    $("say").hidden = $("hint").hidden = end;
    inset.hidden = end || !beat.inset;
    const before = at === 0 ? window.discoveryPath.before(id) : undefined;
    $("sofar").hidden = !before;
    $("sofar").textContent = before ? `After ${before.who}: ${before.leaves}` : "";
    kit.label(end ? [] : (beat.labels ?? []));
    if (experiment.book) drawBook(experiment.book, end ? 0 : (beat.book ?? 0), !!beat.curve);
    $("dots").replaceChildren(...Array.from({ length: last + 1 }, (_, i) => { const li = el("li", { className: i < at ? "done" : "" }); if (i === at) li.setAttribute("aria-current", "step"); return li; }));
    if (end) showChain(); else beat.play();
    if (!jump) (end ? chain.querySelector("h2")! : line).focus({ preventScroll: true });
  }
  $("again").onclick = () => go(0, true);

  let before = performance.now();
  function frame(now: number) {
    // The first frame can carry a time from just before the page was ready, so never step backwards.
    const dt = Math.min(Math.max(now - before, 0) / 1000, 0.05);
    before = now;
    stage.frame(dt);
    kit.tick(dt);
    [...$("labels").children].forEach((node, i) => {
      const tag = node as HTMLElement, [name, , side] = kit.marks[i], p = stage.place(name);
      const x = side ? p.x - tag.offsetWidth - 16 : p.x + 18;
      tag.style.transform = `translate(${Math.min(Math.max(x, 6), view.clientWidth - tag.offsetWidth - 6)}px, ${p.y - 13}px)`;
    });
    requestAnimationFrame(frame);
  }
  go(at, true);
  view.dataset.ready = "true";
  requestAnimationFrame(frame);
}
