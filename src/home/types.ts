/** One findable thing. Every subject publishes a `catalogue.json` holding a list of these. */
export interface CatalogueEntry {
  /** Short label shown beside the name, e.g. "Stage 3" or "Course 01.06". */
  kind: string;
  name: string;
  /** Extra words to find it by. */
  words: string;
  /** Relative to the subject's folder. */
  href: string;
}

/** A row of `window.siteSubjects`, defined in public/site-bar.js. */
export interface Subject {
  id: string;
  name: string;
  href: string;
  blurb: string;
}
