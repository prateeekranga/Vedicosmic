import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'crystals',
  lastReviewed: '2026-12-06',
  lede: 'Browse twelve crystals, filter them by an intention such as calm, clarity or protection, and open any stone to read its traditional associations, chakra, planet, use and cleansing. Save the ones you like to a kit that stays on your own device.',
  toolHeading: 'Browse the twelve stones',
  about: {
    heading: 'What a crystal guide covers',
    paragraphs: [
      'A crystal guide is a reference to the stones that crystal lore links with particular intentions, such as calm, protection or clarity. The links are traditional associations drawn from folk practice and from Indian and Western stone traditions. They are not established physical or medical effects.',
      'Choosing by intention is the usual way in. You start from what you want to keep in mind, and the guide shows which stones are customarily paired with it. Each stone has a headline, a chakra, a graha, zodiac signs, a customary use, a way of cleansing and a short affirmation.',
      'Stones are also matched with the chakras and with the nine grahas, which is why rose quartz is tied to the heart chakra and to Venus. Jyotish treats gemstones as a separate subject with its own rules for each graha. The planet shown here is a loose association, not that kind of advice.',
    ],
  },
  howToUse: {
    heading: 'How to use the crystal guide',
    steps: [
      { name: 'Pick an intention', text: 'Choose one of ten intentions, or leave All selected. The grid keeps only the stones traditionally linked to it.' },
      { name: 'Open a stone', text: 'Select a card to open its window, with the headline, chakra, planet, zodiac signs, properties, use, cleansing and affirmation.' },
      { name: 'Add it to your kit', text: 'Use the heart on a card or the button in the window. The first time, you are asked to agree to keeping the kit on this device. Your kit appears below the grid with a count.' },
      { name: 'Remove or revisit', text: 'Press the same control again to take a stone out. A short message confirms each change.' },
    ],
  },
  howToRead: {
    heading: 'How to read a stone’s card',
    items: [
      { term: 'Intention filter', text: 'The ten intentions are Love, Abundance, Protection, Clarity, Calm, Creativity, Confidence, Intuition, Renewal and Grounding. A stone shows under every intention it is listed for, so black tourmaline appears under Calm, Protection and Grounding.' },
      { term: 'Stones with other intentions', text: 'Some stones are also listed for intentions that are not filters, such as truth, wisdom and expression for lapis lazuli. Every stone still appears under at least one filter: lapis lazuli is also listed for Clarity, because its traditional association is with clear communication.' },
      { term: 'Card', text: 'Each card shows the stone’s name, a one-line headline and up to three of its intentions.' },
      { term: 'Chakra, planet and zodiac', text: 'The window names the chakra and the graha the stone is matched with, such as Heart and Venus for rose quartz, then its zodiac signs.' },
      { term: 'Properties and how to use', text: 'Properties are worded as traditional associations. How to use gives customary practice, such as keeping a stone in a workspace or holding it during meditation.' },
      { term: 'Cleansing and affirmation', text: 'Cleansing is the customary care for the stone, and it includes cautions about water and sunlight. The affirmation is a short phrase, often opening with the seed syllable of the stone’s chakra, to use as a prompt for reflection.' },
    ],
  },
  method: {
    heading: 'How the crystal guide works',
    paragraphs: [
      'The guide is a fixed list of twelve stones: amethyst, rose quartz, citrine, black tourmaline, clear quartz, carnelian, lapis lazuli, green aventurine, tiger’s eye, moonstone, selenite and red jasper. Nothing is calculated. The filter keeps the stones whose list of intentions contains the one you chose.',
      'Your kit is kept in your browser’s storage, with no account, and only after you agree the first time. It survives closing the page but does not travel to another device, and clearing the site’s data in your browser removes it.',
    ],
    limits: [
      'Crystal properties are traditional associations. Controlled tests that compared real crystals with look-alike stones have found no difference between them, so treat the guide as an aid to reflection.',
      'Sources disagree about which chakra, planet or sign suits a stone. The matches here are one common scheme, and the planet is not a gemstone recommendation made from a birth chart.',
      'Twelve stones is a short list. Well-known stones such as obsidian and labradorite are not included, and the page gives no medical advice.',
    ],
  },
  faq: {
    heading: 'Crystals: questions people ask',
    items: [
      { id: 'cr-choose', header: 'How do I choose a crystal?', body: 'Start from the intention, not the stone. Decide what you want to keep in mind, such as calm, confidence or focus, and use the filter to see which stones are traditionally linked with it. Then read the cards and take the one that appeals to you, since the choice is personal.' },
      { id: 'cr-calm', header: 'Which crystals are traditionally used for calm?', body: 'This guide lists three for calm: amethyst, black tourmaline and moonstone. Amethyst is linked with a quiet mind and meditation, black tourmaline with grounding and protection, and moonstone with the Moon and new beginnings. People often keep one nearby as a reminder to slow down.' },
      { id: 'cr-chakra', header: 'Which crystals go with which chakras?', body: 'In this guide, black tourmaline and red jasper go with the root, carnelian and moonstone with the sacral, citrine and tiger’s eye with the solar plexus, rose quartz and green aventurine with the heart, lapis lazuli with the throat, amethyst with the third eye, and clear quartz and selenite with the crown. Other sources vary.' },
      { id: 'cr-proof', header: 'Do crystals have a proven effect?', body: 'There is no good evidence that crystals act on mood, health or luck. Controlled tests with look-alike stones found no difference in what people reported. Many people still find a stone a pleasant object to hold or a reminder of an intention, and that is the way this page describes it.' },
      { id: 'cr-cleanse', header: 'How do you cleanse a crystal?', body: 'Custom differs by stone. This guide mentions moonlight, running water, sound, earth and sunlight, with cautions: selenite dissolves in water, lapis lazuli is kept dry and amethyst can fade in strong sunlight. Check what your stone is made of before you wet it or leave it out.' },
      { id: 'cr-kit', header: 'Is my crystal kit saved anywhere?', body: 'Only in your own browser, on the device you used, and only after you agree when you add the first stone. It has no account and is not shared with other devices, so it will not appear on another phone or computer. Clearing this site’s data in that browser empties the kit.' },
    ],
  },
  relatedTools: [
    { slug: 'chakra-assessment', why: 'Take the chakra test, then read about the stones matched with each centre.' },
    { slug: 'mantra-timer', why: 'Count repetitions of the seed syllable that opens a stone’s affirmation.' },
    { slug: 'tarot', why: 'Draw a contemplation card to give your intention a theme for the day.' },
    { slug: 'vastu', why: 'See which directions of a home tradition links with the stones you keep.' },
  ],
  features: [
    'Twelve crystals with chakra, planet and zodiac matches',
    'Ten intention filters plus All',
    'Cleansing note and affirmation for each stone',
    'A crystal kit kept only on your device',
  ],
  appCategory: 'ReferenceApplication',
  topic: { name: 'Crystals and intentions', sameAs: 'https://en.wikipedia.org/wiki/Crystal_healing' },
  aliases: ['Crystal Meanings', 'Crystals by Intention', 'Crystal Kit'],
  frame: 'tall',
  keywords: { primary: 'crystal guide', secondary: ['crystals by intention', 'crystals and their meanings', 'crystals for calm', 'crystals and chakras', 'how to choose a crystal'] },
};

export default content;
