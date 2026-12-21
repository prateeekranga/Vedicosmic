import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import EditorialPolicy from '@/pages/legal/EditorialPolicy';
import PrivacyPolicy from '@/pages/legal/PrivacyPolicy';
import TermsOfService from '@/pages/legal/TermsOfService';
import Disclaimer from '@/pages/legal/Disclaimer';
import RefundPolicy from '@/pages/legal/RefundPolicy';
import HowWeCalculate from '@/pages/HowWeCalculate';
import { CONTENTS_FROM } from '@/pages/legal/LegalLayout';
import { DataTable } from '@/components/ui/DataTable';
import { HeadContext, type HeadCollector } from '@/lib/seoHead';
import { STATIC_ROUTES } from '@/content/routes';
import { METHOD_SECTIONS } from '@/content/methodSections';
import { CONTACT_CONTENT } from '@/data/contactContent';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Rec = Record<string, any>;

function render(Page: () => JSX.Element, path: string) {
  const collector: HeadCollector = {};
  const html = renderToStaticMarkup(createElement(HeadContext.Provider, { value: collector },
    createElement(StaticRouter, { location: path }, createElement(Page))));
  return { html, seo: collector.seo, jsonLd: (collector.seo?.jsonLd ?? []) as Rec[] };
}
const text = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim();

const LEGAL_PAGES: [string, () => JSX.Element][] = [
  ['/privacy-policy', PrivacyPolicy], ['/terms', TermsOfService], ['/disclaimer', Disclaimer], ['/refund-policy', RefundPolicy],
  ['/editorial-policy', EditorialPolicy], ['/how-we-calculate', HowWeCalculate],
];

describe('the editorial policy', () => {
  const { html, jsonLd } = render(EditorialPolicy, '/editorial-policy');
  it('is a registered, indexable page', () => {
    expect(STATIC_ROUTES.find((r) => r.path === '/editorial-policy')).toMatchObject({ indexable: true });
  });
  it('has the sections the date labels and the corrections link point at', () => {
    for (const id of ['sources', 'checks', 'dates', 'corrections']) expect(html).toContain(`id="${id}"`);
    expect(html).toContain(`mailto:${CONTACT_CONTENT.email}`);
    for (const href of ['/how-we-calculate#checks', '/disclaimer', '/about']) expect(html).toContain(`href="${href}"`);
  });
  it('stays short and says nothing about who drafts or reviews', () => {
    const body = text(html.slice(html.indexOf('<h2')));
    expect(body.split(' ').length).toBeLessThan(450);
    for (const word of [/\bdraft/i, /\breviewer/i, /\beditors?\b/i, /\bour team\b/i, /\bAI\b/, /\bexpert/i, /\bwritten by\b/i, /\bwithin \d+ (hours|days)/i]) {
      expect(body, String(word)).not.toMatch(word);
    }
  });
  it('writes a WebPage, and no breadcrumb list for a trail the page does not show', () => {
    expect(jsonLd.map((n) => n['@type'])).toEqual(['WebPage']);
    expect(jsonLd[0].breadcrumb).toBeUndefined();
    expect(html).not.toContain('aria-label="Breadcrumb"');
    expect(jsonLd[0].dateModified).toBe('2026-12-20');
  });
});

describe('legal and method pages', () => {
  for (const [path, Page] of LEGAL_PAGES) {
    it(`${path}: numerals are outside the headings, the date is a <time>, a long page folds its sections into a list for phones`, () => {
      const { html, jsonLd } = render(Page, path);
      const headings = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/g)].map((m) => m[1]);
      expect(headings.length).toBeGreaterThan(0);
      for (const h of headings) expect(h, `heading text "${h}"`).not.toMatch(/^\d/);
      expect(html).toMatch(/Last updated <time dateTime="\d{4}-\d{2}-\d{2}">/);
      expect(jsonLd.map((n) => n['@type'])).toEqual(['WebPage']);
      expect(jsonLd[0].dateModified).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const contents = html.match(/<nav aria-label="On this page" data-testid="page-contents"[\s\S]*?<\/nav>/)?.[0];
      if (headings.length >= CONTENTS_FROM) {
        const links = [...(contents ?? '').matchAll(/<a href="#([^"]+)"/g)].map((m) => m[1]);
        expect(links, 'one link for each section').toHaveLength(headings.length);
        for (const id of links) expect(html, id).toContain(`<h2 id="${id}"`);
      } else {
        expect(contents, 'a short page needs no list').toBeUndefined();
      }
    });
  }
});

describe('the method page', () => {
  const { html } = render(HowWeCalculate, '/how-we-calculate');
  it('keeps every section id the tool pages link to, and adds the new ones', () => {
    for (const id of Object.keys(METHOD_SECTIONS)) expect(html, id).toContain(`id="${id}"`);
    for (const id of ['numerology-tables', 'changes', 'checks', 'limits']) expect(html).toContain(`id="${id}"`);
  });
  it('lists dated changes, newest first, at most eight', () => {
    const items = [...html.slice(html.indexOf('id="changes"')).matchAll(/<time dateTime="(\d{4}-\d{2}-\d{2})">/g)].map((m) => m[1]);
    expect(items.length).toBeGreaterThan(0);
    expect(items.length).toBeLessThanOrEqual(8);
    expect(items).toEqual([...items].sort().reverse());
    expect(items[0]).toBe('2026-12-20');
  });
  it('covers the pair tables, marriage years, money, name totals and the Kundali Matching tables', () => {
    const body = text(html);
    for (const phrase of ['81 pairings', 'Vivah Mulank', 'Money', 'Name totals', 'Kundali Matching uses none']) expect(body).toContain(phrase);
  });
});

describe('the privacy policy', () => {
  it('no longer says the fonts come from Google, and says what the database request is', () => {
    const body = text(render(PrivacyPolicy, '/privacy-policy').html);
    expect(body).not.toMatch(/Google Fonts/);
    expect(body).toContain('served from this site itself');
    expect(body).toContain('Supabase');
  });
});

describe('DataTable', () => {
  it('is a captioned table with column headings and row headings', () => {
    const out = renderToStaticMarkup(createElement(StaticRouter, { location: '/' }, createElement(DataTable, { caption: 'Cap', head: ['A', 'B'], rows: [['x', '1'], ['y', '2']] })));
    expect(out).toContain('<caption');
    expect(out.match(/<th scope="col"/g)).toHaveLength(2);
    expect(out.match(/<th scope="row"/g)).toHaveLength(2);
    expect(out).not.toContain('role="region"');
  });
});
