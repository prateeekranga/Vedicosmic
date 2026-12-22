import type { BlogPost } from '@/types/blog.types';

export default {
  id: 'eclipses-2027-grahan-sutak',
  slug: 'eclipses-2027-grahan-sutak',
  title: 'Eclipses in 2027: Dates, India Visibility, Rahu and Ketu, and Sutak',
  seoTitle: 'Eclipses in 2027: Dates, IST Times, Visibility and Sutak',
  excerpt: 'The five eclipses of 2027 in IST, what India sees of the 2 August total solar eclipse, Rahu and Ketu, how sutak works and how to watch safely.',
  category: 'cosmology',
  tags: ['eclipse 2027', 'surya grahan', 'chandra grahan', 'sutak', 'rahu ketu', 'solar eclipse safety', '2 august 2027'],
  authorId: 'parikshiva',
  publishedAt: '2026-12-31',
  keyTakeaways: [
    'There are five eclipses in 2027: an annular solar eclipse on 6 February, a total solar eclipse on 2 August, and three penumbral lunar eclipses on 20 to 21 February, 18 July and 17 August.',
    'The 2 August total solar eclipse is the only one of the five that India can properly see, and only as a partial eclipse. In New Delhi it starts at 3:53 pm and ends at 5:02 pm IST, with 8 percent of the Sun’s area covered at the most. Mumbai sees 32 percent and Bengaluru 39 percent.',
    'The path of totality crosses southern Spain, North Africa, Egypt, Saudi Arabia and Yemen. NASA gives a maximum totality of 6 minutes 23 seconds.',
    'Tradition explains eclipses as Rahu and Ketu swallowing the Sun and Moon. In astronomy they are the two points where the Moon’s path crosses the Sun’s, and on 2 August the Sun is only 1.6 degrees from Ketu.',
    'Sutak, the period of restraint before an eclipse, is a tradition: 12 hours before a solar eclipse, 9 before a lunar one, and only where the eclipse is visible. The almanac we checked says only 2 August falls under it in India. Eclipse glasses to the ISO 12312-2 standard are needed throughout a partial eclipse.',
  ],
  content: [
    {
      type: 'paragraph',
      text: 'The year 2027 has five eclipses. The most striking, the total solar eclipse of 2 August, lasts up to 6 minutes 23 seconds along its path, but India lies outside that path. This article lists all five eclipses with times in Indian Standard Time, shows what each one looks like from India, and explains Rahu and Ketu, sutak and safe viewing.',
    },
    {
      type: 'paragraph',
      text: 'Global dates and magnitudes come from NASA’s eclipse catalogue. The positions of the Sun, Moon, Rahu and Ketu, and the local circumstances for Indian cities, were calculated by the same astronomy engine that powers our Panchang and Astrology pages. Where we describe sutak, we state it as tradition and not as fact.',
    },
    { type: 'heading', level: 2, text: 'What eclipses happen in 2027?' },
    {
      type: 'paragraph',
      text: 'NASA’s catalogue lists two solar and three lunar eclipses for 2027. The times below are the moment of greatest eclipse, converted to IST by our engine (NASA gives them in Terrestrial Dynamical Time, a little over a minute ahead of UT in 2027, which accounts for the small difference). The third column says what a person in India would see.',
    },
    {
      type: 'table',
      caption: 'The eclipses of 2027. Greatest eclipse in IST from the site’s engine; types and global visibility from NASA’s eclipse catalogue; the India column is our reading of both, with local figures for 2 August worked out below.',
      head: ['Eclipse', 'Greatest eclipse (IST)', 'Where it is seen', 'From India'],
      rows: [
        ['Annular solar, 6 February', '6 Feb, 9:29 pm', 'South America, Antarctica, western and southern Africa; the ring is seen in Chile and Argentina', 'Not visible; it is night'],
        ['Penumbral lunar, 20 to 21 February', '21 Feb, 4:42 am', 'Americas, Europe, Africa, Asia', 'Moon is up before dawn, but the shading is very faint'],
        ['Penumbral lunar, 18 July', '18 Jul, 9:32 pm', 'East Africa, Asia, Australia, Pacific', 'Moon is up, but the shading is barely detectable'],
        ['**Total solar, 2 August**', '**2 Aug, 3:36 pm**', 'Totality in Spain, North Africa, Egypt, Saudi Arabia, Yemen and Somalia; partial across Europe, Africa, the Middle East and western and southern Asia', '**Partial eclipse in the late afternoon**'],
        ['Penumbral lunar, 17 August', '17 Aug, 12:43 pm', 'Pacific and the Americas', 'Not visible; the Moon is below the horizon'],
      ],
    },
    {
      type: 'paragraph',
      text: 'All three lunar eclipses are penumbral. In a penumbral eclipse the Moon passes through the faint outer part of the Earth’s shadow and not the dark centre, so it dims slightly and no bite is taken out of it. NASA’s table gives the umbral magnitudes as negative (minus 0.057, minus 1.068 and minus 0.525), which means that the Moon does not touch the dark shadow at all. The 20 to 21 February eclipse comes closest. Almanacs treat penumbral eclipses differently from the others, a point we return to under sutak.',
    },
    { type: 'heading', level: 2, text: 'What can India see on 2 August 2027?' },
    {
      type: 'paragraph',
      text: 'A partial solar eclipse, in the afternoon, with the Sun well above the horizon. Totality does not reach India. NASA’s catalogue gives the greatest eclipse at 10:07:49 Terrestrial Dynamical Time with a magnitude of 1.079 and a central duration of 6 minutes 23 seconds, and traces the central path through Morocco, Spain, Algeria, Libya, Egypt, Saudi Arabia, Yemen and Somalia. Wikipedia’s article on the eclipse gives the maximum width of the path as 258 km and lists the partial region as including South and Southeast Asia. Neither page names India.',
    },
    {
      type: 'paragraph',
      text: 'For India we ran the calculation ourselves, for eight cities, with the engine’s eclipse routines. The Moon covers the Sun’s disc more in the south and west of India and hardly at all in the north-east.',
    },
    {
      type: 'table',
      caption: 'The partial solar eclipse of 2 August 2027 from eight Indian cities, in IST, calculated by the site’s engine. Obscuration is the share of the Sun’s area covered at the maximum; altitude is the Sun’s height above the horizon at that moment.',
      head: ['City', 'Begins', 'Maximum', 'Ends', 'Sun covered at maximum', 'Sun’s altitude at maximum'],
      rows: [
        ['Bengaluru', '3:58 pm', '4:53 pm', '5:43 pm', '39 percent', '25.7 degrees'],
        ['Chennai', '4:02 pm', '4:54 pm', '5:41 pm', '34 percent', '23.0 degrees'],
        ['Mumbai', '3:47 pm', '4:41 pm', '5:31 pm', '32 percent', '34.1 degrees'],
        ['Bhuj', '3:38 pm', '4:32 pm', '5:22 pm', '28 percent', '39.7 degrees'],
        ['Ahmedabad', '3:44 pm', '4:35 pm', '5:21 pm', '24 percent', '36.4 degrees'],
        ['New Delhi', '3:53 pm', '4:29 pm', '5:02 pm', '8 percent', '34.0 degrees'],
        ['Kolkata', '4:14 pm', '4:43 pm', '5:11 pm', '6 percent', '20.0 degrees'],
        ['Guwahati', '4:26 pm', '4:39 pm', '4:52 pm', 'under 1 percent', '18.7 degrees'],
      ],
    },
    {
      type: 'paragraph',
      text: 'So the eclipse is a modest one for most of India: a third of the Sun’s area at the best in the south and west, a thin bite in Delhi and nothing you would notice in Guwahati. As a check, PanchangBodh’s 2027 page lists New Delhi’s eclipse as starting at 3:53 pm, with the maximum at 4:29 pm and the end at 5:02 pm, with about 8 percent covered. This matches our calculation to the minute. A different measure, the fraction of the Sun’s diameter covered, gives a larger number than the share of area, so a news report that says a higher percentage for the same place is probably using that measure.',
    },
    { type: 'cta-tool', toolSlug: 'panchang', label: 'See the day’s panchang, sunrise and sunset for your city on 2 August 2027' },
    { type: 'heading', level: 2, text: 'Why are Rahu and Ketu blamed for eclipses?' },
    {
      type: 'paragraph',
      text: 'The story comes from the churning of the ocean for amrita. Wikipedia’s article on Rahu retells it from the Puranas, citing the Mahabharata and the Bhagavata Purana. The asura Svarbhanu sat in the row of the gods and drank some of the nectar. The Sun and Moon saw him and told Mohini, the form of Vishnu, who cut off his head. Because he had already tasted immortality, the head lived on as Rahu and the body as Ketu. Rahu tries to swallow the Sun and the Moon, but, being only a head, he cannot keep them and they exit through his throat. This recurring chase is the grahan.',
    },
    {
      type: 'paragraph',
      text: 'The same article notes other traditions. In the Rig Veda, as the article describes it, it is the sons of Atri who free the Sun during an eclipse, and in the Pali Canon’s Samyutta Nikaya Rahu releases the Sun and Moon when they recite praise of the Buddha. The explanation in the Puranas is the one that gave the nodes their place in Jyotish.',
    },
    {
      type: 'paragraph',
      text: 'The astronomical picture lines up with the story in an interesting way. Rahu and Ketu are the north and south lunar nodes, the two opposite points where the Moon’s path crosses the Sun’s apparent path. An eclipse can only happen when the Sun and Moon are close to one of them. The nodes move slowly backwards, completing a circuit in about 18 years. Jyotish treats them as shadow grahas without a body, and our guide to the nine grahas covers what they signify.',
    },
    { type: 'internal-link', postSlug: 'navagraha-nine-planets-guide', label: 'The nine grahas, including Rahu and Ketu' },
    { type: 'internal-link', postSlug: 'planet-transits-2027-gochar', label: 'Planet transits in 2027: Saturn, Jupiter, Rahu and Ketu' },
    { type: 'heading', level: 2, text: 'Where are the Sun, Moon, Rahu and Ketu at each eclipse?' },
    {
      type: 'paragraph',
      text: 'We asked the engine for the sidereal (Lahiri) positions at the moment of greatest eclipse, using the mean node for Rahu, the convention of our Astrology page. On 2 August the Sun and Moon stand together at about 15 degrees 40 minutes of Karka (Cancer) in Pushya nakshatra, and Ketu is 1.6 degrees ahead of them at 17 degrees 18 minutes, with Rahu opposite in Makara (Capricorn).',
    },
    {
      type: 'table',
      caption: 'Sidereal (Lahiri) positions at the moment of greatest eclipse, from the site’s engine, with Rahu as the mean node and Ketu opposite. The last column is the Sun’s angular distance from the nearer node.',
      head: ['Eclipse', 'Sun', 'Moon', 'Rahu', 'Sun from nearer node'],
      rows: [
        ['Annular solar, 6 February', 'Makara 23°23′', 'Makara 23°25′', 'Makara 26°40′', '3.27°'],
        ['Penumbral lunar, 21 February', 'Kumbha 7°51′', 'Simha 7°45′', 'Makara 25°54′', '11.94°'],
        ['Penumbral lunar, 18 July', 'Karka 1°35′', 'Makara 1°43′', 'Makara 18°05′', '16.50°'],
        ['**Total solar, 2 August**', '**Karka 15°40′**', '**Karka 15°41′**', '**Makara 17°18′**', '**1.63°**'],
        ['Penumbral lunar, 17 August', 'Karka 29°56′', 'Makara 29°50′', 'Makara 16°31′', '13.43°'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The last column shows the pattern in the numbers. The total solar eclipse has the Sun only 1.63 degrees from the node, and the annular eclipse 3.27 degrees. The three lunar eclipses, with the Sun 12 to 16.5 degrees from the nearer node, are the faintest kind. The closer the luminaries are to Rahu or Ketu, the more complete the eclipse. Note that on 2 August the Sun, Moon and Ketu are within two degrees of each other. In the language of the tradition, the Sun and Moon are in the grip of Ketu. In the language of astronomy, the Moon is lined up almost exactly in front of the Sun.',
    },
    {
      type: 'paragraph',
      text: 'The engine also gives the lunar day. At the greatest eclipse on 2 August, the Moon is 0.014 degrees ahead of the Sun, so the engine calls it Shukla Pratipada, just after the new moon. Almanacs that call a solar eclipse an Amavasya event count the conjunction minutes earlier, so check your own panchang for the tithi it names.',
    },
    { type: 'internal-link', postSlug: 'amavasya-purnima-guide', label: 'Amavasya and Purnima: the new and full moon explained' },
    { type: 'heading', level: 2, text: 'What is sutak and when does it apply?' },
    {
      type: 'paragraph',
      text: 'Sutak is the period before an eclipse during which tradition asks for restraint. Drik Panchang’s page on sutak says it lasts 12 hours before a solar eclipse and 9 hours before a lunar one, which it explains as four and three prahars, there being eight prahars from sunrise to sunrise. It adds that sutak applies only where the eclipse is visible. The page presents this as Hindu belief and names no scripture, and none of the sources we opened names a classical text for the exact durations, so we treat them as established custom.',
    },
    {
      type: 'paragraph',
      text: 'During the period, the same page says, people avoid eating and drinking, and that children, the sick and the elderly are limited to one prahar (three hours) of fasting. It lists oil massage and a few other things as avoided during the eclipse itself. It tells pregnant women not to go outside during the eclipse or to cut or stitch, and it says this is believed to protect the baby. After the eclipse it advises a bath, discarding cooked food, covering grains and pickles with kusha grass or tulsi leaves, and charity. Practices differ between families and regions. None of this is medical advice, and it does not suggest that an eclipse harms a pregnancy.',
    },
    {
      type: 'paragraph',
      text: 'For 2027 the rule of visibility sorts the five eclipses neatly. PanchangBodh’s 2027 page says that only the 2 August eclipse carries sutak in India, from 3:53 am to 5:02 pm in New Delhi. The 6 February and 17 August eclipses cannot be seen in India, and the page says that penumbral phases carry no sutak. Almanacs may not all treat the faintly visible February and July penumbral eclipses alike, so ask the one you follow. Drik Panchang’s page does not say from which moment the twelve hours are counted. PanchangBodh counts back from the start of the partial eclipse, and so does the table below.',
    },
    {
      type: 'table',
      caption: 'Sutak for the 2 August 2027 eclipse by the 12-hour rule, all times in IST: 12 hours before our calculated start of the partial eclipse. Sutak ends when the eclipse ends. Cities are those of the earlier table.',
      head: ['City', 'Sutak begins (IST)', 'Eclipse begins (IST)', 'Eclipse ends and sutak ends (IST)'],
      rows: [
        ['New Delhi', '3:53 am, 2 Aug', '3:53 pm', '5:02 pm'],
        ['Mumbai', '3:47 am, 2 Aug', '3:47 pm', '5:31 pm'],
        ['Bengaluru', '3:58 am, 2 Aug', '3:58 pm', '5:43 pm'],
        ['Kolkata', '4:14 am, 2 Aug', '4:14 pm', '5:11 pm'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The usual caution applies. The rule is a custom with a long history, kept in many households and not in others. Following it, or not, is a personal and family decision, and an almanac or priest you trust should settle the exact times. Nothing in these sources says that anything bad will happen to someone who does not observe it.',
    },
    { type: 'internal-link', postSlug: 'rahu-kaal-explained', label: 'Rahu Kaal: the daily period named after Rahu' },
    { type: 'heading', level: 2, text: 'How do you watch a solar eclipse safely?' },
    {
      type: 'paragraph',
      text: 'This matters more than anything else in this article. NASA’s eclipse safety page says that the only time you can look at the Sun without protection is during totality of a total eclipse, when the Moon completely covers the Sun’s bright face. During a partial eclipse, which is all that India sees on 2 August, you need protection at all times. NASA says that looking at the Sun without the right filter causes severe eye injury.',
    },
    {
      type: 'list',
      style: 'bullet',
      items: [
        'Use eclipse glasses or a handheld solar viewer that complies with the ISO 12312-2 international standard, as NASA advises. Inspect them before each use and discard them if they are torn, scratched or otherwise damaged. Always supervise children using solar viewers.',
        'Ordinary sunglasses are not safe. NASA says regular sunglasses, no matter how dark, are not safe for viewing the Sun.',
        'Looking at the Sun through a camera lens, telescope or binoculars without a special-purpose solar filter secured over the front of the optics causes severe eye injury. Do not look through any of these while wearing eclipse glasses or holding a handheld viewer either, since the concentrated sunlight can burn through the viewer’s filter.',
        'A pinhole projector is an indirect way to see the eclipse if you have no viewer. Punch a small hole in a card, stand with the Sun behind you and look at the projected image on a surface. Do not look at the Sun through the pinhole.',
        'In India there is no totality, so there is no moment when the glasses can come off. Keep them on until the eclipse is over.',
      ],
    },
    {
      type: 'callout',
      tone: 'warning',
      title: 'Check the glasses before the day',
      text: 'NASA does not approve any particular brand of solar viewer and says safe ones should comply with ISO 12312-2. Buy yours well before 2 August, and discard any pair that is torn, scratched or otherwise damaged.',
    },
    { type: 'heading', level: 2, text: 'How should you read an eclipse in Jyotish?' },
    {
      type: 'paragraph',
      text: 'Jyotish treats an eclipse as a significant sky event, and a traditional reading looks at the sign and nakshatra in which it falls and at who is affected in a chart. We have given those two for 2 August, Karka and Pushya, and leave predictions to you and your astrologer. We did not find in any of the sources we opened a study that links eclipses with outcomes in individual lives or in the world, and we make no such claim. What can be said is that the eclipse is a visible reminder of the clockwork of the Sun, Moon and nodes, which our engine can place to a fraction of a degree years in advance.',
    },
    {
      type: 'paragraph',
      text: 'For a personal view, you can set the position of Rahu and Ketu against your own birth chart on the Astrology page, and the Panchang page shows the Sun’s and Moon’s nakshatra for any date.',
    },
    { type: 'cta-tool', toolSlug: 'astrology', label: 'See where Rahu and Ketu stand in your birth chart' },
    { type: 'internal-link', postSlug: 'panchang-101-tithi-nakshatra', label: 'The five limbs of the panchang explained' },
  ],
  relatedToolSlugs: ['panchang', 'astrology'],
  faqs: [
    {
      id: 'eclipses-2027-grahan-sutak-faq-1',
      header: 'Will the 2 August 2027 solar eclipse be visible in India?',
      body: 'Yes, as a partial eclipse in the late afternoon. By our calculation it begins around 3:38 to 4:26 pm IST depending on the city, and the Sun is 8 percent covered in New Delhi, 32 percent in Mumbai and 39 percent in Bengaluru at the maximum. Totality is not seen in India. It crosses Spain, North Africa, Egypt, Saudi Arabia and Yemen.',
    },
    {
      id: 'eclipses-2027-grahan-sutak-faq-2',
      header: 'How many eclipses are there in 2027?',
      body: 'Five: an annular solar eclipse on 6 February, a total solar eclipse on 2 August, and penumbral lunar eclipses on 20 to 21 February, 18 July and 17 August. Of these, only the 2 August eclipse is a proper sight from India, and then only as a partial eclipse.',
    },
    {
      id: 'eclipses-2027-grahan-sutak-faq-3',
      header: 'When does sutak start for the 2 August 2027 eclipse?',
      body: 'By the 12-hour rule, sutak starts 12 hours before the eclipse begins at your place, so 3:53 am IST in New Delhi and 3:47 am IST in Mumbai on 2 August, and ends when the eclipse ends. This is a tradition, and almanacs may differ by a few minutes. Your family’s panchang or priest gives the times you should follow.',
    },
    {
      id: 'eclipses-2027-grahan-sutak-faq-4',
      header: 'Is there sutak for the lunar eclipses of 2027?',
      body: 'The one almanac we opened for 2027 says none. All three lunar eclipses are penumbral, and it states that penumbral eclipses carry no sutak, while the 17 August eclipse is not visible from India at all. Other almanacs may treat the faint February and July eclipses differently, so ask the one you follow.',
    },
    {
      id: 'eclipses-2027-grahan-sutak-faq-5',
      header: 'Can I look at the partial eclipse with sunglasses?',
      body: 'No. NASA says regular sunglasses, no matter how dark, are not safe for viewing the Sun. Use eclipse glasses or a handheld solar viewer that meets ISO 12312-2, or watch a pinhole projection with the Sun behind you. In India there is no totality, so protection is needed for the whole eclipse.',
    },
    {
      id: 'eclipses-2027-grahan-sutak-faq-6',
      header: 'Why are Rahu and Ketu linked to eclipses?',
      body: 'In the Puranic story the severed head and body of the asura Svarbhanu became Rahu and Ketu, and Rahu tries to swallow the Sun and Moon. In astronomy they are the two points where the Moon’s path crosses the Sun’s path, and an eclipse can only occur when the Sun and Moon are near one of them. On 2 August 2027 the Sun is 1.6 degrees from Ketu.',
    },
  ],
  sources: [
    {
      title: 'Five Millennium Catalog of Solar Eclipses and Decade Tables: 2021 to 2030',
      by: 'Fred Espenak and Jean Meeus; NASA Eclipse Web Site (GSFC)',
      note: 'Solar eclipses of 2027: annular on 6 February (greatest eclipse 16:00:47 TD, central path through Chile and Argentina) and total on 2 August (10:07:49 TD, magnitude 1.079, central duration 6 min 23 s, path through Morocco, Spain, Algeria, Libya, Egypt, Saudi Arabia, Yemen and Somalia). The page does not mention India.',
      url: 'https://eclipse.gsfc.nasa.gov/SEdecade/SEdecade2021.html',
    },
    {
      title: 'Decade Tables of Lunar Eclipses: 2021 to 2030',
      by: 'Fred Espenak and Jean Meeus; NASA Eclipse Web Site (GSFC)',
      note: 'Lunar eclipses of 2027: penumbral on 20 February (greatest 23:14:06 TD, umbral magnitude minus 0.057), 18 July (16:04:09 TD, minus 1.068) and 17 August (07:14:59 TD, minus 0.525), with their regions of visibility.',
      url: 'https://eclipse.gsfc.nasa.gov/LEdecade/LEdecade2021.html',
    },
    {
      title: 'Future Eclipses',
      by: 'NASA Science',
      note: 'The 2027 list: annular solar eclipse on 6 February and total solar eclipse on 2 August, with a partial eclipse in most of Europe, much of Africa, the Middle East and Southeast Asia. It lists two penumbral lunar eclipses (20 to 21 February and 16 to 17 August) and not the one of 18 July; its region for the August one is wider than the decade table’s, so we use the decade table and our own altitude calculation.',
      url: 'https://science.nasa.gov/eclipses/future-eclipses/',
    },
    {
      title: 'Solar eclipse of August 2, 2027',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. Greatest eclipse given as 10:07:50 UTC, which matches NASA’s Terrestrial Dynamical Time value, so it is probably not true UTC (our engine puts it at 10:06 UTC, 3:36 pm IST); gamma 0.1421, path width 258 km, longest totality in Egypt, and the partial region including South and Southeast Asia. It does not name India. The detailed tables there are not sourced line by line.',
      url: 'https://en.wikipedia.org/wiki/Solar_eclipse_of_August_2,_2027',
    },
    {
      title: 'Eclipse Safety',
      by: 'NASA Science',
      note: 'Looking at the Sun without protection is safe only during totality; eclipse glasses and handheld viewers should meet ISO 12312-2; regular sunglasses are not safe; optics need a solar filter and must not be used with eclipse glasses; the pinhole projector method.',
      url: 'https://science.nasa.gov/eclipses/safety/',
    },
    {
      title: 'Rahu',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. The Svarbhanu story from the churning of the ocean as told in the Puranas, citing the Mahabharata and the Bhagavata Purana; the Rig Veda and Pali Canon variants; Rahu and Ketu as the lunar nodes where the paths of the Sun and Moon cross.',
      url: 'https://en.wikipedia.org/wiki/Rahu',
    },
    {
      title: 'Sutak during Eclipse',
      by: 'Drik Panchang',
      note: 'A published panchang, used for the tradition and not as a scripture. Sutak of 12 hours before a solar eclipse and 9 before a lunar one, observed only where the eclipse is visible; one-prahar limits for children, the sick and the elderly; practices before and after. It names no source text for these rules, does not say from which moment sutak is counted and does not mention penumbral eclipses.',
      url: 'https://www.drikpanchang.com/eclipse/sutak-grahan.html',
    },
    {
      title: 'Grahan dates and timings 2027',
      by: 'PanchangBodh',
      note: 'A commercial almanac, used only as a cross-check. New Delhi times for each 2027 eclipse (shown as New Delhi local time, which is IST), matching our 3:53 pm, 4:29 pm and 5:02 pm for 2 August with about 8 percent of the Sun covered, and the statement that only the 2 August eclipse carries sutak in India. The page gives the sutak start as 3:53 am.',
      url: 'https://panchangbodh.com/grahan-dates-timings/2027',
    },
  ],
  method: 'panchang',
  topic: { name: 'Solar eclipse of August 2, 2027', sameAs: 'https://en.wikipedia.org/wiki/Solar_eclipse_of_August_2,_2027' },
} satisfies BlogPost;
