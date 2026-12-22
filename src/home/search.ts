import type { CatalogueEntry, Subject } from "./types";

export interface Hit extends CatalogueEntry {
  subject: string;
}

/** Catalogue links are relative to the subject's folder; make them work from anywhere. */
export function absolute(subject: Subject, href: string): string {
  return subject.href.replace(/[^/]*$/, "") + href;
}

const fold = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "");

/** Every typed word must appear somewhere in an entry. Matches in the name come first. */
export function search(entries: readonly Hit[], query: string): Hit[] {
  const words = fold(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const inName = (entry: Hit) => words.every((word) => fold(entry.name).includes(word));
  const found = entries.filter((entry) => {
    const text = fold(`${entry.subject} ${entry.kind} ${entry.name} ${entry.words}`);
    return words.every((word) => text.includes(word));
  });
  return [...found.filter(inName), ...found.filter((entry) => !inName(entry))];
}
