import type { BlogPost } from '@/types/blog.types';

export default {
  id: 'navamsa-d9-chart-explained',
  slug: 'navamsa-d9-chart-explained',
  title: 'Navamsa (D9) Chart Explained: How It Is Calculated and What It Shows',
  seoTitle: 'Navamsa D9 Chart: Calculation, Meaning and Vargottama',
  excerpt: 'The Navamsa splits each sign into nine parts of 3°20′. See the counting rule, two worked charts, vargottama and its traditional role in marriage.',
  category: 'astrology',
  tags: ['navamsa', 'd9 chart', 'divisional charts', 'vargottama', 'varga', 'marriage chart', 'jyotish', 'kundli'],
  authorId: 'parikshiva',
  publishedAt: '2026-12-25',
  keyTakeaways: [
    'The Navamsa (D9) divides each 30 degree sign into nine parts of 3°20′, giving 108 parts in the zodiac. Each part is a sign in the Navamsa chart, and each is a quarter of a nakshatra, a pada.',
    'The count starts from Aries for fire signs, Capricorn for earth signs, Libra for air signs and Cancer for water signs. For the Moon at Leo 28°15′ (Mumbai, 15 August 2026) it gives Sagittarius.',
    'A planet in the same sign in the birth chart and the Navamsa is called vargottama. In Delhi at 9:00 am on 17 April 2027 our engine places both the Sun (Aries 2°40′) and the Moon (Leo 14°25′) there.',
    'Tradition reads the Navamsa as the chart of marriage and of a planet’s deeper strength, and as a check on the birth chart. It is read with the birth chart, not instead of it.',
    'The site’s Kundli tool draws only the birth chart. The Navamsa figures in this article were worked out by a short script from the engine’s sidereal longitudes, and we say so wherever it matters.',
  ],
  content: [
    {
      type: 'paragraph',
      text: 'The Navamsa is the most discussed divisional chart in Jyotish. Its name means a ninth part: each sign of the zodiac is split into nine, and the birth chart is redrawn using those parts. It is also called the D9, because its divisor is 9.',
    },
    {
      type: 'paragraph',
      text: 'This article gives the size of the divisions, the counting rule by sign, two worked examples from the site’s engine, the idea of vargottama, and what tradition says the chart is for. It is for anyone who has been told to “check the Navamsa” and wants to see how it is made. We also say where the sources stop. The Kundli tool shows only the main birth chart, so we describe the Navamsa here and do not offer a D9 drawing.',
    },
    { type: 'heading', level: 2, text: 'What is the Navamsa chart?' },
    {
      type: 'paragraph',
      text: 'A divisional chart, or varga, divides each sign into equal parts and gives every part a sign of its own. Wikipedia’s article on vargas says that the Brihat Parashara Hora Shastra, a major text of Vedic astrology attributed to the sage Parashara, defines sixteen divisional schemes, each named for its divisor, and lists the Navamsa, with a divisor of 9, among the charts treated as especially significant. It gives its area of influence as spouse, dharma and relationships.',
    },
    {
      type: 'paragraph',
      text: 'The birth chart, called the Rashi chart or D1, shows the sign each planet was in. The Navamsa then asks a second question of each planet: in which of the nine parts of its sign did it fall? Every planet and the Lagna get a new sign this way, and the twelve signs of the Navamsa are drawn like any other chart.',
    },
    { type: 'internal-link', postSlug: 'lagna-ascendant-vedic-astrology', label: 'The Lagna, the base of every divisional chart' },
    { type: 'heading', level: 2, text: 'How big is one Navamsa division?' },
    {
      type: 'paragraph',
      text: 'A sign is 30 degrees, so one ninth is 3°20′ (30 divided by 9, or 3⅓ degrees). There are twelve signs, so the zodiac holds 108 Navamsas. That is the same size as a pada, the quarter of a nakshatra, which is 3°20′ wide because a nakshatra is 13°20′. The site’s nakshatra pages make the same link when they say the pada is used in drawing the Navamsa.',
    },
    {
      type: 'internal-link',
      postSlug: 'nakshatras-explained-27-lunar-mansions',
      label: 'Nakshatras and their four padas',
    },
    {
      type: 'paragraph',
      text: 'The nine parts of a sign run in order from its first degree. The first is 0° to 3°20′, the second 3°20′ to 6°40′, the third 6°40′ to 10°, and so on, to the ninth from 26°40′ to 30°.',
    },
    { type: 'heading', level: 2, text: 'How is a planet placed in the Navamsa?' },
    {
      type: 'paragraph',
      text: 'Find which ninth of its sign the planet is in, then count that many signs from a starting sign that depends on the planet’s own sign. A commercial guide, Hindutone, gives the rule by element and says it is the one used in Indian almanacs and software. We use that guide only as a cross-check, and we also tested the rule against plain arithmetic, as set out below.',
    },
    {
      type: 'table',
      caption: 'Where the count of nine Navamsas begins and ends, by the element of the sign the planet is in.',
      head: ['Sign of the planet', 'Element', 'First Navamsa is', 'Ninth Navamsa is'],
      rows: [
        ['Aries, Leo, Sagittarius', 'Fire', 'Aries', 'Sagittarius'],
        ['Taurus, Virgo, Capricorn', 'Earth', 'Capricorn', 'Virgo'],
        ['Gemini, Libra, Aquarius', 'Air', 'Libra', 'Gemini'],
        ['Cancer, Scorpio, Pisces', 'Water', 'Cancer', 'Pisces'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The same page gives an equivalent rule that is easier to remember. Movable signs (Aries, Cancer, Libra, Capricorn) start from themselves, fixed signs (Taurus, Leo, Scorpio, Aquarius) start from the ninth sign from them, and dual signs (Gemini, Virgo, Sagittarius, Pisces) start from the fifth. The two statements agree for every sign.',
    },
    {
      type: 'paragraph',
      text: 'There is a short cut that follows from them. Because each element’s run of nine signs picks up where the last one ended, the Navamsa sign is simply the zodiac counted in steps of 3°20′ from the first point of Aries. Divide the longitude by 3°20′, ignore the fraction, and count that many signs on from Aries. For the Moon at a sidereal longitude of 148.2529 degrees, 148.2529 divided by 3.3333 is 44.5, so 44 whole steps; 44 leaves 8 after taking away three rounds of 12, and 8 signs after Aries is Sagittarius. The element table gives the same answer: the Moon is at Leo 28°15′, in its ninth part, and the ninth Navamsa for a fire sign is Sagittarius. We also ran both methods over the whole circle, in steps of about 0.014 degree (about 26,000 longitudes), and the element rule and the floor-and-count short cut never disagreed.',
    },
    { type: 'heading', level: 2, text: 'What does a worked Navamsa chart look like?' },
    {
      type: 'paragraph',
      text: 'The site’s engine gives the sidereal longitude of every graha and of the Lagna, using the Lahiri ayanamsa, but it has no Navamsa function. We therefore worked out the Navamsa with a short script, outside the engine, that applies the rule above to the engine’s longitudes. The table uses the invented birth of our Lagna article: 6:30 am IST on 15 August 2026 in Mumbai (19.076° N, 72.878° E).',
    },
    {
      type: 'table',
      caption: 'Birth chart and Navamsa for an invented birth, 6:30 am IST on 15 August 2026 in Mumbai. Longitudes from the site’s engine (Lahiri ayanamsa); the Navamsa placed by a separate script using the rule above.',
      head: ['Point', 'Birth chart (D1)', 'Part of the sign', 'Navamsa (D9)'],
      rows: [
        ['Lagna', 'Cancer 29°35′', 'Ninth', 'Pisces'],
        ['Sun', 'Cancer 28°01′', 'Ninth', 'Pisces'],
        ['Moon', 'Leo 28°15′', 'Ninth', 'Sagittarius'],
        ['Mars', 'Gemini 8°12′', 'Third', 'Sagittarius'],
        ['Mercury', 'Cancer 15°06′', 'Fifth', 'Scorpio'],
        ['Jupiter', 'Cancer 15°49′', 'Fifth', 'Scorpio'],
        ['Venus', 'Virgo 13°54′', 'Fifth', 'Taurus'],
        ['Saturn', 'Pisces 20°12′', 'Seventh', 'Capricorn'],
        ['Rahu', 'Aquarius 5°58′', 'Second', 'Scorpio'],
        ['Ketu', 'Leo 5°58′', 'Second', 'Taurus'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Reading one row: Mars is at Gemini 8°12′. Gemini is an air sign, so the count starts from Libra. 8°12′ is in the third part (6°40′ to 10°), so Mars goes to the third sign from Libra, which is Sagittarius. The Sun and the Moon, in the ninth part of their signs, finish the run: the Sun in Cancer gives Pisces, the last sign of the water run, and the Moon in Leo gives Sagittarius, the last of the fire run.',
    },
    {
      type: 'paragraph',
      text: 'The Lagna deserves care. The Lagna here is at Cancer 29°35′, which our Lagna article notes is about two minutes from Leo, and the Navamsa Lagna is Pisces only because it sits in the last 3°20′ of Cancer. The next section puts numbers on how fast that can change.',
    },
    { type: 'heading', level: 2, text: 'How much does a few minutes of birth time change the Navamsa?' },
    {
      type: 'paragraph',
      text: 'We stepped the engine through 15 August 2026 in Mumbai one minute at a time. The Navamsa Lagna changed 108 times in the day, as it must, because the whole zodiac has 108 Navamsas and rises once a day. Each lasted between 7 and 15 minutes, 13.3 on average. Around the birth time the changes fell at 6:18 am (to Pisces), 6:32 (Aries) and 6:47 (Taurus). A birth at 6:30 is therefore 12 minutes into a Pisces stretch with two to go, and a record that is two minutes late gives a different Navamsa Lagna, and with it a different seventh house in the D9. On 17 April 2027 in Delhi the same count gave stretches of 9 to 16 minutes, and the Lagna at 9:00 am sits in Leo between 8:54 and 9:08. The Hindutone guide quotes “roughly 13 minutes on average” and adds that this varies by sign and latitude, which is what we found.',
    },
    {
      type: 'paragraph',
      text: 'The planets are far steadier, because they move more slowly than the Lagna. The table uses the daily speeds the engine gives for the Mumbai chart above and divides 3°20′ by each. Speeds change from day to day, so the last column is an estimate for that date only.',
    },
    {
      type: 'table',
      caption: 'How long each graha stays in one Navamsa, from the engine’s daily speed on 15 August 2026. A minus sign means the graha was moving backwards on that date; Rahu and Ketu, as mean nodes, always do.',
      head: ['Graha', 'Speed (degrees a day)', 'Time in one Navamsa'],
      rows: [
        ['Moon', '13.64', 'About 6 hours'],
        ['Mercury', '1.88', 'About 1.8 days'],
        ['Sun', '0.96', 'About 3.5 days'],
        ['Venus', '0.96', 'About 3.5 days'],
        ['Mars', '0.66', 'About 5.1 days'],
        ['Jupiter', '0.22', 'About 15 days'],
        ['Rahu and Ketu', '−0.05', 'About 63 days'],
        ['Saturn', '−0.03', 'About 104 days'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The engine confirms the Moon figure: on 15 August 2026 the Moon changed Navamsa four times in the Indian day, at 3:43 am, 9:35 am, 3:30 pm and 9:27 pm. So an unknown birth time hurts the Moon’s Navamsa and the Lagna’s, and hardly touches Saturn’s. This is also why a chart made for “around noon” when the time is unknown is not a safe basis for the D9.',
    },
    { type: 'heading', level: 2, text: 'What is vargottama?' },
    {
      type: 'paragraph',
      text: 'A planet or the Lagna is vargottama when it is in the same sign in the Rashi chart and the Navamsa. The Hindutone guide and the Astromedha page we opened give the same definition. It can happen in only three places in a sign: the first Navamsa of a movable sign, the fifth of a fixed sign and the ninth of a dual sign. That is one part in nine of the zodiac.',
    },
    {
      type: 'paragraph',
      text: 'The Mumbai chart has no vargottama planet. A chart that does is Delhi (28.614° N, 77.209° E) at 9:00 am IST on 17 April 2027, another invented birth. Our engine gives the Sun at Aries 2°40′ and the Moon at Leo 14°25′, and the same script places them as shown.',
    },
    {
      type: 'table',
      caption: 'Birth chart and Navamsa for an invented birth, 9:00 am IST on 17 April 2027 in Delhi. Longitudes from the site’s engine; the Navamsa placed by a separate script. Vargottama points are in bold.',
      head: ['Point', 'Birth chart (D1)', 'Part of the sign', 'Navamsa (D9)'],
      rows: [
        ['Lagna', 'Taurus 24°51′', 'Eighth', 'Leo'],
        ['Sun', 'Aries 2°40′', 'First', '**Aries (vargottama)**'],
        ['Moon', 'Leo 14°25′', 'Fifth', '**Leo (vargottama)**'],
        ['Mars', 'Cancer 28°04′', 'Ninth', 'Pisces'],
        ['Mercury', 'Pisces 20°19′', 'Seventh', 'Capricorn'],
        ['Jupiter', 'Cancer 22°47′', 'Seventh', 'Capricorn'],
        ['Venus', 'Pisces 2°06′', 'First', 'Cancer'],
        ['Saturn', 'Pisces 24°37′', 'Eighth', 'Aquarius'],
        ['Rahu', 'Capricorn 22°59′', 'Seventh', 'Cancer'],
        ['Ketu', 'Cancer 22°59′', 'Seventh', 'Capricorn'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The Sun is a movable-sign planet in its first part, and the Moon a fixed-sign planet in its fifth, which are exactly the places listed above. For the Sun, the margin is narrow: it lies 40 minutes of arc from the edge of its part, which the Sun’s daily motion of about one degree crosses in a little under a day, so the next day (18 April, 9:00 am) the engine puts the Sun at Aries 3°39′ and it is no longer vargottama.',
    },
    {
      type: 'paragraph',
      text: 'How often does this happen? We scanned 2027 hour by hour with the engine. The Sun was vargottama for about 41 days of the year, in eight windows, which is one day in nine, as the “one part in nine” count above predicts. The window that holds 17 April runs for about a week, because the ninth part of Pisces (a dual sign) is vargottama too and leads straight into the first part of Aries. The Moon, scanned over a full 27-day cycle, is vargottama for the same one-ninth share of the time. A vargottama planet is therefore common, not rare, and the sources we opened give no reason to take it as a mark of special fortune. Tradition reads a vargottama planet as steady and strong. The Hindutone guide describes it as “steady and strong”, and Wikipedia’s Varga article quotes a verse attributed to Parashara that a Moon in a vargottama Navamsa makes a ruler even if lowly born, though the article gives no verse number for it. Both are statements of tradition, and we found no measurement behind them.',
    },
    { type: 'heading', level: 2, text: 'What is the Navamsa used for?' },
    {
      type: 'paragraph',
      text: 'Three uses come up in the sources we opened.',
    },
    {
      type: 'list',
      style: 'bullet',
      items: [
        '**Marriage and partnership.** Astromedha calls the D9 the traditional marriage chart, read alongside the seventh house of the birth chart and not instead of it. Hindutone adds that the Navamsa’s own seventh house, its lord and Venus, and in some traditions Jupiter, are looked at together with the birth chart’s seventh house. Wikipedia lists spouse, dharma and relationships as the Navamsa’s area.',
        '**A planet’s strength.** Hindutone says a planet weak in the birth chart but well placed in the Navamsa is said to regain strength, and the reverse is also said. Wikipedia notes that Venkatesa’s Sarvartha Chintamani holds that planets in their own navamsas gain strength.',
        '**A check on the birth chart.** Hindutone calls the birth chart the tree and the Navamsa its fruit: the Navamsa is said to show whether the promise of the birth chart will come to fruition.',
      ],
    },
    {
      type: 'paragraph',
      text: 'None of this is mechanical. Hindutone says astrologers combine the D9 with the birth chart, the Lagna and houses, the running dasha and the transits, and that a Navamsa placement is never on its own a forecast about whom or when you will marry. Astromedha says a D9 reading detached from the birth chart is missing the half that gives it meaning. Neither source cites a verse for these three uses, so we present them as the consensus of current teaching and not as a quotation from a classical text.',
    },
    { type: 'internal-link', postSlug: 'manglik-dosha-explained', label: 'Manglik Dosha, another marriage-related reading' },
    {
      type: 'cta-tool',
      toolSlug: 'astrology',
      label: 'Cast your birth chart (D1) with the Kundli tool',
    },
    { type: 'heading', level: 2, text: 'What are the limits of the Navamsa?' },
    {
      type: 'paragraph',
      text: 'The chart is only as exact as the birth time and the ayanamsa. A planet within a degree or so of the edge of a part can land in a different Navamsa sign if the birth time, the place or the ayanamsa differs a little. The Moon, which moves about 13 degrees a day, can change its Navamsa sign within about six hours (see the table above). Different software can therefore give a slightly different D9 for the same birth.',
    },
    {
      type: 'paragraph',
      text: 'There is also the question of authority. Wikipedia describes the Brihat Parashara Hora Shastra as the most comprehensive surviving work on Vedic natal astrology but says that its origin and date are unknown, that one scholar dates the first part to about 600 to 750 CE, and that its authenticity is disputed. We could not open a translation of the Navamsa chapter, so the counting rule above comes from a modern guide, not from a verse we have read. The three uses of the chart are tradition. A marriage cannot be predicted from a chart, and the Navamsa is not a reason to accept or refuse a match.',
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'A tradition, not a forecast',
      text: 'The calculation is exact once the birth time and place are known. What a Navamsa placement is said to mean is a matter of tradition and opinion, and no study we found supports it. Please do not take a decision about marriage, health or money from a divisional chart. If you want a full reading, consult an astrologer you trust, and use the chart as one input.',
    },
  ],
  relatedToolSlugs: ['astrology'],
  faqs: [
    {
      id: 'navamsa-d9-chart-explained-faq-1',
      header: 'How many degrees is a Navamsa?',
      body: 'One Navamsa is 3°20′, a ninth of a 30 degree sign. There are 108 in the zodiac, and each is the same size as a pada, the quarter of a nakshatra. A planet’s Navamsa sign depends on which of the nine parts of its sign it is in and on the element of that sign.',
    },
    {
      id: 'navamsa-d9-chart-explained-faq-2',
      header: 'Where does the Navamsa count begin for each sign?',
      body: 'For fire signs (Aries, Leo, Sagittarius) it begins at Aries, for earth signs (Taurus, Virgo, Capricorn) at Capricorn, for air signs (Gemini, Libra, Aquarius) at Libra and for water signs (Cancer, Scorpio, Pisces) at Cancer. Equivalently, movable signs begin from themselves, fixed signs from the ninth sign from them and dual signs from the fifth.',
    },
    {
      id: 'navamsa-d9-chart-explained-faq-3',
      header: 'What does vargottama mean?',
      body: 'A planet or the Lagna is vargottama when it is in the same sign in the birth chart and in the Navamsa. It happens in the first part of a movable sign, the fifth part of a fixed sign and the ninth part of a dual sign. Tradition reads such a planet as steady and strong. It is a statement of tradition, not a measured effect.',
    },
    {
      id: 'navamsa-d9-chart-explained-faq-4',
      header: 'Is the Navamsa only for marriage?',
      body: 'No, though marriage is its best-known use. The sources we opened also read it for the strength of a planet and as a check on the promise of the birth chart. Wikipedia lists spouse, dharma and relationships as its area. It is read together with the birth chart, the dasha and the transits, and not alone.',
    },
    {
      id: 'navamsa-d9-chart-explained-faq-5',
      header: 'Does the Kundli tool show the Navamsa chart?',
      body: 'No. The Kundli tool draws the birth chart only, and its own page says that divisional charts such as the Navamsa are not included. The Navamsa placements in this article were worked out by a short script from the engine’s longitudes. You can reproduce them with the counting rule above and a birth chart.',
    },
    {
      id: 'navamsa-d9-chart-explained-faq-6',
      header: 'Is the Navamsa chart scientifically proven?',
      body: 'No. The division of each sign into nine is arithmetic, and the positions are astronomy. What a Navamsa placement is said to mean for marriage or for strength has no scientific support, and we found no study of it. Astrology is a traditional system, and a reading is best taken as a prompt for reflection.',
    },
  ],
  howToSteps: [
    { name: 'Find the sidereal longitude', text: 'Get the planet’s sidereal longitude from a birth chart, for example the Moon at Leo 28°15′ in the Mumbai example.' },
    { name: 'Find the part of the sign', text: 'Divide the degrees within the sign by 3°20′ and round up to find which of the nine parts it is in. At 28°15′ it is the ninth part.' },
    { name: 'Pick the starting sign', text: 'For fire signs start from Aries, earth signs from Capricorn, air signs from Libra and water signs from Cancer.' },
    { name: 'Count to the Navamsa sign', text: 'Count as many signs as the part number, starting with the starting sign as the first. The ninth part for a fire sign is Sagittarius.' },
    { name: 'Check for vargottama', text: 'If the Navamsa sign is the same as the birth chart sign, the planet is vargottama.' },
  ],
  howToName: 'How to place a planet in the Navamsa chart',
  sources: [
    {
      title: 'Varga (astrology)',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. The Brihat Parashara Hora Shastra defines sixteen divisional schemes named for their divisors; the Navamsa (divisor 9) is listed among the especially significant charts with spouse, dharma and relationships as its area; Venkatesa’s Sarvartha Chintamani says planets in their own navamsas gain strength; and a verse attributed to Parashara on a Moon in a vargottama Navamsa (no verse number given). The article does not define vargottama.',
      url: 'https://en.wikipedia.org/wiki/Varga_(astrology)',
    },
    {
      title: 'Navamsa Chart (D9) Explained: How It Is Calculated, Vargottama and Why It Matters',
      by: 'Hindutone',
      note: 'A commercial explainer, used only as a cross-check. We took from it the counting rule by element (which we also tested against arithmetic), the equivalent rule by movable, fixed and dual signs, the definition of vargottama and where it occurs, the uses for marriage and planetary strength, the tree-and-fruit image, the 13 minute average for the Navamsa Lagna, and its caution that a placement is not a forecast on its own. It cites no classical text, verse or chapter.',
      url: 'https://hindutone.com/astrology/navamsa-chart-d9-explained/',
    },
    {
      title: 'Navamsa',
      by: 'Astromedha',
      note: 'A commercial explainer, used only as a cross-check for the 3°20′ size of a division, the definition of vargottama, and the D9 as the traditional marriage chart read alongside the seventh house, not instead of it. It names no classical text and does not state the counting rule.',
      url: 'https://astromedha.in/learn/navamsa',
    },
    {
      title: 'Brihat Parashara Hora Shastra',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. Describes the text as the most comprehensive surviving work of Vedic natal astrology, attributed to Parashara, with its origin and date unknown, a first part dated by one scholar to about 600 to 750 CE, and a disputed authenticity. It does not describe the chapters on divisional charts.',
      url: 'https://en.wikipedia.org/wiki/Brihat_Parashara_Hora_Shastra',
    },
  ],
  method: 'lagna-houses',
  topic: { name: 'Varga (astrology)', sameAs: 'https://en.wikipedia.org/wiki/Varga_(astrology)' },
} satisfies BlogPost;
