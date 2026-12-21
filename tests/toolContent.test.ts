/**
 * The written content of tool pages and hubs: lengths search engines accept, links that point
 * somewhere real, no question or sentence reused across pages, and worked examples that still
 * match what the calculators give.
 */
import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import vectors from './golden/numerology.vectors.json';
import { TOOLS, FEATURED_TOOLS, getTool, liveTools } from '@/content/routes';
import { ALL_TOOL_CONTENT, getToolContent } from '@/content/toolContent';
import { TOOL_CONTENT_SLUGS, preloadToolContent, readToolContent } from '@/content/toolContent/loader';
import { TOOL_GUIDES } from '@/content/toolGuides';
import { TOOL_HUBS, TOOLS_INDEX } from '@/content/toolHubs';
import { HUB_LINKS, hubLink } from '@/content/hubLinks';
import { METHOD_SECTIONS } from '@/content/methodSections';
import { NUMEROLOGY_REFERENCE_CASES } from '@/content/referenceChecks';
import { getToolFaqs } from '@/data/toolFaqs';
import { biorhythm } from '@/lib/format';
import { calendarDaysAlive } from '@/tools/BiorhythmTool';
import { DIRS, ROOMS } from '@/tools/VastuTool';
import {
  DEFAULT_OPTIONS as CHAKRA_DEFAULTS, DEFAULT_VOLUME as CHAKRA_VOLUME, ISOCHRONIC_DEPTH, PRESET_FREQUENCIES,
  PRESET_XFADE_SEC, RECORD_MAX_SECONDS, SLEEP_CHOICES, SLEEP_FADEOUT_SEC,
} from '@/lib/chakraPlayerCore';
import { CHAKRAS, chakraScores, chakraStatus } from '@/data/chakras';
import { MANTRAS } from '@/data/mantras';
import { YANTRAS } from '@/data/yantras';
import { CRYSTALS, INTENTIONS } from '@/data/crystals';
import { TAROT_DECK } from '@/data/tarot';
import { DEITIES } from '@/data/deities';
import { RASHI_LORD } from '@/data/ashtakoot';
import { rashiDistance } from '@/lib/ashtakoot';
import { BLOG_POSTS } from '@/data/blog';
import { HOME_CONTENT } from '@/data/homeContent';
import { CONTACT_CONTENT } from '@/data/contactContent';
import { toolPageDescription, toolPageJsonLd, toolPageTitle } from '@/lib/schema';
import { toolCrumbs, toolFaqs } from '@/pages/ToolPage';
import {
  analyseMobile, chaldeanName, expression, lifePath, loShu, normalizeName, soulUrge,
} from '@/engine/numerology';

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length;
const live = liveTools();
const liveSlugs = new Set(live.map((t) => t.slug));

