import { SITE_URL, SITE_NAME, ORGANIZATION_ID, WEBSITE_ID } from '@/config/site';
import type { FAQItem } from '@/types/content.types';
import type { ToolContent, ToolMeta } from '@/types/tool.types';
import type { BlogPost, BlogSource } from '@/types/blog.types';
import { getPerson, type Person } from '@/content/people';
import { getBlogCategory } from '@/data/blogCategories';
import { estimateWordCount } from '@/lib/blogUtils';
import { shareImageFor } from '@/lib/seoHead';

/** Only list questions whose answers are visible on the page (scripts/verify-prerender checks this). */
export function faqPageSchema(faqs: FAQItem[], id?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    ...(id ? { '@id': id } : {}),
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.header,
      acceptedAnswer: { '@type': 'Answer', text: f.body },
    })),
  };
}

export function breadcrumbList(items: { name: string; path: string }[], id?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    ...(id ? { '@id': id } : {}),
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: SITE_URL + it.path,
    })),
  };
}

const toolPath = (tool: ToolMeta) => `/tools/${tool.slug}`;
export const toolPageTitle = (tool: ToolMeta) => tool.seoTitle ?? `${tool.name} · VediCosmic`;
export const toolPageDescription = (tool: ToolMeta) => tool.metaDescription ?? tool.description;

/** The works a page draws on, as `citation`: the same list the page shows under "Sources and further reading". */
export function citationOf(sources: readonly BlogSource[] | undefined) {
  return sources?.length ? {
    citation: sources.map((s) => ({
      '@type': 'CreativeWork', name: s.title, ...(s.by ? { creditText: s.by } : {}), ...(s.url ? { url: s.url } : {}),
    })),
  } : {};
}

/**
 * The publisher in full, so a page's own block says who publishes it without needing the site-wide
 * block (a consumer reading one script at a time still gets the name and logo).
 */
export function publisherNode() {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    url: SITE_URL + '/',
    logo: { '@type': 'ImageObject', url: SITE_URL + '/icon-512.png', width: 512, height: 512 },
  };
}

/** Stable @id of a named person, shared by the Organization's founder and every post they wrote. */
export const personId = (id: string) => `${SITE_URL}/#${id}`;

/**
 * One description of a person, built only from src/content/people.ts, used for the Organization's
 * founder and for every post's author so the two can never differ. No sameAs, credentials or image
 * until the owner supplies them.
 */
export function personNode(person: Person) {
  return {
    '@type': 'Person',
    '@id': personId(person.id),
    name: person.name,
    jobTitle: person.role,
    url: `${SITE_URL}/about`,
    worksFor: { '@id': ORGANIZATION_ID },
    ...(person.nameNote ? { description: person.nameNote } : {}),
    ...(person.bio ? { description: person.bio } : {}),
  };
}

/** The page itself: what it is about, where it sits in the site and what its main content is. */
export function webPageSchema(page: {
  path: string; name: string; description: string;
  type?: 'WebPage' | 'CollectionPage' | 'AboutPage' | 'ContactPage';
  dateModified?: string;
  about?: { name: string; sameAs?: string };
  hasBreadcrumb?: boolean;
  mainEntityId?: string;
  /** The page is about the site's organization (the home page, the contact page). */
  aboutOrganization?: boolean;
  /** Name the publisher in full, as a reference page does; other pages leave it to the site-wide node. */
  withPublisher?: boolean;
  /** The works the page lists as its sources. */
  sources?: readonly BlogSource[];
}) {
  const url = SITE_URL + page.path;
  return {
    '@context': 'https://schema.org',
    '@type': page.type ?? 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: page.name,
    description: page.description,
    inLanguage: 'en-IN',
    ...(page.dateModified ? { dateModified: page.dateModified } : {}),
    isPartOf: { '@id': WEBSITE_ID },
    ...(page.about ? { about: { '@type': 'Thing', name: page.about.name, ...(page.about.sameAs ? { sameAs: page.about.sameAs } : {}) } } : {}),
    ...(page.aboutOrganization ? { about: { '@id': ORGANIZATION_ID } } : {}),
    ...(page.withPublisher ? { publisher: publisherNode() } : {}),
    ...citationOf(page.sources),
    ...(page.hasBreadcrumb ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
    ...(page.mainEntityId ? { mainEntity: { '@id': page.mainEntityId } } : {}),
    primaryImageOfPage: { '@type': 'ImageObject', url: SITE_URL + shareImageFor(page.path), width: 1200, height: 630 },
  };
}

/**
 * A working tool, described as a free web application. No ratings or reviews: the site collects
 * none, so it claims none (scripts/check-claims.mjs enforces this).
 */
export function webApplicationSchema(tool: ToolMeta, content?: ToolContent) {
  const url = SITE_URL + toolPath(tool);
  return {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    '@id': `${url}#app`,
    url,
    name: tool.name,
    ...(content?.aliases?.length ? { alternateName: content.aliases } : {}),
    description: toolPageDescription(tool),
    applicationCategory: content?.appCategory ?? 'LifestyleApplication',
    operatingSystem: 'Any',
    browserRequirements: 'Requires JavaScript',
    inLanguage: 'en-IN',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'INR' },
    ...(content?.features.length ? { featureList: content.features } : {}),
    image: SITE_URL + shareImageFor(toolPath(tool)),
    ...(content ? { dateModified: content.lastReviewed } : {}),
    publisher: { '@id': ORGANIZATION_ID },
    isPartOf: { '@id': WEBSITE_ID },
  };
}

