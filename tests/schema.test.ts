import { describe, expect, it } from 'vitest';
import { PUBLISHED_BLOG_POSTS } from '@/data/blog';
import { PEOPLE, getPerson } from '@/content/people';
import { SITE_SCHEMA } from '@/components/seo/SiteJsonLd';
import { DateTag, dayFromLongDate } from '@/components/blog/DateTag';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import * as schema from '@/lib/schema';
import { SITE_URL, ORGANIZATION_ID } from '@/config/site';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Rec = Record<string, any>;

describe('one person node', () => {
  const founder = getPerson('parikshiva')!;
  it('is built only from what people.ts holds', () => {
    const node = schema.personNode(founder) as Rec;
    expect(node).toEqual({
      '@type': 'Person', '@id': `${SITE_URL}/#parikshiva`, name: 'Parikshiva', jobTitle: PEOPLE.parikshiva.role,
      url: `${SITE_URL}/about`, worksFor: { '@id': ORGANIZATION_ID }, description: PEOPLE.parikshiva.nameNote,
    });
    for (const key of ['sameAs', 'image', 'hasCredential', 'alumniOf']) expect(node).not.toHaveProperty(key);
  });
  it('is the same object for the Organization founder and every article author', () => {
    const org = SITE_SCHEMA[0] as Rec;
    expect(org.founder).toEqual(schema.personNode(founder));
    for (const post of PUBLISHED_BLOG_POSTS.filter((p) => p.authorId === 'parikshiva').slice(0, 5)) {
      expect((schema.blogPostingSchema(post) as Rec).author).toEqual(org.founder);
    }
  });
});

describe('publisher and page nodes', () => {
  it('a reference-style page names its publisher in full and cites its sources', () => {
    const page = schema.webPageSchema({
      path: '/numerology/mulank-1', name: 'n', description: 'd', withPublisher: true,
      sources: [{ title: 'A work', url: 'https://example.org/w' }, { title: 'A printed work', by: 'An author' }],
    }) as Rec;
    expect(page.publisher).toEqual(schema.publisherNode());
    expect(page.publisher.logo).toEqual({ '@type': 'ImageObject', url: `${SITE_URL}/icon-512.png`, width: 512, height: 512 });
    expect(page.citation).toEqual([
      { '@type': 'CreativeWork', name: 'A work', url: 'https://example.org/w' },
      { '@type': 'CreativeWork', name: 'A printed work', creditText: 'An author' },
    ]);
    expect(schema.webPageSchema({ path: '/x', name: 'n', description: 'd' })).not.toHaveProperty('citation');
  });
  it('the home page is about the Organization, and a contact page is a ContactPage', () => {
    expect((schema.webPageSchema({ path: '/', name: 'n', description: 'd', aboutOrganization: true }) as Rec).about).toEqual({ '@id': ORGANIZATION_ID });
    expect((schema.webPageSchema({ path: '/contact', type: 'ContactPage', name: 'n', description: 'd' }) as Rec)['@type']).toBe('ContactPage');
  });
  it('blog posts no longer emit a HowTo (its steps were never on the page)', () => {
    expect('howToSchema' in schema).toBe(false);
  });
});

describe('dates', () => {
  it('a <time> element carries the day only', () => {
    expect(renderToStaticMarkup(createElement(DateTag, { iso: '2026-12-08' }, 'December 8, 2026'))).toBe('<time dateTime="2026-12-08">December 8, 2026</time>');
    expect(renderToStaticMarkup(createElement(DateTag, { iso: '2026-12-08T10:00:00Z' }, 'x'))).toMatch(/datetime="2026-12-08"/i);
    expect(renderToStaticMarkup(createElement(DateTag, { iso: 'soon' }, 'x'))).toBe('x');
  });
  it('reads the policy pages’ written dates', () => {
    expect(dayFromLongDate('23 October 2026')).toBe('2026-10-23');
    expect(dayFromLongDate('1 March 2027')).toBe('2027-03-01');
    expect(dayFromLongDate('Soon')).toBeUndefined();
  });
  it('an article date gets the India time zone', () => {
    const post = PUBLISHED_BLOG_POSTS[0];
    expect((schema.blogPostingSchema(post) as Rec).datePublished).toBe(`${post.publishedAt}T00:00:00+05:30`);
  });
});
