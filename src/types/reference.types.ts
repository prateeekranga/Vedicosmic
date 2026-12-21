import type { FAQItem } from '@/types/content.types';
import type { BlogSource } from '@/types/blog.types';

/** A link to another page of the site, with an optional line saying what is there. */
export interface RefLink { to: string; label: string; note?: string }

/**
 * One block of a reference page. Every string is plain text, with no markup and no links inside it
 * (links live in `links` blocks), so the page, its structured data and its tests read the same text.
 */
export type RefBlock =
  | { kind: 'p'; text: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  /** Label and value pairs, set in two aligned columns. */
  | { kind: 'facts'; rows: { label: string; value: string }[] }
  /** A table; the first column is the row heading. `links`, one per row, turns that heading into a link (null for none). */
  | { kind: 'table'; caption: string; head: string[]; rows: string[][]; links?: (string | null)[] }
  /** A caution, a source or a limit, set apart from the reading. */
  | { kind: 'note'; text: string }
  | { kind: 'links'; items: RefLink[] }
  /** The 3×3 Lo Shu square with some numbers marked. */
  | { kind: 'square'; mark: number[]; soft?: number[]; caption: string }
  /**
   * A 9 × 9 grid of pages reached by two numbers, rows 1 to 9 down and columns 1 to 9 across, such as
   * the 81 Mulank and Bhagyank pairs. `cell` is the text of a cell (the default is "row·col") and
   * `current` marks the page being read.
   */
  | { kind: 'matrix'; caption: string; rowLabel: string; colLabel: string; href: (row: number, col: number) => string; cell?: (row: number, col: number) => string; current?: [number, number] };

export interface RefSection {
  /** The section's anchor. */
  id: string;
  heading: string;
  /** A shorter name for the page menu. */
  menu?: string;
  blocks: RefBlock[];
}

/**
 * A reference page: a fixed answer to a question people search for (what a missing 5 means, what
 * Mulank 4 with Bhagyank 8 is read as, when Ekadashi falls in 2027), built from the same data the
 * calculators use so the page and the tool can never disagree.
 */
export interface RefPage {
  /** The page's URL path, e.g. `/numerology/missing-number-5`. */
  path: string;
  /** The group it belongs to, for sitemaps and tests. */
  family: string;
  /** 30–60 characters. */
  title: string;
  /** 70–160 characters. */
  description: string;
  h1: string;
  /** The small label over the heading, also printed on the share card. */
  eyebrow: string;
  /** One line under the heading on the share card. */
  sub: string;
  /** The answer, in two or three sentences, before anything else. */
  lede: string;
  /** 'YYYY-MM-DD': the day the page's data and wording were last checked. */
  lastReviewed: string;
  /** A number shown as a coloured badge beside the heading. */
  badge?: { text: string; fill: string; ink: string };
  /** The few facts a visitor wants at a glance. */
  glance?: { label: string; value: string }[];
  /** The calculator that works this out for the visitor's own date or name. */
  cta?: { to: string; label: string; text: string };
  sections: RefSection[];
  faqHeading: string;
  faqs: FAQItem[];
  /** Where the page's method and wording come from, shown at its foot. */
  source: string;
  /**
   * The published works `source` names, listed under it with a link where one is known. Only an
   * address already checked; left out rather than guessed.
   */
  sources?: BlogSource[];
  crumbs: { name: string; path: string }[];
  related: RefLink[];
  /** What the page is about, for structured data. */
  about?: { name: string; sameAs?: string };
  /**
   * Set only on a page that is true for one day (the panchang of a city). `date` is the day the page
   * was worked out for, `zone` the page's time zone, `to` where today's version is. The browser
   * shows a notice when that day is no longer today in that zone; the static HTML never does.
   */
  dated?: { date: string; zone: string; to: string; label: string };
}

/** One page of a family, listed by its address and built only when it is asked for. */
export interface RefEntry { path: string; family: string; build: () => RefPage }

/** A matrix block with every link and cell text worked out. */
export interface PlainMatrix {
  kind: 'matrix'; caption: string; rowLabel: string; colLabel: string;
  /** hrefs[row - 1][col - 1] and cells[row - 1][col - 1], for rows and columns 1 to 9. */
  hrefs: string[][]; cells: string[][];
  current?: [number, number];
}
export type PlainBlock = Exclude<RefBlock, { kind: 'matrix' }> | PlainMatrix;
export interface PlainSection extends Omit<RefSection, 'blocks'> { blocks: PlainBlock[] }

/**
 * A reference page as plain data, with no functions in it: what the page template renders. The
 * static build saves it inside the page and beside it, so the browser never has to load the
 * builders or the engines behind them.
 */
export interface PlainRefPage extends Omit<RefPage, 'sections'> {
  sections: PlainSection[];
  /** The path of the page's share card. */
  image: string;
}
