/**
 * The four tool categories' names and addresses: all that the menu, the footer and the 404 page need.
 * The category pages' own text (introductions, guides) is in toolHubs.ts, which only those pages load,
 * so it stays out of the code every page downloads first.
 *
 * The hub URL has three segments on purpose: two tools have the slugs `numerology` and `astrology`,
 * so a two-segment hub would collide with them.
 */
import type { ToolCategory } from '@/types/tool.types';

export interface HubLink {
  id: ToolCategory;
  /** Label in navigation, chips and breadcrumbs. */
  label: string;
  path: string;
}

export const hubPath = (id: ToolCategory) => `/tools/category/${id}`;

const LABELS: [ToolCategory, string][] = [
  ['numerology', 'Numerology'],
  ['astrology', 'Astrology'],
  ['energy', 'Energy & Practice'],
  ['cosmology', 'Cosmology'],
];

/** In the order the hubs are listed everywhere. */
export const HUB_LINKS: HubLink[] = LABELS.map(([id, label]) => ({ id, label, path: hubPath(id) }));

export function hubLink(id: ToolCategory): HubLink {
  const link = HUB_LINKS.find((h) => h.id === id);
  if (!link) throw new Error(`No hub link for ${id}`);
  return link;
}
