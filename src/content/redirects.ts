/**
 * URLs that changed or were merged. Each `from` answers with a single 301 to `to`, which must be
 * a live page (tests/redirects.test.ts checks this). Paths start with "/" and have no trailing slash.
 * scripts/generate-htaccess.mjs turns these into server rules.
 */
export const REDIRECTS: { from: string; to: string }[] = [
  // The category hubs live at /tools/category/<id>; the bare folder has no page of its own.
  { from: '/tools/category', to: '/tools' },
  // The Rahu Kaal and Muhurat Finder became part of the Panchang page (tools round 2, November 2026).
  { from: '/tools/muhurta', to: '/tools/panchang' },
  // The Lo Shu Grid Calculator became part of the Numerology Calculator (merged tool, December 2026).
  { from: '/tools/loshu-grid', to: '/tools/numerology' },
  // Three near-identical chakra overviews were merged into one guide each (blog round, December 2026).
  { from: '/blog/chakras-101-complete-guide', to: '/blog/seven-chakras-beginners-guide' },
  { from: '/blog/what-are-the-7-chakras-simple-definitions', to: '/blog/seven-chakras-beginners-guide' },
  { from: '/blog/chakra-information-reference-guide', to: '/blog/seven-chakras-chart-colors-symbols-mantras' },
];

/** Path prefixes gone for good, answered with 410: the course pages never existed as real courses. */
export const GONE_PREFIXES = ['/courses/'];
