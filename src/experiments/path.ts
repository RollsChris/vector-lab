import { el } from "./lesson";

export interface Stop {
  id: string;
  when: string;
  who: string;
  /** The question it answers. */
  asks: string;
  /** The lessons in discovery.html it covers. */
  lessons: string[];
  /** What it settled, and the question it hands to the next stop. */
  leaves: string;
  /** Rebuilt so you can run it. */
  play?: true;
  /** Why it comes before its date. */
  early?: string;
}
export interface PathState { read(lesson: string): boolean; done(s: Stop): boolean; begun(s: Stop): boolean; href(s: Stop): string; count: number; total: number; next?: Stop; started: boolean }
declare global {
  interface Window {
    /** public/electronics/discovery-path.js, loaded before this. */
    discoveryPath: { eras: { name: string; stops: Stop[] }[]; stops: Stop[]; state(): PathState; lesson(id: string): string; holding(lesson: string): Stop; after(id: string): Stop | undefined; before(id: string): Stop | undefined };
  }
}

export function showPath(box: HTMLElement) {
  const { eras } = window.discoveryPath, now = window.discoveryPath.state(), onto = now.next;
  const card = (s: Stop) => {
    const done = now.done(s), state = done ? "Done" : now.begun(s) ? "Carry on" : s.play ? "Run it" : "Read it";
    const link = el("a", { href: now.href(s) },
      ...(s.play ? [el("img", { src: `/electronics/path/${s.id}.jpg`, alt: "", width: 640, height: 400 })] : []),
      el("time", { textContent: s.when }), el("h3", { textContent: s.asks }), el("p", { textContent: s.who }), ...(done ? [el("p", { className: "leaves", textContent: s.leaves })] : []), ...(s.early ? [el("p", { className: "early", textContent: s.early })] : []), el("span", { textContent: state }));
    return el("li", { id: `stop-${s.id}`, className: `${s.play ? "play" : "read"}${done ? " done" : ""}${s === onto ? " onto" : ""}` }, link);
  };
  box.replaceChildren(
    el("header", {}, el("h1", { textContent: "How we worked out electricity" }), el("p", { textContent: "One story, told in experiments you run yourself. Each stop settles one question and hands you the next." }),
      el("div", { className: "do" }, ...(onto ? [el("a", { className: "go", href: now.href(onto), textContent: `${now.started ? "Carry on:" : "Start with"} ${onto.who}` })] : []), el("small", { textContent: onto ? `${now.count} of ${now.total} stops done` : `All ${now.total} stops done` }))),
    el("div", { id: "road", tabIndex: 0 }, ...eras.map((e) => el("section", {}, el("h2", { textContent: e.name }), el("ol", {}, ...e.stops.map(card))))));
  const road = box.querySelector<HTMLElement>("#road")!;
  road.setAttribute("role", "region");
  road.setAttribute("aria-label", "Timeline");
  const target = onto && box.querySelector<HTMLElement>(`#stop-${onto.id}`);
  if (target && road.scrollWidth > road.clientWidth) road.scrollLeft = target.offsetLeft - road.clientWidth * 0.18;
  // A mouse wheel moves along the road, and lets go at either end so the page still scrolls.
  road.addEventListener("wheel", (e) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || road.scrollWidth <= road.clientWidth) return;
    const end = e.deltaY > 0 ? road.scrollLeft + road.clientWidth >= road.scrollWidth - 1 : road.scrollLeft <= 0;
    if (end) return;
    e.preventDefault();
    road.scrollLeft += e.deltaY;
  }, { passive: false });
}