/** A list of pages, in order (the tools on a hub). */
export function itemListSchema(items: { name: string; path: string }[], id?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    ...(id ? { '@id': id } : {}),
    numberOfItems: items.length,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      url: SITE_URL + it.path,
    })),
  };
}

/** A procedure someone could follow without the page; the steps must be visible on it. */
export function howToFromSteps(name: string, description: string, steps: { name: string; text: string }[], id?: string) {
  return {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    ...(id ? { '@id': id } : {}),
    name,
    description,
    step: steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
    })),
  };
}

/** Every structured-data object for a tool page, in one place so the page and its tests agree. */
export function toolPageJsonLd(
  tool: ToolMeta, content: ToolContent | undefined, crumbs: { name: string; path: string }[], faqs: FAQItem[],
): object[] {
  const path = toolPath(tool);
  const url = SITE_URL + path;
  const live = tool.status === 'live';
  return [
    webPageSchema({
      path, name: toolPageTitle(tool), description: toolPageDescription(tool),
      dateModified: content?.lastReviewed, about: content?.topic, hasBreadcrumb: true, sources: content?.sources,
      mainEntityId: live ? `${url}#app` : undefined,
    }),
    // Only working tools are described as applications.
    ...(live ? [webApplicationSchema(tool, content)] : []),
    breadcrumbList(crumbs, `${url}#breadcrumb`),
    ...(faqs.length ? [faqPageSchema(faqs, `${url}#faq`)] : []),
    ...(content?.howToUse.asHowTo
      ? [howToFromSteps(content.howToUse.heading, content.lede, content.howToUse.steps, `${url}#howto`)]
      : []),
  ];
}

/** A date-only value gets the India time zone, which is where the site is built and dated. */
const withZone = (d: string) => (/^\d{4}-\d{2}-\d{2}$/.test(d) ? `${d}T00:00:00+05:30` : d);

/** The later of two ISO dates, so dateModified is never earlier than datePublished. */
export function laterDate(published: string, updated?: string): string {
  if (!updated) return published;
  const u = Date.parse(updated);
  const p = Date.parse(published);
  return Number.isNaN(u) || (!Number.isNaN(p) && u < p) ? published : updated;
}

export function blogPostingSchema(post: BlogPost) {
  const author = getPerson(post.authorId);
  const category = getBlogCategory(post.category);
  const url = `${SITE_URL}/blog/${post.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: post.title,
    description: post.excerpt,
    // The post's own 1200x630 share card (scripts/generate-og-images.mjs writes it for every post).
    image: SITE_URL + shareImageFor(`/blog/${post.slug}`),
    datePublished: withZone(post.publishedAt),
    dateModified: withZone(laterDate(post.publishedAt, post.updatedAt)),
    // An unattributed post is credited to the Organization, not a fabricated Person named after the site.
    author: author
      ? personNode(author)
      : { '@id': ORGANIZATION_ID },
    publisher: publisherNode(),
    isPartOf: { '@id': WEBSITE_ID },
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    url,
    ...(category ? { articleSection: category.label } : {}),
    keywords: post.tags.join(', '),
    wordCount: estimateWordCount(post.content),
    inLanguage: 'en-IN',
    speakable: { '@type': 'SpeakableSpecification', cssSelector: ['h1', '[data-speakable]'] },
    // What the article is about, and the works it draws on: the same list as its "Sources and further reading".
    ...(post.topic ? { about: { '@type': 'Thing', name: post.topic.name, ...(post.topic.sameAs ? { sameAs: post.topic.sameAs } : {}) } } : {}),
    ...citationOf(post.sources),
  };
}

/** A listing page (the blog index or a category): the page plus the ordered list of posts on it. */
export function collectionPageSchema(
  page: { path: string; name: string; description: string },
  posts: { title: string; slug: string }[],
) {
  const url = SITE_URL + page.path;
  return {
    ...webPageSchema({ ...page, type: 'CollectionPage', hasBreadcrumb: true }),
    mainEntity: {
      '@type': 'ItemList',
      '@id': `${url}#list`,
      numberOfItems: posts.length,
      itemListElement: posts.map((p, i) => ({
        '@type': 'ListItem', position: i + 1, name: p.title, url: `${SITE_URL}/blog/${p.slug}`,
      })),
    },
  };
}
