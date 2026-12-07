import type { FAQItem } from '@/types/content.types';

/**
 * Questions about one tool, used until that tool has its own page content
 * (src/content/toolContent/<slug>.ts). The general "is it free / is my data stored" answers live
 * once on the Tools page instead of being repeated on every tool.
 */
const TOOL_SPECIFIC_FAQS: Record<string, FAQItem[]> = {
  numerology: [
    { id: 'numerology-system', header: 'Which numerology system does the Blueprint use?', body: 'The Numerology Blueprint uses the Pythagorean system for your core numbers (Life Path, Expression, Soul Urge, Personality) and layers in the classical Lo Shu grid and Kua number from Vedic/Chinese numerology — giving you both traditions in one reading.' },
  ],
  'mobile-numerology': [
    { id: 'mobile-calc', header: "How is a mobile number's numerology calculated?", body: "Every digit of the phone number is added down to a single root number, which belongs to a planet. That root is compared with your Mulank and Bhagyank through the friendships between their planets, and each pair of neighbouring digits is read against the two-digit combination chart, all in your browser." },
  ],
  'loshu-grid': [
    { id: 'loshu-arrows', header: 'What do the arrows in a Lo Shu Grid mean?', body: "Certain combinations of filled cells form 'arrows' — straight or diagonal lines of numbers present in your grid — each representing a specific strength (like the Arrow of Determination) or, if the opposite cells are empty, a corresponding weakness to be mindful of." },
  ],
  chaldean: [
    { id: 'chaldean-vs-pythagorean', header: 'How is Chaldean numerology different from Pythagorean numerology?', body: "The Chaldean system assigns different number values to letters (based on ancient vibrational sound theory, and no letter maps to 9) and typically doesn't reduce the compound number before deriving meaning — giving a different, older reading than the more common Pythagorean method." },
  ],
  'life-path': [
    { id: 'life-path-calc', header: 'What is a Life Path number and how is it calculated?', body: 'Your Life Path number is found by reducing your full birth date — day, month and year — down to a single digit (or a master number 11, 22, 33), and is considered the most important number in numerology, describing your core purpose and life lessons.' },
  ],
};

export function getToolFaqs(toolId: string): FAQItem[] {
  return TOOL_SPECIFIC_FAQS[toolId] ?? [];
}
