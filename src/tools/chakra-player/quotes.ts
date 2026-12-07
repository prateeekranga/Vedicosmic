export interface Quote { text: string; attribution?: string }

/**
 * Lines without a name are the site's own reflections. A line carries an attribution only when its source can be
 * checked: here a verse of the Bhagavad Gita, by chapter and verse. No line is credited to a person from memory.
 */
export const QUOTES: Quote[] = [
  { text: 'Evenness of mind is called yoga.', attribution: 'Bhagavad Gita 2.48' },
  { text: 'Silence is the canvas on which sound paints itself.' },
  { text: 'Sound is the first thing we hear, and often the last thing we forget.' },
  { text: 'In the stillness between two breaths lies a quiet kind of peace.' },
];
