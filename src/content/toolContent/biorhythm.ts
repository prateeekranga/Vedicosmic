import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'biorhythm',
  lastReviewed: '2026-12-06',
  lede: 'Enter your date of birth to plot your physical, emotional and intellectual biorhythm cycles of 23, 28 and 33 days around today. You get a value for each cycle today, a wave chart for the weeks either side, and the next critical day of each cycle.',
  toolHeading: 'Plot your three cycles',
  about: {
    heading: 'What biorhythm theory says',
    paragraphs: [
      'Biorhythm theory is the belief that three cycles start at birth and keep fixed lengths for life: a physical cycle of 23 days, an emotional cycle of 28 days and an intellectual cycle of 33 days. Each is drawn as a sine wave that starts at zero on the day of birth, climbs to a peak, falls to a trough and returns.',
      'The idea comes from writers around the turn of the twentieth century, among them Wilhelm Fliess and Hermann Swoboda, who proposed the 23- and 28-day cycles. The 33-day cycle was added later, and the idea was popular in the 1970s.',
      'Biorhythm theory has not held up in controlled studies, and it is not part of Vedic astrology. This page plots the curves because many people look them up, and offers them as a lens for self-observation, nothing more.',
    ],
  },
  howToUse: {
    heading: 'How to use the biorhythm calculator',
    steps: [
      { name: 'Enter your date of birth', text: 'Use the selectors for the day, month and year of birth.' },
      { name: 'Press Plot my rhythms', text: 'The button works once a date is chosen. Changing the date hides the chart until you press it again.' },
      { name: 'Read today’s gauges', text: 'Three gauges show the physical, emotional and intellectual values for today, from minus 100 to plus 100, each with a phase label.' },
      { name: 'Explore the chart', text: 'Choose 15, 30 or 60 days either side of today. Hover over the chart, or touch and drag on a phone, to read any day. Show secondary rhythms adds three combined curves.' },
      { name: 'Check the critical days', text: 'The last panel gives the next day on which each cycle crosses zero, and the number of days you have been alive.' },
    ],
  },
  howToRead: {
    heading: 'How to read the chart and gauges',
    items: [
      { term: 'The three cycles', text: 'Physical, 23 days, in red. Emotional, 28 days, in blue. Intellectual, 33 days, in gold. A short note under each gauge says what the cycle is linked with: strength and coordination, mood and creativity, focus and reasoning.' },
      { term: 'Gauge value', text: 'A number from −100 to +100. +100 is the top of the wave, −100 the bottom, and 0 means the cycle is crossing its midline.' },
      { term: 'Phase labels', text: 'Peak above +70. Between +15 and +70 the label is Rising while the curve is climbing and Falling once it turns down, judged by the next day’s value. Critical between −15 and +15. Low from −15 to −70. Recharge below −70.' },
      { term: 'Wave chart', text: 'Today is the dashed gold line in the middle, the past lies to its left and the coming days to its right. The pop-up for a day gives each value and one line saying what the theory claims for the strongest cycle that day.' },
      { term: 'Next critical days', text: 'A cycle is critical as it crosses zero. The panel lists the next crossing of each cycle in order, as a number of days from now with its date.' },
      { term: 'Secondary rhythms', text: 'Mastery averages the physical and intellectual values, Passion the physical and emotional, and Wisdom the emotional and intellectual.' },
    ],
  },
  method: {
    heading: 'How biorhythms are calculated',
    paragraphs: [
      'The page counts whole days from your date of birth to now. For each cycle it divides that count by 23, 28 or 33, takes that fraction of a full turn and finds the sine. The result runs from −1 to +1, and the page shows it as a percentage. The three cycles are back at their starting positions together only every 21,252 days, which is 23 × 28 × 33 and comes to about 58 years.',
      'The calculation runs in your browser. The date you enter is used to draw the chart, and this tool does not save it or send it anywhere.',
    ],
    example: 'Take a birth date of 15 August 1990 and look at 1 December 2026, which is 13,257 days later. For the physical cycle, 13,257 = 23 × 576 + 9, so the sine of 9/23 of a turn is +0.63, shown as +63. For the emotional cycle, 13,257 = 28 × 473 + 13, which gives +0.22, shown as +22. For the intellectual cycle, 13,257 = 33 × 401 + 24, which gives −0.99, shown as −99. By the page’s labels the first two are Falling, because both curves have passed their peaks, and the third is Recharge.',
    limits: [
      'The cycles have not been shown to predict performance, mood or health in controlled studies, so the chart is for curiosity and self-observation.',
      'The model knows only your birth date. It takes no account of your time of birth, sleep, health or circumstances.',
      'The secondary rhythms are plain averages of two of the three cycles, and the pop-up sentences are general wording, in the theory’s terms, for each phase.',
    ],
  },
  faq: {
    heading: 'Biorhythms: questions people ask',
    items: [
      { id: 'bi-hand', header: 'How do I calculate my biorhythm by hand?', body: 'Count the days since you were born, divide by 23, 28 or 33, and take the sine of that fraction of a full turn. Above zero the cycle is on its high side, and below zero on its low side. The worked example above shows the sums for one date. A spreadsheet needs only its sine function.' },
      { id: 'bi-proven', header: 'Are biorhythms scientifically proven?', body: 'No. Studies that tested the 23-, 28- and 33-day cycles against real performance and mood found no link, and reviews of that research conclude that the theory has no predictive value. The cycles are a fixed mathematical pattern counted from birth, not something measured in the body.' },
      { id: 'bi-critical', header: 'What is a critical day in biorhythm?', body: 'A day on which a cycle crosses its midline, from positive to negative or the other way. The theory treats these changeovers as less steady. On this page a value within 15 points of zero is labelled Critical, and the last panel lists the next crossing of each cycle.' },
      { id: 'bi-low', header: 'Does a low biorhythm mean a bad day?', body: 'No. A negative value only means the wave is below its midline, which the theory pictures as a quieter phase, and the page calls the lowest band Recharge. Since the cycles have no tested effect, nothing about a low reading is a reason to change your plans.' },
      { id: 'bi-date', header: 'Can I check my biorhythm for a different date?', body: 'The page always centres on today, but choosing 30d or 60d on the chart shows up to 60 days either side, and hovering over a day gives its values. For a date further away, count the days since birth and divide by each cycle, as in the worked example.' },
      { id: 'bi-saved', header: 'Is my date of birth stored?', body: 'This tool does not store it. The date is held only while the page is open and is used in your browser to draw the chart. Reloading the page clears it, so you need to enter it again.' },
    ],
  },
  relatedTools: [
    { slug: 'numerology', why: 'Another reading worked from a date of birth, with a full numerology report.' },
    { slug: 'life-path', why: 'Add up your birth date to find your Life Path number.' },
    { slug: 'sadhana', why: 'A short daily practice you can keep whatever any chart shows.' },
    { slug: 'astrology', why: 'A chart worked from the actual sky at birth, which biorhythm cycles never consult.' },
  ],
  features: [
    'Physical, emotional and intellectual cycles of 23, 28 and 33 days',
    'Chart of 15, 30 or 60 days either side of today',
    'Optional mastery, passion and wisdom curves',
    'Next critical day for each cycle',
    'Calculated in your browser',
  ],
  appCategory: 'LifestyleApplication',
  topic: { name: 'Biorhythm theory', sameAs: 'https://en.wikipedia.org/wiki/Biorhythm_(pseudoscience)' },
  aliases: ['Biorhythm Chart', 'Biorhythm by Date of Birth', 'Critical Days Calculator'],
  frame: 'compact',
  keywords: { primary: 'biorhythm calculator', secondary: ['biorhythm chart', 'physical emotional intellectual cycles', '23 28 33 day cycles', 'critical days', 'how biorhythms are calculated'] },
};

export default content;
