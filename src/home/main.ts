import { BRIDGES } from "./bridges";
import { startCurve } from "./curve";
import { progressOf } from "./progress";
import { absolute, search, type Hit } from "./search";
import type { CatalogueEntry, Subject } from "./types";

const FIRST_HITS = 12;
const byId = (id: string) => document.getElementById(id)!;
const subjects = (window as unknown as { siteSubjects: Subject[] }).siteSubjects;

/** Text goes in as text, never as HTML: catalogue names can hold `<` and `&`. */
function make<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Partial<HTMLElementTagNameMap[K]> = {},
  ...children: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const element = Object.assign(document.createElement(tag), props);
  element.append(...children);
  return element;
}

/** A subject whose list fails to load still gets a card; it just can't be searched. */
async function load(subject: Subject): Promise<Hit[]> {
  try {
    const response = await fetch(absolute(subject, "catalogue.json"));
    if (!response.ok) throw new Error(String(response.status));
    const entries = (await response.json()) as CatalogueEntry[];
    return entries.map((entry) => ({ ...entry, subject: subject.name, href: absolute(subject, entry.href) }));
  } catch (error) {
    console.warn(`Could not load the ${subject.name} list`, error);
    return [];
  }
}

function card(subject: Subject, entries: Hit[]): HTMLElement {
  const { done, total, unit, next } = progressOf(subject, entries);
  return make(
    "article",
    { className: "subject" },
    make("h3", {}, make("a", { href: subject.href }, subject.name)),
    make("p", {}, subject.blurb),
    make("progress", { max: Math.max(total, 1), value: done, ariaLabel: `${subject.name} progress` }),
    make(
      "footer",
      {},
      make("span", {}, `${done} of ${total} ${unit}`),
      next ? make("a", { href: next.href }, `Continue: ${next.name}`) : make("a", { href: subject.href }, `Open ${subject.name}`),
    ),
  );
}

function showBridges(all: readonly Hit[]): void {
  const end = (href: string) => {
    const entry = all.find((candidate) => candidate.href === href);
    return entry && make("div", {}, make("small", {}, entry.subject), make("a", { href }, entry.name));
  };
  for (const { from, to, why } of BRIDGES) {
    const [left, right] = [end(from), end(to)];
    if (left && right) byId("bridges").append(make("div", { className: "bridge" }, left, right, make("p", {}, why)));
  }
}

function startSearch(all: readonly Hit[]): void {
  const input = byId("find") as HTMLInputElement;
  const more = byId("more") as HTMLButtonElement;
  const show = (limit: number) => {
    const typing = input.value.trim() !== "";
    const hits = search(all, input.value);
    byId("results").hidden = !typing;
    byId("browse").hidden = typing;
    byId("matches").textContent = hits.length > 0 ? `${hits.length} found` : "Nothing found. Try a shorter word.";
    byId("hits").replaceChildren(
      ...hits
        .slice(0, limit)
        .map((hit) =>
          make("a", { className: "hit", href: hit.href }, make("span", {}, hit.subject), make("span", {}, hit.kind), make("b", {}, hit.name)),
        ),
    );
    more.hidden = hits.length <= limit;
  };
  input.addEventListener("input", () => show(FIRST_HITS));
  more.addEventListener("click", () => show(Infinity));
  show(FIRST_HITS);
}

startCurve();
const lists = await Promise.all(subjects.map(load));
byId("subjects").append(...subjects.map((subject, i) => card(subject, lists[i])));
showBridges(lists.flat());
startSearch(lists.flat());