describe('titles and descriptions', () => {
  const pages = [
    ...TOOLS.filter((t) => t.indexable).map((t) => ({ path: `/tools/${t.slug}`, title: toolPageTitle(t), description: toolPageDescription(t), h1: t.h1 ?? t.name })),
    ...TOOL_HUBS.map((h) => ({ path: h.path, title: h.title, description: h.description, h1: h.h1 })),
    { path: TOOLS_INDEX.path, title: TOOLS_INDEX.title, description: TOOLS_INDEX.description, h1: TOOLS_INDEX.h1 },
  ];

  it('fit the lengths search results show, and are unique', () => {
    const titles = new Set<string>(), descriptions = new Set<string>(), headings = new Set<string>();
    for (const p of pages) {
      expect(p.title.length, `${p.path} title "${p.title}"`).toBeGreaterThanOrEqual(30);
      expect(p.title.length, `${p.path} title "${p.title}"`).toBeLessThanOrEqual(60);
      expect(p.description.length, `${p.path} description`).toBeGreaterThanOrEqual(70);
      expect(p.description.length, `${p.path} description`).toBeLessThanOrEqual(160);
      expect(titles.has(p.title), `${p.path} title is reused`).toBe(false);
      expect(descriptions.has(p.description), `${p.path} description is reused`).toBe(false);
      expect(headings.has(p.h1), `${p.path} h1 is reused`).toBe(false);
      expect(p.h1, `${p.path} h1 equals its title`).not.toBe(p.title);
      titles.add(p.title); descriptions.add(p.description); headings.add(p.h1);
    }
  });

  it('never claim a rating, a best or a guarantee', () => {
    for (const p of pages) {
      expect(`${p.title} ${p.description}`, p.path).not.toMatch(/\b(best|most accurate|100%|guarantee|#1|top-rated)\b/i);
    }
  });
});

describe('tool page content', () => {
  it('belongs to a live tool and is complete', () => {
    for (const c of ALL_TOOL_CONTENT) {
      const tool = getTool(c.slug);
      expect(tool?.status, c.slug).toBe('live');
      expect(c.lastReviewed, c.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(c.lastReviewed <= new Date().toISOString().slice(0, 10), `${c.slug} reviewed in the future`).toBe(true);
      expect(words(c.lede), `${c.slug} lede`).toBeGreaterThanOrEqual(25);
      expect(words(c.lede), `${c.slug} lede`).toBeLessThanOrEqual(55);
      expect(c.toolHeading, c.slug).not.toBe(tool!.h1 ?? tool!.name);
      expect(c.faq.items.length, `${c.slug} FAQ count`).toBeGreaterThanOrEqual(5);
      expect(c.faq.items.length, `${c.slug} FAQ count`).toBeLessThanOrEqual(7);
      expect(c.features.length, `${c.slug} features`).toBeGreaterThanOrEqual(3);
      expect(c.features.length, `${c.slug} features`).toBeLessThanOrEqual(6);
      expect(c.howToUse.steps.length, `${c.slug} steps`).toBeGreaterThanOrEqual(3);
      expect(c.howToRead.items.length, `${c.slug} reading items`).toBeGreaterThanOrEqual(3);
      const headings = [tool!.h1 ?? tool!.name, c.toolHeading, c.about.heading, c.howToUse.heading, c.howToRead.heading, c.method.heading, c.faq.heading];
      expect(new Set(headings).size, `${c.slug} repeats a heading`).toBe(headings.length);
    }
  });

  it('has enough unique words to stand as a page', () => {
    for (const c of ALL_TOOL_CONTENT) {
      const text = [
        c.lede, ...c.about.paragraphs, ...c.howToUse.steps.flatMap((s) => [s.name, s.text]),
        ...c.howToRead.items.flatMap((i) => [i.term, i.text]), ...c.method.paragraphs, c.method.example ?? '',
        ...(c.method.limits ?? []), ...c.faq.items.flatMap((f) => [f.header, f.body]),
      ].join(' ');
      expect(words(text), `${c.slug} word count`).toBeGreaterThanOrEqual(450);
      expect(words(text), `${c.slug} word count`).toBeLessThanOrEqual(1500);
    }
  });

  it('links related tools that exist, are live, and link back often enough', () => {
    const inbound = new Map<string, number>();
    for (const c of ALL_TOOL_CONTENT) {
      expect(c.relatedTools.length, `${c.slug} related tools`).toBeGreaterThanOrEqual(3);
      expect(c.relatedTools.length, `${c.slug} related tools`).toBeLessThanOrEqual(4);
      for (const r of c.relatedTools) {
        expect(liveSlugs.has(r.slug), `${c.slug} → ${r.slug}`).toBe(true);
        expect(r.slug, `${c.slug} links to itself`).not.toBe(c.slug);
        expect(words(r.why), `${c.slug} → ${r.slug} reason`).toBeGreaterThanOrEqual(6);
        expect(words(r.why), `${c.slug} → ${r.slug} reason`).toBeLessThanOrEqual(18);
        inbound.set(r.slug, (inbound.get(r.slug) ?? 0) + 1);
      }
    }
    for (const c of ALL_TOOL_CONTENT) {
      expect(inbound.get(c.slug) ?? 0, `${c.slug} is recommended by other tools`).toBeGreaterThanOrEqual(2);
    }
  });

  it('points its method link at a real section of How we calculate', () => {
    for (const c of ALL_TOOL_CONTENT) {
      if (!c.method.anchor) continue;
      expect(METHOD_SECTIONS[c.method.anchor], `${c.slug} → #${c.method.anchor}`).toBeDefined();
      expect(METHOD_SECTIONS[c.method.anchor], `${c.slug} is listed under #${c.method.anchor}`).toContain(c.slug);
    }
    for (const [id, slugs] of Object.entries(METHOD_SECTIONS)) {
      for (const slug of slugs) expect(liveSlugs.has(slug), `#${id} lists ${slug}`).toBe(true);
    }
  });

  it('never repeats a sentence between two tool pages', () => {
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const c of ALL_TOOL_CONTENT) {
      const text = [c.lede, ...c.about.paragraphs, ...c.howToUse.steps.map((s) => s.text), ...c.howToRead.items.map((i) => i.text),
        ...c.method.paragraphs, ...(c.method.limits ?? []), ...c.faq.items.map((f) => f.body)].join(' ');
      for (const sentence of text.split(/(?<=[.?!])\s+/).filter((s) => words(s) >= 8)) {
        const other = seen.get(sentence);
        if (other && other !== c.slug) clashes.push(`${other} and ${c.slug}: ${sentence}`);
        seen.set(sentence, c.slug);
      }
    }
    expect(clashes).toEqual([]);
  });
});

describe('tool page content in the browser', () => {
  it('is one file per tool, named after its slug, so a page fetches its own copy and no other', async () => {
    expect([...TOOL_CONTENT_SLUGS].sort()).toEqual(ALL_TOOL_CONTENT.map((c) => c.slug).sort());
    for (const content of ALL_TOOL_CONTENT) {
      // Before the file arrives the page waits: React is handed the pending fetch.
      let waited: unknown;
      try { readToolContent(content.slug); } catch (thrown) { waited = thrown; }
      expect(waited, content.slug).toBeInstanceOf(Promise);
      await preloadToolContent(content.slug);
      expect(readToolContent(content.slug), content.slug).toBe(content);
    }
  });

  it('gives a tool without a copy file nothing, without waiting', async () => {
    expect(readToolContent('no-such-tool')).toBeUndefined();
    await preloadToolContent('no-such-tool');
    expect(readToolContent('no-such-tool')).toBeUndefined();
  });
});

describe('questions', () => {
  it('are asked once on the whole site', () => {
    const all: [string, string][] = [
      ...HOME_CONTENT.faqs.map((f): [string, string] => ['home', f.header]),
      ...CONTACT_CONTENT.faqs.map((f): [string, string] => ['contact', f.header]),
      ...TOOLS_INDEX.faqs.map((f): [string, string] => ['/tools', f.header]),
      ...live.flatMap((t) => toolFaqs(t, getToolContent(t.slug)).map((f): [string, string] => [`/tools/${t.slug}`, f.header])),
      ...BLOG_POSTS.flatMap((p) => (p.faqs ?? []).map((f): [string, string] => [`/blog/${p.slug}`, f.header])),
    ];
    const seen = new Map<string, string>();
    const clashes: string[] = [];
    for (const [where, q] of all) {
      const key = q.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
      if (seen.has(key)) clashes.push(`"${q}" on ${seen.get(key)} and ${where}`);
      seen.set(key, where);
    }
    expect(clashes).toEqual([]);
  });

  it('keep the old per-tool questions only for tools that have no page content yet', () => {
    for (const t of live) {
      if (!getToolContent(t.slug)) expect(getToolFaqs(t.id).length, `${t.slug} has a question`).toBeGreaterThan(0);
    }
  });
});

describe('structured data', () => {
  it('describes each tool page consistently', () => {
    for (const t of TOOLS) {
      const content = getToolContent(t.slug);
      const crumbs = toolCrumbs(t);
      const ld = toolPageJsonLd(t, content, crumbs, toolFaqs(t, content)) as Record<string, unknown>[];
      const types = ld.map((o) => o['@type']);
      expect(types.filter((x) => x === 'WebPage'), t.slug).toHaveLength(1);
      expect(types.filter((x) => x === 'BreadcrumbList'), t.slug).toHaveLength(1);
      expect(types.filter((x) => x === 'WebApplication').length, t.slug).toBe(t.status === 'live' ? 1 : 0);
      expect(JSON.stringify(ld), `${t.slug} claims a rating`).not.toMatch(/aggregateRating|"review"|ratingValue/);
      expect(crumbs[crumbs.length - 1]).toEqual({ name: t.name, path: `/tools/${t.slug}` });
      if (content?.howToUse.asHowTo) expect(types).toContain('HowTo');
    }
  });
});

describe('hubs, featured tools and guides', () => {
  it('give every category a hub whose guide points at its own live tools', () => {
    expect(TOOL_HUBS.map((h) => h.id).sort()).toEqual([...new Set(TOOLS.map((t) => t.category))].sort());
    for (const hub of TOOL_HUBS) {
      expect(words(hub.intro.join(' ')), `${hub.id} intro`).toBeGreaterThanOrEqual(100);
      for (const item of hub.guide.items) {
        const tool = getTool(item.toolSlug);
        expect(tool?.status, `${hub.id} guide → ${item.toolSlug}`).toBe('live');
        expect(tool?.category, `${hub.id} guide → ${item.toolSlug}`).toBe(hub.id);
      }
    }
  });

  it('list the same hubs, in the same order, in the menu and footer as there are hub pages', () => {
    // The menu, the footer and the 404 page read hubLinks.ts so that they don't load the hubs' text.
    expect(HUB_LINKS.map((h) => h.id)).toEqual(TOOL_HUBS.map((h) => h.id));
    for (const hub of TOOL_HUBS) expect(hubLink(hub.id)).toEqual({ id: hub.id, label: hub.label, path: hub.path });
  });

  it('feature only live tools', () => {
    for (const f of FEATURED_TOOLS) expect(liveSlugs.has(f.slug), f.slug).toBe(true);
  });

  it('list exactly the guides that name each tool', () => {
    const expected: Record<string, string[]> = {};
    for (const post of BLOG_POSTS) {
      for (const slug of post.relatedToolSlugs ?? []) (expected[slug] ??= []).push(post.slug);
    }
    expect(TOOL_GUIDES).toEqual(expected);
  });
});

describe('worked examples still match the calculators', () => {
  const example = (slug: string) => getToolContent(slug)!.method.example!;
  const faq = (slug: string, id: string) => getToolContent(slug)!.faq.items.find((f) => f.id === id)!.body;

  it('Numerology Calculator, the Lo Shu part: 15 August 1990, female', () => {
    const r = loShu({ y: 1990, m: 8, d: 15 }, 'female');
    const text = example('numerology');
    expect(text).toContain(`The Driver is ${r.driver} and the Conductor is ${r.conductor}`);
    expect(text).toContain(`read as Kua ${r.kua!.mansion}`);
    expect(r.kua!.raw).toBe(5);
    expect(text).toContain(`${r.full.missing.slice(0, -1).join(', ')} and ${r.full.missing[r.full.missing.length - 1]} are missing`);
    expect([r.full.counts[1], r.full.counts[5], r.full.counts[6], r.full.counts[8], r.full.counts[9]]).toEqual([2, 1, 2, 2, 2]);
    const other = loShu({ y: 1990, m: 11, d: 23 }, null);
    expect(faq('numerology', 'num-driver')).toContain(`Driver ${other.driver} (2 + 3) and Conductor ${other.conductor}`);
  });

  it('Life Path: 23 November 1990 and 15 August 1990', () => {
    expect(example('life-path')).toContain(`so the Life Path is ${lifePath({ y: 1990, m: 11, d: 23 }).value}`);
    const lp = lifePath({ y: 1990, m: 8, d: 15 });
    expect(faq('life-path', 'lp-how')).toContain(`${lp.parts.map((p) => p.reduced).join(' + ')} = 15, and 1 + 5 = ${lp.value}`);
  });

  it('Numerology calculator: John Smith', () => {
    const name = normalizeName('John Smith');
    expect(example('numerology')).toContain(`The Expression number is 2 + 6 = ${expression(name)!.value}`);
    expect(example('numerology')).toContain(`so the Soul Urge is ${soulUrge(name)!.value}`);
  });

  it('Chaldean: Meera, an ordinary given name from the example-names list', () => {
    const r = chaldeanName('Meera')!;
    expect(r.compound).toBe(17);
    expect(r.root).toBe(8);
    expect(example('chaldean')).toContain(`The compound number is 4 + 5 + 5 + 2 + 1 = ${r.compound}`);
    expect(example('chaldean')).toContain(`gives the root ${r.root}`);
  });

  it('Mobile number: 98765 43210', () => {
    const r = analyseMobile('98765 43210')!;
    expect(example('mobile-numerology')).toContain(`the digits add to ${r.total}`);
    expect(example('mobile-numerology')).toContain(`so the root is ${r.root}`);
    expect(r.frequency.every((n) => n === 1)).toBe(true);
  });

  /** Numbers the tool keeps in code that is not exported are read from its source file. */
  const source = (file: string) => fs.readFileSync(`src/tools/${file}`, 'utf8');
  const allText = (slug: string) => JSON.stringify(getToolContent(slug));
  const numbersIn = (re: RegExp, text: string) => [...text.matchAll(re)].map((m) => Number(m[1]));

  it('Biorhythm: born 15 August 1990, read on 1 December 2026', () => {
    const days = calendarDaysAlive('1990-08-15', new Date(2026, 11, 1, 12));
    expect(days).toBe(13257);
    const text = example('biorhythm');
    expect(text).toContain('13,257 days later');
    const parts = [[23, 576, 9, 63], [28, 473, 13, 22], [33, 401, 24, -99]] as const;
    for (const [cycle, whole, rest, shown] of parts) {
      expect(cycle * whole + rest).toBe(days);
      expect(Math.round(biorhythm(days, cycle) * 100)).toBe(shown);
      expect(text).toContain(`13,257 = ${cycle} × ${whole} + ${rest}`);
      expect(text).toContain(`shown as ${shown < 0 ? '−' : '+'}${Math.abs(shown)}`);
    }
  });

  it('Kundali Matching: the example pair is 5 and 9 apart, with friendly lords', () => {
    const text = example('kundali-matching');
    const tula = 6, mithuna = 2;
    expect([rashiDistance(tula, mithuna), rashiDistance(mithuna, tula)].sort()).toEqual([5, 9]);
    expect([RASHI_LORD[tula], RASHI_LORD[mithuna]]).toEqual(['Venus', 'Mercury']);
    expect(text).toContain('Tula and Mithuna stand 5 and 9 apart');
    expect(text).toContain('Venus and Mercury');
  });

  it('Chakra Frequency Player: the tone of every chakra and the Sleep Mix', () => {
    const text = JSON.stringify(getToolContent('chakra-frequency-player')!.howToRead);
    const names = ['Root', 'Sacral', 'Solar Plexus', 'Heart', 'Throat', 'Third Eye', 'Crown'];
    const ids = ['root', 'sacral', 'solar', 'heart', 'throat', 'third-eye', 'crown'] as const;
    expect(CHAKRAS.map((c) => c.name)).toEqual(names);
    ids.forEach((id, i) => expect(text, names[i]).toContain(`${CHAKRAS[i].sanskrit}) ${PRESET_FREQUENCIES[id]} Hz`));
    expect(PRESET_FREQUENCIES.sleep).toBe(174);
    expect(Math.min(...ids.map((id) => PRESET_FREQUENCIES[id]))).toBe(396);
    expect(Math.max(...ids.map((id) => PRESET_FREQUENCIES[id]))).toBe(963);
    expect(allText('chakra-frequency-player')).toContain('174 Hz');
    // The defaults, the volume and the timings the copy states are the ones the player uses.
    expect(CHAKRA_DEFAULTS).toEqual({ binauralOn: false, beatHz: 6, isochronicOn: false, pulseHz: 5 });
    expect(text).toContain(`defaults to ${CHAKRA_DEFAULTS.beatHz} Hz`);
    expect(text).toContain(`${CHAKRA_DEFAULTS.pulseHz} Hz by default`);
    expect(allText('chakra-frequency-player')).toContain(`starts at ${Math.round(CHAKRA_VOLUME * 100)} per cent`);
    expect(allText('chakra-frequency-player')).toContain(`fades out over ${['zero', 'one', 'two', 'three', 'four', 'five', 'six'][SLEEP_FADEOUT_SEC]} seconds`);
  });

  it('Kundalini: the tones and the time at each centre', () => {
    const text = JSON.stringify(getToolContent('kundalini')!.howToRead);
    expect(text).toContain('396 Hz');
    expect(text).toContain('963');
    const tool = source('KundaliniTool.tsx');
    expect(tool).toContain('const PER_CHAKRA = [30, 45, 60, 90];');
    expect(text).toContain('3:30, 5:15, 7:00 or 10:30');
    expect([30, 45, 60, 90].map((s) => `${Math.floor((s * 7) / 60)}:${String((s * 7) % 60).padStart(2, '0')}`)).toEqual(['3:30', '5:15', '7:00', '10:30']);
  });

  it('Chakra Test: 21 questions, three per chakra, and the scoring bands', () => {
    expect(CHAKRAS.flatMap((c) => c.questions)).toHaveLength(21);
    CHAKRAS.forEach((c) => expect(c.questions, c.name).toHaveLength(3));
    const bands = (raw: number) => chakraStatus(raw).label;
    expect([3, 6].map(bands)).toEqual(['Blocked', 'Blocked']);
    expect([7, 10].map(bands)).toEqual(['Partially Open', 'Partially Open']);
    expect([11, 12].map(bands)).toEqual(['Balanced', 'Balanced']);
    const lowest = chakraScores(Array(21).fill(1));
    expect(lowest[0]).toEqual({ raw: 3, percent: 25 });
    expect(chakraScores(Array(21).fill(4))[0]).toEqual({ raw: 12, percent: 100 });
    const text = JSON.stringify(getToolContent('chakra-assessment')!.howToRead) + JSON.stringify(getToolContent('chakra-assessment')!.method);
    for (const s of ['3 to 6 out of 12', '7 to 10', '11 or 12', 'starting at 25 per cent', 'A total of 6 or less is labelled Blocked, 7 to 10 Partially Open and 11 or more Balanced']) expect(text).toContain(s);
  });

  it('Japa counter: eight mantras named as the page names them, in rounds of 108', () => {
    expect(MANTRAS.map((m) => m.name)).toEqual(['Gayatri Mantra', 'Om Namah Shivaya', 'Maha Mrityunjaya', 'Om Mani Padme Hum', 'Saraswati Mantra', 'Shanti Mantra', 'Durga Mantra', 'Hare Krishna Maha-Mantra']);
    expect(allText('mantra-timer')).toContain('Gayatri, Om Namah Shivaya, Maha Mrityunjaya, Om Mani Padme Hum, Saraswati, Shanti, Durga and Hare Krishna');
    expect(source('MantraTimerTool.tsx')).toMatch(/108/);
    expect(allText('mantra-timer')).toContain('0 to 107');
  });

  it('Pranayama: the rounds on offer and the length of a round', () => {
    const tool = source('PranayamaTool.tsx');
    const rounds = [...tool.matchAll(/id: '(\w+)', name: [^\n]*?rounds: \[([\d, ]+)\]/g)].map((m) => [m[1], m[2].split(',').map(Number)]);
    expect(rounds).toEqual([['box', [6, 8, 12]], ['478', [4, 6, 8]], ['nadi', [4, 6, 9]], ['bhastrika', [2, 3, 4]], ['calm', [8, 12, 16]]]);
    const text = JSON.stringify(getToolContent('pranayama')!.howToRead);
    for (const s of ['Choose 6, 8 or 12 rounds', 'Choose 4, 6 or 8 rounds', 'with 4, 6 or 9 rounds', 'with 2, 3 or 4 rounds', 'with 8, 12 or 16 rounds']) expect(text).toContain(s);
    const mmss = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    expect([mmss(8 * 16), mmss(6 * 19), mmss(6 * 28)]).toEqual(['2:08', '1:54', '2:48']);
    expect(text).toContain('eight rounds take 2:08');
    expect(text).toContain('Six rounds take 1:54');
    expect(allText('pranayama')).toContain('six of nadi shodhana take 2:48');
    expect(text).toContain('A round is 52 seconds');
    expect(2 * 15 + 4 + 12 + 6).toBe(52);
  });

  it('Urge SOS: the five steps add to 2 minutes 27 seconds, and the eight milestones', () => {
    const tool = source('UrdhvaTool.tsx');
    const sos = tool.slice(tool.indexOf('const SOS: SosStep[]'), tool.indexOf('export function phaseAtElapsed'));
    const secs = numbersIn(/id: '\w+', secs: (\d+)/g, sos);
    expect(secs).toEqual([10, 60, 40, 25, 12]);
    expect(secs.reduce((a, b) => a + b, 0)).toBe(147);
    const text = JSON.stringify(getToolContent('urdhva')!.howToRead);
    expect(text).toContain('five steps lasting 2 minutes 27 seconds');
    expect(text).toContain('watch the urge for 10 seconds, breathe in for 4 and out for 6 for 60 seconds, picture energy rising up the spine for 40, repeat Om Namah Shivaya silently for 25, and ground yourself for 12');
    const milestones = numbersIn(/\{ d: (\d+), t: /g, tool);
    expect(milestones).toEqual([1, 3, 7, 14, 21, 30, 60, 90]);
    expect(text).toContain('days 1, 3, 7, 14, 21, 30, 60 and 90');
    expect(tool).toContain('maxLength={140}');
    expect(text).toContain('up to 140 characters');
  });

  it('Trataka: four objects, five colours and five durations', () => {
    const tool = source('TratakTool.tsx');
    expect(tool).toContain('const DURATIONS = [1, 3, 5, 10, 15];');
    expect([...tool.matchAll(/\{ id: '(bindu|flame|om|yantra)', name:/g)]).toHaveLength(4);
    expect([...tool.matchAll(/\{ id: '\w+', name: '[^']+', core: /g)]).toHaveLength(5);
    expect(getToolContent('tratak')!.features).toEqual(expect.arrayContaining(['Four gazing objects: bindu, candle flame, Om and Sri Yantra', 'Five light colours for the bindu, Om and Sri Yantra', 'Sessions of 1, 3, 5, 10 or 15 minutes']));
  });

  it('Sound bath: six layers and three presets', () => {
    const tool = source('SoundBathTool.tsx');
    expect([...tool.matchAll(/^\s*\{ id: '\w+', name: '[^']+', icon:/gm)]).toHaveLength(6);
    expect([...tool.matchAll(/\{ id: '\w+', name: '([^']+)', vols:/g)].map((m) => m[1])).toEqual(['Temple Rain', 'Deep Space', 'Morning Sadhana']);
    expect(getToolContent('soundbath')!.features).toContain('Three presets: Temple Rain, Deep Space, Morning Sadhana');
  });

  it('Vastu, Crystals, Yantra, Tarot, Puja: the counts the copy states', () => {
    expect(ROOMS).toHaveLength(13);
    expect(DIRS).toHaveLength(9);
    expect(getToolContent('vastu')!.features).toContain('Thirteen rooms, each with an ideal direction and alternatives');
    expect(getToolContent('vastu')!.features).toContain('Compass plan of the eight directions and the centre');
    expect(CRYSTALS).toHaveLength(12);
    expect(INTENTIONS).toHaveLength(10);
    expect(getToolContent('crystals')!.features).toContain('Ten intention filters plus All');
    expect(getToolContent('crystals')!.features).toContain('Twelve crystals with chakra, planet and zodiac matches');
    expect(YANTRAS).toHaveLength(14);
    expect(getToolContent('yantra')!.features).toContain('Fourteen geometries including the Sri Yantra');
    expect(TAROT_DECK).toHaveLength(22);
    expect(getToolContent('tarot')!.features).toContain('22 original cards, numbered 0 to 21');
    expect(DEITIES).toHaveLength(7);
    expect(getToolContent('puja-aarti')!.features).toContain('Seven deities, each with a mantra and its meaning');
  });

  it('Vastu: the placements the copy lists are the ones in the room table', () => {
    const name = (id: string) => DIRS.find((d) => d.id === id)!.name.toLowerCase();
    const list = (ids: string[]) => (ids.length > 1 ? `${ids.slice(0, -1).map(name).join(', ')} and ${name(ids[ids.length - 1])}` : name(ids[0]));
    const text = JSON.stringify(getToolContent('vastu')!.howToRead);
    const labels: Record<string, string> = {
      entrance: 'Main entrance', pooja: 'Pooja room', dining: 'Dining room', master: 'Master bedroom', children: 'Children’s room',
      guest: 'Guest room', living: 'Living room', study: 'Study or office', bath: 'Bathroom or toilet', store: 'Store room', stairs: 'Staircase', water: 'Water tank',
    };
    for (const [id, label] of Object.entries(labels)) {
      const r = ROOMS.find((x) => x.id === id)!;
      expect(text, label).toContain(`${label}: ${name(r.best)}, with ${list(r.also)}`);
    }
    const kitchen = ROOMS.find((r) => r.id === 'kitchen')!;
    expect(text).toContain(`Kitchen: ${name(kitchen.best)}, with ${name(kitchen.also[0])} as the alternative`);
    expect(kitchen.also).toHaveLength(1);
  });

  it('Biorhythm: the phase bands and the repeat length the copy states', () => {
    const text = allText('biorhythm');
    expect(text).toContain('Peak above +70');
    expect(text).toContain('Critical between −15 and +15');
    expect(text).toContain('Recharge below −70');
    expect(23 * 28 * 33).toBe(21252);
    expect(text).toContain('21,252 days');
    expect(Math.round(21252 / 365.25)).toBe(58);
    expect(text).toContain('about 58 years');
    const tool = source('BiorhythmTool.tsx');
    expect(tool).toContain('v > 0.7');
    expect(tool).toContain('v > 0.15');
    expect(tool).toContain('v > -0.7');
    expect(numbersIn(/days: (\d+)/g, tool)).toEqual([23, 28, 33]);
  });

  it('Yantra: the counts you can check on the figures', () => {
    const text = allText('yantra');
    expect(text).toContain('19 circles in the Flower of Life');
    expect(text).toContain('13 circles and 78 lines in Metatron');
    expect((13 * 12) / 2).toBe(78);
    expect(text).toContain('10 spheres and 22 paths in the Tree of Life');
    expect(text).toContain('7 circles in the Seed of Life against 19');
    expect(text).toContain('four upward and five downward triangles');
    expect(text).toContain('1, 1, 2, 3, 5, 8, 13, 21 and 34');
    const tool = source('YantraTool.tsx');
    expect(tool).toContain("const rings = y.kind === 'seed' ? 1 : 2");
    expect(source('TarotTool.tsx')).toContain('localDateKey()');
    expect(allText('tarot')).toContain('local midnight');
  });

  it('Practice tools: the timings, limits and storage the copy states match the code', () => {
    // Kundalini breath guide: one breath of 8 seconds (3 in, 2 hold, 3 out), 7.5 a minute
    const guide = source('KundaliniBreathGuide.tsx');
    expect(guide).toContain('const INHALE = 3, HOLD = 2, EXHALE = 3;');
    expect(60 / (3 + 2 + 3)).toBe(7.5);
    expect(Math.round(15 * 7.5)).toBe(113);
    const kund = allText('kundalini');
    expect(kund).toContain('A breath there is 8 seconds, in for 3, hold for 2 and out for 3, which is 7.5 breaths a minute');
    expect(guide).not.toMatch(/Only a few in a/);
    expect(source('KundaliniTool.tsx')).toContain('stopEngine(engRef.current, 5)');
    expect(kund).toContain('the drone fades out over about five seconds');
    // Trataka: the cue times, and which objects take the colour
    const trat = source('TratakTool.tsx');
    expect(trat).toContain('crossed(22)');
    expect(trat).toContain('crossed(total - 25)');
    expect(trat).toContain('% 80 === 0');
    expect(trat).toContain('total > 150');
    expect(trat).toContain('total > 60 && crossed(22)');
    expect(allText('tratak')).toContain('about 22 seconds in, at the midpoint and 25 seconds from the end, with a reminder every 80 seconds or so in sessions over two and a half minutes');
    expect(trat).not.toContain("object === 'bindu' && (");
    expect(allText('tratak')).toContain('The colour applies to the bindu, Om and Sri Yantra');
    // Japa: the saved count, the wake-lock window
    const japa = source('MantraTimerTool.tsx');
    expect(japa).toContain("const KEY = 'vc.japa.v1';");
    expect(japa).toContain('5 * 60 * 1000');
    expect(allText('mantra-timer')).toContain('for a few minutes after each tap');
    // Urge SOS: the count starts when the visitor starts it
    const urdhva = source('UrdhvaTool.tsx');
    expect(urdhva).toContain('Start my count');
    expect(urdhva).toContain('Seal today');
    expect(allText('urdhva')).toContain('Until you press Start my count it shows 0');
    expect(allText('urdhva')).toContain('120 most recent sealed dates');
    expect(urdhva).toContain('slice(-120)');
    // Chakra player: crossfade, sleep fade, pulse depth, record cap
    const chakraCopy = allText('chakra-frequency-player');
    expect(PRESET_XFADE_SEC).toBeLessThan(2);                  // "under two seconds"
    expect(chakraCopy).toContain('under two seconds');
    expect(1 - ISOCHRONIC_DEPTH).toBeCloseTo(0.2);             // "about a fifth" of full volume
    expect(chakraCopy).toContain('about a fifth');
    expect(RECORD_MAX_SECONDS).toBe(600);
    expect(chakraCopy).toContain('ten minutes');
    expect([...SLEEP_CHOICES]).toEqual([15, 30, 45, 60]);
    expect(chakraCopy).toContain('Choose 15, 30, 45 or 60 minutes');
    // Sound bath: the intervals and pitches quoted for each layer
    const bath = source('SoundBathTool.tsx');
    for (const frag of ['window.setInterval(pluck, 950)', '[130.81, 196.0, 261.63, 130.81]', '[98, 130.81, 147]', '6500 + Math.random() * 6500', '2600 + Math.random() * 5200', '[55, 55.7]', 'ctx.currentTime + 2.5']) expect(bath, frag).toContain(frag);
    expect(Math.round(1 / (55.7 - 55) * 10) / 10).toBe(1.4);   // a beat about every one and a half seconds
    // Puja: one circle every three seconds, and the note about sound
    expect(source('PujaTool.tsx')).toContain('const CIRCLE_SECONDS = 3;');
    expect(source('PujaTool.tsx')).toContain('Turn sound on');
    expect(allText('puja-aarti')).toContain('Turn sound on');
    // Chakra test: Back is described and exists
    expect(source('ChakraAssessmentTool.tsx')).toContain('Back</Button>');
    expect(allText('chakra-assessment')).toContain('a Back button returns to the one before');
    // Pranayama: the phase clock reads the real clock
    expect(source('PranayamaTool.tsx')).toContain('Date.now() - startedAt.current');
  });

  it('the method page states the real number of hand-worked numerology cases', () => {
    const count = Object.entries(vectors).filter(([, v]) => Array.isArray(v)).reduce((n, [, v]) => n + (v as unknown[]).length, 0);
    expect(NUMEROLOGY_REFERENCE_CASES).toBe(count);
  });
});
