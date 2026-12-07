import type { FAQItem } from '@/types/content.types';

export type BlogCategoryId =
  | 'numerology' | 'astrology' | 'energy' | 'cosmology'
  | 'spiritual-living' | 'rituals-festivals' | 'meditation-yoga';

export type BlogContentBlock =
  | { type: 'heading'; level: 2 | 3; text: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; style: 'bullet' | 'number'; items: string[] }
  | { type: 'image'; src: string; alt: string; caption?: string }
  | { type: 'quote'; text: string; attribution?: string }
  | { type: 'callout'; tone: 'info' | 'tip' | 'warning'; title?: string; text: string }
  | { type: 'cta-tool'; toolSlug: string; label?: string }
  | { type: 'internal-link'; postSlug: string; label?: string }
  /** A card to a fixed reference page of the site (numerology or calendar), which is not a blog post or a tool. */
  | { type: 'internal-page'; path: string; label: string; description: string }
  | { type: 'diagram'; id: 'loshu-grid' | 'nakshatra-wheel' | 'chakra-column'; caption?: string }
  | { type: 'divider' };

export interface BlogPost {
  /** Always equal to `slug` — mirrors ToolMeta's id/slug convention. */
  id: string;
  slug: string;
  title: string;
  /** Richer, keyword-forward title used only for <title>/search snippets — falls back to `${title} · VediCosmic`. */
  seoTitle?: string;
  /** Meta description + card summary + search haystack field. */
  excerpt: string;
  category: BlogCategoryId;
  tags: string[];
  /** References a person in src/content/people.ts; shown only when that person is verified. */
  authorId?: string;
  /** ISO date, e.g. '2026-01-15'. */
  publishedAt: string;
  updatedAt?: string;
  /** Manual override; computed via estimateReadingTime() if unset. */
  readingTimeMin?: number;
  /** Falls back to DEFAULT_OG_IMAGE if unset. */
  heroImage?: string;
  isFeatured?: boolean;
  isPinned?: boolean;
  content: BlogContentBlock[];
  relatedToolSlugs?: string[];
  /** Reuses existing FAQItem — feeds faqPageSchema() for AEO + an on-page Accordion. */
  faqs?: FAQItem[];
  /** Always-visible TL;DR bullets, rendered above the fold and marked data-speakable. */
  keyTakeaways?: string[];
  /** A single coherent step-by-step procedure this post teaches — feeds howToSchema(). Populate for
   *  exactly one canonical procedure per post; schema.org HowTo models one sequence, not parallel alternatives. */
  howToSteps?: { name: string; text: string }[];
  /** Name of the HowTo when it differs from the post title (e.g. a post whose steps cover one technique of several). */
  howToName?: string;
}

/**
 * What a list shows of a post: its card, its line under "Related articles", a link card inside
 * another article. It carries none of the article's text, so a page that only lists posts does not
 * download a single article. Made from the post by toMeta() (src/lib/blogMeta.ts).
 */
export type BlogPostMeta = Pick<BlogPost,
  'id' | 'slug' | 'title' | 'excerpt' | 'category' | 'tags' | 'authorId' | 'publishedAt' | 'heroImage' | 'isFeatured' | 'isPinned'
> & {
  /** Always set here: counted from the article's text when the post does not state it. */
  readingTimeMin: number;
  /** Slugs of the posts this one links to with a link card in its text; they are not repeated under "Related articles". */
  linkedSlugs: string[];
};
