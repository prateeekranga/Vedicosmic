import type { BlogPost } from '@/types/blog.types';

export default {
  id: 'hora-planetary-hours-explained',
  slug: 'hora-planetary-hours-explained',
  title: 'Hora Explained: Planetary Hours, the Chaldean Order and the Weekday Names',
  seoTitle: 'Hora Explained: Planetary Hours and the Weekday Order',
  excerpt: 'Hora divides day and night into 24 unequal planetary hours in the Chaldean order. See why the weekdays follow it, with a worked table for New Delhi.',
  category: 'cosmology',
  tags: ['hora', 'planetary hours', 'chaldean order', 'muhurta', 'panchang', 'vara', 'daily timings'],
  authorId: 'parikshiva',
  publishedAt: '2026-12-19',
  keyTakeaways: [
    'A hora is a planetary hour. The daytime from sunrise to sunset is divided into 12 equal parts and the night from sunset to the next sunrise into 12 more, so a day has 24 horas, each ruled by one of the seven classical planets.',
    'The rulers follow the Chaldean order: Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon. In a day-by-day count, which starts with the Sun, the order reads Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars.',
    'The weekday names come from this order. Twenty-four leaves a remainder of 3 when divided by 7, so each day begins three places further along the order, and the first hora of the day gives the day its name.',
    'Horas are not sixty minutes long. In New Delhi on Monday 21 June 2027 a day hora lasts 69.8 minutes and a night hora 50.2 minutes. Across 2027 the day hora there runs from 51.6 minutes on 22 December to 69.8 minutes on 21 June.',
    'Tradition links each planet’s hour with certain kinds of activity. It is a custom for choosing a time, not a forecast, and the hora day runs from sunrise, so the hours after midnight still belong to the previous weekday.',
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Hora is the traditional name for a planetary hour. Instead of sixty-minute hours counted from midnight, the day is divided according to the Sun: twelve equal hours between sunrise and sunset, twelve more between sunset and the next sunrise, each handed to one of the seven classical planets in a fixed order. That one idea explains both the hora table on a panchang and the order of the weekdays.',
    },
    {
      type: 'paragraph',
      text: 'This article explains where the order comes from, why Sunday is followed by Monday and not by Tuesday, and why a hora is almost never an hour long. It works through one full day for New Delhi from the same calculation as our Planetary Hours page, and then covers how tradition uses the hours and how they differ from Rahu Kaal and Choghadiya. It is for anyone who has seen a list of horas on a panchang and wondered where it comes from.',
    },
    { type: 'heading', level: 2, text: 'What is a hora?' },
    {
      type: 'paragraph',
      text: 'Hora is a unit of time and, by extension, the planet that rules it. A day of the panchang runs from one sunrise to the next, and it holds 24 horas: 12 daytime horas (sunrise to sunset) and 12 night-time horas (sunset to the next sunrise). Each of the seven visible grahas, the Sun, Moon, Mars, Mercury, Jupiter, Venus and Saturn, rules some of them. Rahu and Ketu are not given horas in this system.',
    },
    {
      type: 'paragraph',
      text: 'The word is not originally Sanskrit. Wikipedia’s article on the Indian weekday (vara) says the hora concept is not of Sanskrit origin and appears mainly in astrological literature, while the astronomical works use the ghati and vighati instead. Its article on Hora in Jyotisha notes that the Greek word was part of everyday language from early times and doubts the alternative derivation from the Sanskrit ahoratra, suggested in the Brihat Parashara Hora Shastra, because it does not follow the usual rules of Sanskrit word formation. Our Planetary Hours page makes the same link to the Greek word that gave English “hour”.',
    },
    { type: 'heading', level: 2, text: 'What is the Chaldean order of the planets?' },
    {
      type: 'paragraph',
      text: 'It is the planets listed from the slowest-moving in the sky to the fastest: Saturn, Jupiter, Mars, the Sun, Venus, Mercury and the Moon. In the old Earth-centred picture this is also the order from the farthest sphere to the nearest. The hora rulers run down this list and then start again, so one planet follows another endlessly.',
    },
    {
      type: 'paragraph',
      text: 'Wikipedia’s article on planetary hours adds a caution about the name. “Chaldean” is a modern label, and the article says there is no evidence the order comes from Babylonian astrology; it appears to be a Hellenistic development of about the second century BC, citing the scholar Eviatar Zerubavel. We use the name because it is the usual one, not because it settles the origin.',
    },
    {
      type: 'paragraph',
      text: 'The engine behind our tool stores the order as it is read through a day that begins with the Sun: Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars. That is the same cycle, entered at a different point. Read Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon in a circle and you arrive at the Sun, then Venus, then Mercury, then the Moon.',
    },
    { type: 'internal-link', postSlug: 'navagraha-nine-planets-guide', label: 'The nine grahas and their natures' },
    { type: 'heading', level: 2, text: 'Why do the weekday names follow the hora order?' },
    {
      type: 'paragraph',
      text: 'Because the first hora of each day gives the day its name, and the first hora of the next day is exactly 24 horas further on. Count it through. A cycle of seven planets does not divide 24 evenly: 24 is three full cycles plus three places. So after the 24 horas of one day, the ruler of the next day’s first hora sits three places later in the cycle than the ruler of this day’s first hora.',
    },
    {
      type: 'paragraph',
      text: 'Start on a Sunday. The Sun rules the first hora, so the day is the Sun’s day. The engine gives Mercury as the ruler of the 24th hora of Sunday 20 June 2027. The next in the order is the Moon, which rules the first hora of Monday, and so on. The planet in the 24th hora of Monday is Jupiter and the next is Mars, which opens Tuesday.',
    },
    {
      type: 'table',
      caption: 'The ruler of the first and the last hora of each day, 20 to 27 June 2027, New Delhi, from the site’s engine. The first ruler of each day is the one after the last ruler of the day before.',
      head: ['Day', 'Ruler of the first hora', 'Ruler of the 24th hora'],
      rows: [
        ['Sunday 20 June', 'Sun', 'Mercury'],
        ['Monday 21 June', 'Moon', 'Jupiter'],
        ['Tuesday 22 June', 'Mars', 'Venus'],
        ['Wednesday 23 June', 'Mercury', 'Saturn'],
        ['Thursday 24 June', 'Jupiter', 'Sun'],
        ['Friday 25 June', 'Venus', 'Moon'],
        ['Saturday 26 June', 'Saturn', 'Mars'],
        ['Sunday 27 June', 'Sun', 'Mercury'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The pattern repeats after seven days, so the weekdays always run Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn. That is not the order of the planets in the sky, which is why people find it puzzling. Wikipedia’s article on the names of the days of the week reports that Plutarch, around the year 100, wrote a lost treatise asking why the days named after the planets are counted in a different order from the real one. The article on planetary hours names Vettius Valens and Dio Cassius as ancient writers who gave the explanation from the hours, and says Chaucer repeated it in his Treatise on the Astrolabe.',
    },
    {
      type: 'paragraph',
      text: 'The Indian week is the same sequence under Sanskrit names: Ravivara for the Sun, Somavara for the Moon, Mangalavara for Mars, Budhavara, Guruvara, Shukravara and Shanivara. The article on vara says the weekday lords in the Surya Siddhanta (chapter 12, verses 78 and 79) are reckoned “fourth from Saturn downwards”, which gives the same weekday order. The page adds that Indian astronomers probably borrowed the weekday idea from the Chaldeans. How the week came to India is a question we leave to the historians.',
    },
    { type: 'heading', level: 2, text: 'Are the horas really an hour long?' },
    {
      type: 'paragraph',
      text: 'No. Because twelve horas must fill the daytime and twelve more must fill the night, a hora is exactly sixty minutes only when the day and the night are equal. Wikipedia’s article on planetary hours says the difference from a clock hour grows with distance from the equator and with nearness to a solstice.',
    },
    {
      type: 'paragraph',
      text: 'We measured it for New Delhi in 2027. A day hora is shortest on 22 December, at 51.6 minutes, and longest on 21 June, at 69.8 minutes. The night hora does the reverse: from 50.2 minutes on 21 June to 68.4 minutes in late December. Around the equinoxes day and night are close to equal, and the two kinds of hora are close to sixty minutes. On 21 March 2027 they are 60.7 and 59.2 minutes.',
    },
    {
      type: 'table',
      caption: 'Length of a day hora and a night hora in New Delhi on four dates in 2027, from the site’s engine. Sunrise and sunset in IST.',
      head: ['Date', 'Sunrise', 'Sunset', 'Day hora', 'Night hora'],
      rows: [
        ['21 March', '6:25 am', '6:33 pm', '60.7 minutes', '59.2 minutes'],
        ['21 June', '5:24 am', '7:22 pm', '69.8 minutes', '50.2 minutes'],
        ['23 September', '6:10 am', '6:17 pm', '60.6 minutes', '59.4 minutes'],
        ['22 December', '7:10 am', '5:29 pm', '51.6 minutes', '68.4 minutes'],
      ],
    },
    { type: 'heading', level: 2, text: 'What does a full day of horas look like in New Delhi?' },
    {
      type: 'paragraph',
      text: 'Take Monday 21 June 2027, the longest day of the year in New Delhi. The Sun rises at 5:24 am and sets at 7:22 pm, so the daytime is 838 minutes and the night 602. One twelfth of the daytime is 69.8 minutes and one twelfth of the night is 50.2 minutes. Monday belongs to the Moon, so the Moon rules the first hora, from sunrise, and the order continues from there.',
    },
    {
      type: 'table',
      caption: 'All 24 horas of Monday 21 June 2027 in New Delhi, in IST. Day horas run from sunrise at 5:24 am to sunset at 7:22 pm; night horas run to the next sunrise at 5:24 am on Tuesday. From the site’s engine.',
      head: ['No.', 'Day hora ruler', 'Day hora time', 'Night hora ruler', 'Night hora time'],
      rows: [
        ['1 and 13', 'Moon', '5:24 to 6:34 am', 'Venus', '7:22 to 8:12 pm'],
        ['2 and 14', 'Saturn', '6:34 to 7:43 am', 'Mercury', '8:12 to 9:02 pm'],
        ['3 and 15', 'Jupiter', '7:43 to 8:53 am', 'Moon', '9:02 to 9:52 pm'],
        ['4 and 16', 'Mars', '8:53 to 10:03 am', 'Saturn', '9:52 to 10:43 pm'],
        ['5 and 17', 'Sun', '10:03 to 11:13 am', 'Jupiter', '10:43 to 11:33 pm'],
        ['6 and 18', 'Venus', '11:13 am to 12:23 pm', 'Mars', '11:33 pm to 12:23 am'],
        ['7 and 19', 'Mercury', '12:23 to 1:33 pm', 'Sun', '12:23 to 1:13 am'],
        ['8 and 20', 'Moon', '1:33 to 2:43 pm', 'Venus', '1:13 to 2:03 am'],
        ['9 and 21', 'Saturn', '2:43 to 3:52 pm', 'Mercury', '2:03 to 2:53 am'],
        ['10 and 22', 'Jupiter', '3:52 to 5:02 pm', 'Moon', '2:53 to 3:44 am'],
        ['11 and 23', 'Mars', '5:02 to 6:12 pm', 'Saturn', '3:44 to 4:34 am'],
        ['12 and 24', 'Sun', '6:12 to 7:22 pm', 'Jupiter', '4:34 to 5:24 am'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Three things stand out. First, the cycle of seven does not line up with the twelve of the day: the Moon rules the first and the eighth day hora, and the Sun the fifth and the twelfth. Second, the night does not begin with the Moon again. The 13th hora is Venus, the planet after the Sun, which ruled the 12th. The order never restarts at sunset. Third, the small hours of Tuesday morning, from 12:23 am, still belong to Monday’s hora day, because the day runs from sunrise to sunrise. If you ask for the hora at 2 am on Tuesday, the answer is Venus, the planet of Monday’s 20th hora.',
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Check against your own city',
      text: 'The times above are for New Delhi only. Sunrise and sunset move with the season and the place, and every hora moves with them. The Planetary Hours page recalculates all 24 for your own city, and the horas of a city on the coast or far to the east will start at quite different clock times.',
    },
    {
      type: 'cta-tool',
      toolSlug: 'planetary-hours',
      label: 'See today’s horas for your city',
    },
    { type: 'heading', level: 2, text: 'How is hora used in muhurta?' },
    {
      type: 'paragraph',
      text: 'In the almanac tradition, the planet that rules an hour colours the kind of activity suited to it. Our Planetary Hours page lists the traditional pairings it shows for the running hora. The Sun’s hour is linked with leadership and official matters, the Moon’s with family and rest, Mars with physical effort and bold action, Mercury with writing, study and trade, Jupiter with teaching, spiritual practice and ceremony, Venus with art, relationships and celebration, and Saturn with discipline, repairs and long-term work.',
    },
    {
      type: 'paragraph',
      text: 'These pairings are a custom for choosing a moment, not a forecast. Nothing in the sources we opened measures whether work begun in a particular hora fares differently, and we do not claim that it does. For a practical day, people who use the horas typically glance at the ruler of the next hour before a meeting, a lesson or a purchase, and treat the match as a small preference, not a rule. Where the hora clashes with something fixed, such as an exam time or a train, you simply carry on.',
    },
    {
      type: 'paragraph',
      text: 'Hora is also the root of a wider branch. Wikipedia’s article on Hora in Jyotisha lists it as a branch of Indian astrology that covers natal predictions, the choice of auspicious times (muhurta) and questions answered from the moment they are asked (prashna). The planetary hour of this article is the muhurta use of the word.',
    },
    { type: 'heading', level: 2, text: 'How is hora different from Rahu Kaal and Choghadiya?' },
    {
      type: 'paragraph',
      text: 'All three divide the daylight, but with different counts and different aims. Rahu Kaal is one of eight equal parts of the daytime, chosen by the weekday, and it is a period to avoid for beginnings. Choghadiya divides the daytime and the night into eight parts each and names each one good, neutral or avoided. Hora divides them into twelve parts each and names the ruling planet, with no part forbidden. So a Rahu Kaal, which is 1.5 horas long on average, usually overlaps two horas, and neither of the others cancels a hora.',
    },
    {
      type: 'paragraph',
      text: 'Our two companion articles explain the others in full. Because they all take their start from sunrise, they move together through the seasons and across cities, and a panchang that lists them is only as accurate as its sunrise.',
    },
    { type: 'internal-link', postSlug: 'rahu-kaal-explained', label: 'Rahu Kaal: timings, calculation and what to avoid' },
    { type: 'internal-link', postSlug: 'choghadiya-explained', label: 'Choghadiya: the eight good and bad parts of the day' },
    {
      type: 'paragraph',
      text: 'The limits are the usual ones. Our sunrise is the moment the Sun’s upper edge appears on a sea-level horizon, with standard refraction, so a hill station or a coast can differ by a minute or two. Some Western sources count planetary hours from 6 am or from midnight instead; Jyotisha counts them from sunrise, and so do we. A priest or a family almanac decides for an important event.',
    },
    { type: 'internal-link', postSlug: 'brahma-muhurta-time-and-meaning', label: 'Brahma Muhurta: the pre-dawn hour and its meaning' },
  ],
  relatedToolSlugs: ['planetary-hours', 'panchang'],
  faqs: [
    {
      id: 'hora-planetary-hours-explained-faq-1',
      header: 'How many horas are there in a day?',
      body: 'Twenty-four: twelve from sunrise to sunset and twelve from sunset to the next sunrise. Because day and night are rarely equal in length, the twelve horas of the day and the twelve of the night usually differ from one another and from sixty minutes. The day of hora runs from one sunrise to the next, not from midnight to midnight.',
    },
    {
      id: 'hora-planetary-hours-explained-faq-2',
      header: 'Which planet rules the first hora of each day?',
      body: 'The planet the weekday is named after: the Sun on Sunday, the Moon on Monday, Mars on Tuesday, Mercury on Wednesday, Jupiter on Thursday, Venus on Friday and Saturn on Saturday. The later horas of the day follow the Chaldean order, so the first hora also decides the rest of the day.',
    },
    {
      id: 'hora-planetary-hours-explained-faq-3',
      header: 'Why is the hora I see on a panchang different from a website for another city?',
      body: 'Horas are counted from local sunrise and sunset, so they differ from place to place and from day to day. Two correct tables for two cities will not agree, and a table printed for one city is wrong in another. Check that the place and the date are yours, and that the table uses sunrise to sunrise.',
    },
    {
      id: 'hora-planetary-hours-explained-faq-4',
      header: 'Is there a bad hora?',
      body: 'Not in the way Rahu Kaal or a Kaal Choghadiya is avoided. Each hora has its own character in the tradition, and a Saturn hora is linked with patience and discipline, not with misfortune. Some people prefer to avoid beginning something in a hora whose planet they regard as unfriendly to the matter, but we found no source that gives a fixed list.',
    },
    {
      id: 'hora-planetary-hours-explained-faq-5',
      header: 'Is the hora system scientifically proven?',
      body: 'No. The times are astronomy: sunrise and sunset can be calculated exactly. The belief that a hora affects what is done in it has no scientific support, and we found no study of it. It is a cultural and astrological custom that people keep as a way of choosing a considered moment, and you can use it or ignore it.',
    },
  ],
  howToSteps: [
    { name: 'Find sunrise, sunset and the next sunrise', text: 'Look up the times for your place and date. For New Delhi on Monday 21 June 2027 they are 5:24 am, 7:22 pm and 5:24 am the next morning.' },
    { name: 'Divide the daytime and the night by twelve', text: 'The daytime of 838 minutes gives day horas of 69.8 minutes. The night of 602 minutes gives night horas of 50.2 minutes.' },
    { name: 'Name the first ruler', text: 'The first hora belongs to the planet of the weekday. Monday belongs to the Moon.' },
    { name: 'Follow the Chaldean order', text: 'Give each later hora the next planet in the order Sun, Venus, Mercury, Moon, Saturn, Jupiter, Mars, and start the cycle again after Mars. Monday runs Moon, Saturn, Jupiter, Mars, Sun, Venus, Mercury, Moon and so on.' },
    { name: 'Carry on into the night', text: 'The cycle does not restart at sunset. The 13th hora, the first of the night, takes the planet after the 12th: after the Sun comes Venus.' },
  ],
  sources: [
    {
      title: 'Planetary hours',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. The Chaldean order and its modern name, the planets ruling the hours, the remainder of 3 that sets the weekday order, equal division of day and night into 12 so the hours are unequal and differ more the farther the place is from the equator and the nearer the date is to a solstice, and Vettius Valens and Dio Cassius as ancient writers on the order.',
      url: 'https://en.wikipedia.org/wiki/Planetary_hours',
    },
    {
      title: 'Vara (astronomy)',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. The Indian weekday names and planet lords, the 24 horas given to the planets in order from the slowest, the first hora naming the day, the Surya Siddhanta rule (chapter 12, verses 78 and 79) of the lords “fourth from Saturn downwards”, that hora is not of Sanskrit origin and that Indian astronomers probably borrowed the weekday idea from the Chaldeans.',
      url: 'https://en.wikipedia.org/wiki/Vara_(astronomy)',
    },
    {
      title: 'Names of the days of the week',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. The weekday order Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, the order of the planets by distance, and Plutarch’s lost treatise asking why the days are counted in another order. The article marks its own answer, planetary hours, as needing a citation, so we take that explanation from the planetary hours article above.',
      url: 'https://en.wikipedia.org/wiki/Names_of_the_days_of_the_week',
    },
    {
      title: 'Hora (astrology)',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. Hora as a branch of Jyotisha, its uses in natal, muhurta and prashna work, and a footnote on the Greek word and the doubtful derivation from ahoratra (it does not follow Sanskrit word formation). It carries a notice that it needs more citations, so we use it only for those points.',
      url: 'https://en.wikipedia.org/wiki/Hora_(astrology)',
    },
  ],
  method: 'panchang',
  topic: { name: 'Planetary hours', sameAs: 'https://en.wikipedia.org/wiki/Planetary_hours' },
} satisfies BlogPost;
