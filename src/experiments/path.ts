import { el, progress } from "./lesson";

/** Every stop on the way from measuring sticks to the amplifier, in the order they happened. */
export interface Stop {
  id: string;
  when: string;
  who: string;
  /** The question it answers. */
  asks: string;
  /** The lessons in discovery.html it covers. */
  lessons: string[];
  /** Rebuilt so you can run it. */
  play?: true;
}
export const ERAS: { name: string; stops: Stop[] }[] = [
  { name: "Before electricity", stops: [
    { id: "rods", when: "2600 BC", who: "Egypt’s builders", asks: "How long is it, and how heavy?", lessons: ["scale", "weight"] },
    { id: "lever", when: "3rd century BC", who: "Archimedes", asks: "Why does a long arm win?", lessons: ["lever"] },
    { id: "wedge", when: "1586", who: "Stevin", asks: "When do pushes cancel out?", lessons: ["balance"] },
  ] },
  { name: "A pull with nothing touching", stops: [
    { id: "gilbert", when: "1600", who: "Gilbert", asks: "What makes rubbed amber pull?", lessons: ["static"], play: true },
    { id: "galileo", when: "Early 1600s", who: "Galileo", asks: "How does a falling thing speed up?", lessons: ["motion", "speedup"], play: true },
    { id: "hooke", when: "1678", who: "Hooke", asks: "Can a spring measure a push?", lessons: ["spring"], play: true },
    { id: "newton", when: "1687", who: "Newton", asks: "What does a push really do?", lessons: ["push", "force"], play: true },
    { id: "dufay", when: "1733", who: "Du Fay", asks: "Is there more than one kind of charge?", lessons: ["sign"], play: true },
    { id: "coulomb", when: "1785", who: "Coulomb", asks: "How much harder does closer push?", lessons: ["twist", "share", "distance", "product"], play: true },
  ] },
  { name: "Charge on the move", stops: [
    { id: "rumford", when: "1798", who: "Rumford", asks: "Where does the effort go?", lessons: ["work"] },
    { id: "volta", when: "1800", who: "Volta", asks: "Can you keep charge moving?", lessons: ["voltage"], play: true },
    { id: "orsted", when: "1820", who: "Ørsted", asks: "Does a current do anything to a magnet?", lessons: ["needle"], play: true },
    { id: "schweigger", when: "1820", who: "Schweigger", asks: "How do you see a tiny current?", lessons: ["current"] },
    { id: "ohm", when: "1826", who: "Ohm", asks: "How much gets through a wire?", lessons: ["wire"], play: true },
  ] },
  { name: "Faraday’s years", stops: [
    { id: "faraday-coil", when: "1831", who: "Faraday", asks: "Can a magnet make a current?", lessons: ["coil"], play: true },
    { id: "pixii", when: "1832", who: "Pixii", asks: "What if you keep the magnet spinning?", lessons: ["wave"] },
    { id: "faraday-weigh", when: "1833", who: "Faraday", asks: "Can you weigh electricity?", lessons: ["silver"] },
    { id: "jars", when: "1837", who: "Faraday", asks: "How do you store charge?", lessons: ["storage"] },
    { id: "faraday-lines", when: "1840s", who: "Faraday", asks: "What’s in the empty space?", lessons: ["field"] },
  ] },
  { name: "Circuits", stops: [
    { id: "poggendorff", when: "1841", who: "Poggendorff", asks: "Can you share out a voltage?", lessons: ["divider"] },
    { id: "wheatstone", when: "1843", who: "Wheatstone", asks: "What do two paths do?", lessons: ["parallel", "meter"] },
    { id: "kirchhoff", when: "1845", who: "Kirchhoff", asks: "What happens where wires join?", lessons: ["junction", "loop"] },
    { id: "cable", when: "1858", who: "The Atlantic cable", asks: "Why did the message crawl?", lessons: ["rc"] },
  ] },
  { name: "Electronics", stops: [
    { id: "braun", when: "1874", who: "Braun", asks: "Does everything obey Ohm?", lessons: ["diode"] },
    { id: "millikan", when: "1909", who: "Millikan", asks: "What’s the smallest charge there is?", lessons: ["drop", "count"] },
    { id: "black", when: "1927", who: "Black", asks: "How do you make a clean amplifier?", lessons: ["audio", "gain"] },
  ] },
];
export const STOPS = ERAS.flatMap((e) => e.stops);
/** The next stop you can run, after this one. */
export const nextPlayable = (id: string) => STOPS.slice(STOPS.findIndex((s) => s.id === id) + 1).find((s) => s.play);

export function showPath(box: HTMLElement) {
  const { beats, done } = progress(), playable = STOPS.filter((s) => s.play);
  const onto = playable.find((s) => !done.includes(s.id)), count = playable.filter((s) => done.includes(s.id)).length;
  const card = (s: Stop) => {
    const state = done.includes(s.id) ? "Done" : beats[s.id] ? "Carry on" : "Run it";
    const link = el("a", { href: s.play ? `#${s.id}` : `/electronics/discovery.html#${s.lessons[0]}` },
      ...(s.play ? [el("img", { src: `/electronics/path/${s.id}.jpg`, alt: "", width: 640, height: 400 })] : []),
      el("time", { textContent: s.when }), el("h3", { textContent: s.asks }), el("p", { textContent: s.who }), el("span", { textContent: s.play ? state : "Read the lesson" }));
    return el("li", { id: `stop-${s.id}`, className: `${s.play ? "play" : "read"}${done.includes(s.id) ? " done" : ""}${s === onto ? " onto" : ""}` }, link);
  };
  box.replaceChildren(
    el("header", {}, el("h1", { textContent: "How we worked out electricity" }), el("p", { textContent: "Run the real experiments, in the order they happened. Each one answers a question and leaves the next person a better one." }),
      el("div", { className: "do" }, ...(onto ? [el("a", { className: "go", href: `#${onto.id}`, textContent: count || beats[onto.id] ? `Carry on: ${onto.who}` : `Start with ${onto.who}` })] : []), el("small", { textContent: `${count} of ${playable.length} experiments run. The other stops still open as lessons to read.` }))),
    el("div", { id: "road", tabIndex: 0 }, ...ERAS.map((e) => el("section", {}, el("h2", { textContent: e.name }), el("ol", {}, ...e.stops.map(card))))));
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
