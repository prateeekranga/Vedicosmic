import type { BlogPost } from '@/types/blog.types';

export default {
  id: 'rahu-kaal-explained',
  slug: 'rahu-kaal-explained',
  title: 'Rahu Kaal Explained: Timings, Calculation and What to Avoid',
  seoTitle: 'Rahu Kaal: Meaning, Timings and How It Is Calculated',
  excerpt: 'Rahu Kaal is one eighth of the daytime, chosen by the weekday. See the weekday table, a worked calculation for New Delhi and why websites disagree.',
  category: 'cosmology',
  tags: ['rahu kaal', 'rahu kalam', 'muhurta', 'panchang', 'yamaganda', 'gulika kaal', 'daily timings'],
  authorId: 'parikshiva',
  publishedAt: '2026-12-08',
  keyTakeaways: [
    'Rahu Kaal is one of eight equal parts of the daytime, from sunrise to sunset, and the weekday decides which part: the second on Monday, the eighth on Sunday.',
    'The familiar table with 6:00 am sunrise and 6:00 pm sunset is only an illustration. In New Delhi in 2027 the real Rahu Kaal differed from it by 10 minutes or more on 324 of 365 days.',
    'On Wednesday 17 March 2027 Rahu Kaal begins at 11:32 am in Guwahati and 12:48 pm in Ahmedabad, because each city has its own sunrise and sunset.',
    'Tradition avoids beginning something new in Rahu Kaal. Work already under way continues, and the custom is guidance about beginnings, not a prediction.',
    'Yamaganda and Gulika Kaal use the same eight-part method with different weekday orders. The sources we opened give no classical verse for the rule, so we treat it as almanac practice.',
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Rahu Kaal (also written Rahu Kalam or Rahukaal) is a stretch of about an hour and a half each day that tradition avoids for beginning something new. It is one of eight equal parts of the daytime, counted from sunrise to sunset, and the weekday alone decides which part it is.',
    },
    {
      type: 'paragraph',
      text: 'This article gives the weekday rule, works out one Rahu Kaal step by step for New Delhi, and shows with computed figures why the times on different websites disagree. It then covers Yamaganda and Gulika Kaal, and what tradition does and does not ask you to avoid. It is for anyone who has seen a Rahu Kaal time on a panchang and wondered where it comes from. The timings here come from the same calculation as our Panchang page.',
    },
    { type: 'heading', level: 2, text: 'What is Rahu Kaal and why is it avoided?' },
    {
      type: 'paragraph',
      text: 'Kaal (Sanskrit kala) means time, so Rahu Kaal is the time of Rahu. Rahu is the Moon’s ascending node, one of the two points where the Moon’s path crosses the Sun’s apparent path. Eclipses happen when the Sun and Moon are near these points, and tradition counts Rahu as a shadow graha, a planet without a body. Our guide to the nine grahas explains Rahu and Ketu in full.',
    },
    { type: 'internal-link', postSlug: 'navagraha-nine-planets-guide', label: 'The nine grahas, including Rahu and Ketu' },
    {
      type: 'paragraph',
      text: 'The period is considered unfavourable for starting good undertakings, and the panchang lists it among the inauspicious timings of the day. The explanation given is the character of Rahu, a graha of confusion and obstruction in Jyotish. The reasoning is symbolic. Nothing in the sources we read measures an effect on outcomes, and the custom is best read as a habit of choosing calmer moments for important beginnings.',
    },
    { type: 'heading', level: 2, text: 'What is the Rahu Kaal time on each weekday?' },
    {
      type: 'paragraph',
      text: 'Number the eight parts of the daytime from one to eight. Rahu Kaal is never the first part. Monday takes the second, Saturday the third, Friday the fourth, Wednesday the fifth, Thursday the sixth, Tuesday the seventh and Sunday the eighth. The last column of the table shows the clock times when sunrise is at 6:00 am and sunset at 6:00 pm, so each part lasts exactly 90 minutes.',
    },
    {
      type: 'table',
      caption: 'Rahu Kaal by weekday on an idealised day: sunrise 6:00 am, sunset 6:00 pm. The part numbers are from the site’s engine.',
      head: ['Weekday', 'Part of the daytime', 'Rahu Kaal on a 6 to 6 day'],
      rows: [
        ['Monday', 'Second', '7:30 to 9:00 am'],
        ['Tuesday', 'Seventh', '3:00 to 4:30 pm'],
        ['Wednesday', 'Fifth', '12:00 to 1:30 pm'],
        ['Thursday', 'Sixth', '1:30 to 3:00 pm'],
        ['Friday', 'Fourth', '10:30 am to 12:00 pm'],
        ['Saturday', 'Third', '9:00 to 10:30 am'],
        ['Sunday', 'Eighth', '4:30 to 6:00 pm'],
      ],
    },
    {
      type: 'paragraph',
      text: 'A popular memory aid reads the table in order of the parts: “Mother Saw Father Wearing The Turban Smartly”. The initials stand for Monday, Saturday, Friday, Wednesday, Thursday, Tuesday and Sunday, which is the second to the eighth part. We checked the sentence against the engine’s weekday order and it matches. We did not find it in any printed source, so it is a folk aid and not part of the tradition’s texts.',
    },
    { type: 'heading', level: 2, text: 'How is Rahu Kaal calculated?' },
    {
      type: 'paragraph',
      text: 'The method needs only sunrise, sunset and the weekday. Take a Monday: Monday 21 June 2027 in New Delhi, the longest day of the year there. The Sun rises at 5:24 am and sets at 7:22 pm, so the daytime lasts 13 hours 58 minutes, or 838 minutes. One eighth is 105 minutes. Monday is the second part, so Rahu Kaal starts one eighth after sunrise and ends two eighths after it.',
    },
    {
      type: 'list',
      style: 'number',
      items: [
        'Find sunrise and sunset for your place and date: for New Delhi on 21 June 2027, 5:24 am and 7:22 pm.',
        'Subtract to get the daytime: 13 hours 58 minutes (838 minutes).',
        'Divide by eight: one part is about 105 minutes, or 1 hour 45 minutes.',
        'Look up the weekday’s part: Monday is the second.',
        'Rahu Kaal starts at sunrise plus one part (7:09 am) and ends at sunrise plus two parts (8:53 am).',
      ],
    },
    {
      type: 'paragraph',
      text: 'The tool works with exact times and rounds only at the end, so adding the rounded figures above can differ from it by a minute. As a check, Drik Panchang lists Rahu Kalam for New Delhi on Tuesday 8 December 2026 as 2:49 to 4:07 pm. Our calculation gives 2:49 to 4:06 pm, so the end differs by one minute. Its Yamaganda (9:37 to 10:55 am) and Gulikai Kalam (12:13 to 1:31 pm) for that day match ours to the minute.',
    },
    {
      type: 'cta-tool',
      toolSlug: 'panchang',
      label: 'See Rahu Kaal for your city and date',
    },
    { type: 'heading', level: 2, text: 'Why do Rahu Kaal timings differ between websites and cities?' },
    {
      type: 'paragraph',
      text: 'Because the table above is an illustration. Real sunrise and sunset move through the year and from place to place, and the eight parts move with them. A fixed table is right only on a day when the Sun happens to rise and set at 6:00 and 6:00.',
    },
    {
      type: 'paragraph',
      text: 'We measured the gap for New Delhi in 2027. For every day, we compared the real Rahu Kaal with the 6 to 6 table for the same weekday. The start or the end differed by under 5 minutes on only seven days, all between 10 October and 10 November. It differed by 10 minutes or more on 324 of 365 days and by 20 minutes or more on 235.',
    },
    {
      type: 'paragraph',
      text: 'The worst day was Sunday 4 July 2027: the table says 4:30 to 6:00 pm, but the real Rahu Kaal ran from 5:39 to 7:23 pm, ending 83 minutes later. In winter the worst Monday was 18 January, when the real window of 8:34 to 9:53 am began 64 minutes after the table’s 7:30 am.',
    },
    {
      type: 'table',
      caption: 'Monday Rahu Kaal through the seasons in New Delhi, 2027, in IST. The 6 to 6 table gives 7:30 to 9:00 am for every Monday.',
      head: ['Monday', 'Sunrise', 'Sunset', 'One eighth', 'Rahu Kaal'],
      rows: [
        ['4 January', '7:14 am', '5:37 pm', '78 minutes', '8:32 to 9:50 am'],
        ['22 March', '6:23 am', '6:33 pm', '91 minutes', '7:55 to 9:26 am'],
        ['21 June', '5:24 am', '7:22 pm', '105 minutes', '7:09 to 8:53 am'],
        ['20 September', '6:08 am', '6:21 pm', '92 minutes', '7:40 to 9:11 am'],
        ['20 December', '7:09 am', '5:28 pm', '77 minutes', '8:26 to 9:44 am'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The daytime in New Delhi runs from 10 hours 19 minutes around 22 December to 13 hours 58 minutes around 21 June. Rahu Kaal stretches and shrinks with it, from about 77 to 105 minutes. It is “about 90 minutes” only on average.',
    },
    {
      type: 'paragraph',
      text: 'Place matters as much as season. The table below uses one date, a Wednesday near the March equinox, so the season is the same and only the city changes. India keeps one time zone, and these two cities are about 19 degrees of longitude apart, so by the clock the Sun rises in Guwahati more than an hour before it does in Ahmedabad.',
    },
    {
      type: 'table',
      caption: 'Wednesday 17 March 2027: sunrise, sunset and Rahu Kaal (the fifth part) in seven cities, in IST. Coordinates are those of the Panchang page’s place search.',
      head: ['City', 'Sunrise', 'Sunset', 'Rahu Kaal'],
      rows: [
        ['Guwahati', '5:31 am', '5:33 pm', '11:32 am to 1:02 pm'],
        ['Kolkata', '5:44 am', '5:46 pm', '11:45 am to 1:15 pm'],
        ['Chennai', '6:15 am', '6:19 pm', '12:17 to 1:48 pm'],
        ['Bengaluru', '6:26 am', '6:30 pm', '12:28 to 1:59 pm'],
        ['New Delhi', '6:29 am', '6:30 pm', '12:30 to 2:00 pm'],
        ['Mumbai', '6:46 am', '6:49 pm', '12:47 to 2:17 pm'],
        ['Ahmedabad', '6:47 am', '6:49 pm', '12:48 to 2:19 pm'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Two sites can also differ by a few minutes for the same city. One may use the Sun’s centre and another its upper edge, and one may allow for the air bending sunlight at the horizon while another does not. Our figures use the Sun’s upper edge on a sea-level horizon, with standard refraction. A table printed for one city, such as a wall calendar, will be wrong in another. The page of Drik Panchang we opened says the same: timings differ with local sunrise and sunset and change daily through the year.',
    },
    { type: 'heading', level: 2, text: 'What are Yamaganda and Gulika Kaal?' },
    {
      type: 'paragraph',
      text: 'They are two more eighths of the daytime, found by the same method as Rahu Kaal but with their own weekday orders. Yamaganda (Yamagandam in the south) is linked to Yama, the lord of death. Gulika Kaal (Gulikai Kalam) is linked to Gulika, a name in Jyotish associated with Saturn. Each lasts one eighth of the daytime, 90 minutes on the idealised day.',
    },
    {
      type: 'table',
      caption: 'The part of the daytime used for Rahu Kaal, Yamaganda and Gulika Kaal on each weekday, from the site’s engine.',
      head: ['Weekday', 'Rahu Kaal', 'Yamaganda', 'Gulika Kaal'],
      rows: [
        ['Sunday', 'Eighth', 'Fifth', 'Seventh'],
        ['Monday', 'Second', 'Fourth', 'Sixth'],
        ['Tuesday', 'Seventh', 'Third', 'Fifth'],
        ['Wednesday', 'Fifth', 'Second', 'Fourth'],
        ['Thursday', 'Sixth', 'First', 'Third'],
        ['Friday', 'Fourth', 'Seventh', 'Second'],
        ['Saturday', 'Third', 'Sixth', 'First'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Both are commonly avoided for new beginnings, though not everywhere in the same way. Drik Panchang lists Yamaganda and Gulikai Kalam under inauspicious timings beside Rahu Kalam. The Hindutone guide we opened says families avoid beginning journeys, jobs, businesses and housewarmings in Yamaganda as in Rahu Kaal. For Gulika the sources differ. One we opened says actions begun in Gulika Kaal are believed to repeat, so it is avoided for funerals and borrowing, while some families choose it on purpose for things they want to recur. We found no classical text to settle this, so we state it as practice that varies by family.',
    },
    { type: 'heading', level: 2, text: 'What should you not do in Rahu Kaal?' },
    {
      type: 'paragraph',
      text: 'Tradition asks you to avoid beginnings. Drik Panchang names marriage rituals, engagement, entering a new home, buying gold, shares, a house or a vehicle, and starting a new business. Wikipedia’s article says the period is strictly avoided when a muhurta, a chosen auspicious time, is being selected.',
    },
    {
      type: 'paragraph',
      text: 'It does not ask you to stop what is already running. Drik Panchang says work already started can be continued during Rahu Kaal, and a second source we opened says the periods concern beginnings, not routine tasks. A meeting, a lesson or a journey already under way carries on. The same page adds that work related to Rahu itself, such as a Rahu hawan (a fire ritual), is thought to go well in this period.',
    },
    {
      type: 'paragraph',
      text: 'How strictly people keep it varies. Drik Panchang says people in South India give Rahu Kaal the most importance. A guide we opened says these periods appear in South Indian panchangs, especially in Tamil Nadu, while Gujarat, Rajasthan and much of North and West India more often use Choghadiya instead. Reading it as a reason to be fearful of the hour is not part of the tradition as the sources describe it.',
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Guidance about beginnings, not a prediction',
      text: 'Nothing here says that something started in Rahu Kaal will go wrong. Treat the period as a traditional preference for choosing another hour when you have the choice. Emergencies, fixed timetables and appointments set by others are simply done when they fall.',
    },
    { type: 'heading', level: 2, text: 'Is there a Rahu Kaal at night?' },
    {
      type: 'paragraph',
      text: 'Some panchangs also mark one. Drik Panchang says the night version is found by dividing the time from sunset to the next sunrise by eight, and calls it less popular. A second guide says most families follow only the daytime periods. The Panchang page shows the daytime Rahu Kaal, Yamaganda and Gulika Kaal, and we have not tried to cover the night-time ones.',
    },
    { type: 'internal-link', postSlug: 'choghadiya-explained', label: 'Choghadiya: the eight good and bad parts of the day' },
    { type: 'internal-link', postSlug: 'muhurta-choosing-auspicious-time', label: 'Muhurta: choosing an auspicious time' },
    { type: 'heading', level: 2, text: 'Where does the Rahu Kaal rule come from?' },
    {
      type: 'paragraph',
      text: 'We could not find a classical verse that states it. Wikipedia’s article, Drik Panchang and the guide we opened present the weekday order as the standard almanac method and name no Sanskrit text for it. The honest summary is that Rahu Kaal is long-standing almanac practice, strongest in South Indian panchangs, whose earliest written source we have not confirmed.',
    },
    {
      type: 'cta-tool',
      toolSlug: 'planetary-hours',
      label: 'Compare with the planetary hours of the day',
    },
    { type: 'internal-link', postSlug: 'panchang-101-tithi-nakshatra', label: 'The five limbs of the panchang explained' },
    {
      type: 'paragraph',
      text: 'The limits are the usual ones. Our sunrise and sunset are calculated for a sea-level horizon, so a hill station or a coast can see the Sun a minute or two earlier or later. Other panchangs can differ from ours by a minute or two, and some regional almanacs use their own sunrise convention. For a wedding or a housewarming, a priest or family almanac decides.',
    },
  ],
  relatedToolSlugs: ['panchang', 'planetary-hours'],
  faqs: [
    {
      id: 'rahu-kaal-explained-faq-1',
      header: 'Is Rahu Kalam the same as Rahu Kaal?',
      body: 'Yes. Rahu Kaal, Rahu Kalam, Rahukaal and Rahukalam are spellings of one period in different languages and regions. The word means the time of Rahu. Whatever the spelling, the rule is the same: one eighth of the daytime, chosen by the weekday, and the same figures should come out of any correct panchang for your city.',
    },
    {
      id: 'rahu-kaal-explained-faq-2',
      header: 'Can I travel during Rahu Kaal?',
      body: 'Custom varies. Many families avoid setting out on a journey in Rahu Kaal or Yamaganda. A journey already in progress is not affected, and a fixed train or flight leaves when it leaves. Where you can choose, people usually pick another time. Nothing in the tradition as we read it calls an unavoidable journey doomed.',
    },
    {
      id: 'rahu-kaal-explained-faq-3',
      header: 'Why is there never a Rahu Kaal in the first part of the day?',
      body: 'Every weekday in the table uses the second to the eighth part, and the first part is left free. Drik Panchang and Wikipedia both state this. We did not find a source that gives a reason, so we only report the fact: the first eighth after sunrise is not Rahu Kaal on any weekday.',
    },
    {
      id: 'rahu-kaal-explained-faq-4',
      header: 'What if an auspicious time falls inside Rahu Kaal?',
      body: 'Drik Panchang advises that it is always better to give up an auspicious Choghadiya that overlaps Rahu Kaal. The same logic is used when a muhurta is chosen: Rahu Kaal is avoided. Other traditions weigh the factors differently, so for an important event follow your family’s priest or almanac rather than a single rule.',
    },
    {
      id: 'rahu-kaal-explained-faq-5',
      header: 'Does Rahu Kaal work outside India?',
      body: 'The method does, because it only needs local sunrise and sunset. The fixed Indian tables do not, since they assume Indian clock times. Choose your city on the Panchang page and the eight parts are counted from your own sunrise and sunset, in your own time zone. Whether the custom is observed there is a personal choice.',
    },
    {
      id: 'rahu-kaal-explained-faq-6',
      header: 'Is Rahu Kaal scientifically proven?',
      body: 'No. The timings are astronomy: sunrise and sunset can be calculated exactly. The belief that a beginning in Rahu Kaal fares differently has no scientific support, and we found no study of it. It is a cultural and spiritual custom, kept by many people as a way of choosing a considered moment, and you can keep it or ignore it.',
    },
  ],
  howToSteps: [
    { name: 'Find sunrise and sunset', text: 'Look up sunrise and sunset for your place and date. For New Delhi on 21 June 2027 they are 5:24 am and 7:22 pm.' },
    { name: 'Work out the daytime', text: 'Subtract sunrise from sunset. Here the daytime is 13 hours 58 minutes, or 838 minutes.' },
    { name: 'Divide by eight', text: 'Divide the daytime into eight equal parts. Here one part is about 105 minutes.' },
    { name: 'Choose the weekday’s part', text: 'Rahu Kaal is the second part on Monday, the seventh on Tuesday, the fifth on Wednesday, the sixth on Thursday, the fourth on Friday, the third on Saturday and the eighth on Sunday.' },
    { name: 'Add the parts to sunrise', text: 'Rahu Kaal starts at sunrise plus the earlier parts and lasts one part. For Monday 21 June 2027 it runs from 7:09 am to 8:53 am.' },
  ],
  sources: [
    {
      title: 'Rahukaalam',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. Describes Rahu Kalam as about 90 minutes between sunrise and sunset, never in the first part, with the weekday parts, says it is strictly avoided when a muhurta is calculated, and says routine tasks already begun may continue. It cites a newspaper article, a dictionary and a calculator, no Sanskrit text.',
      url: 'https://en.wikipedia.org/wiki/Rahukaalam',
    },
    {
      title: 'Rahu Kaal',
      by: 'Drik Panchang',
      note: 'A published panchang, used as a cross-check and not as the authority for the rule. The eight-part method, the weekday periods, what is avoided, that work already started may continue, the night-time version, and importance in South India.',
      url: 'https://www.drikpanchang.com/panchang/rahu-kaal.html',
    },
    {
      title: 'Panchang for New Delhi, 8 December 2026',
      by: 'Drik Panchang',
      note: 'The page as it stood on 8 December 2026: Rahu Kalam 2:49 to 4:07 pm, Yamaganda 9:37 to 10:55 am and Gulikai Kalam 12:13 to 1:31 pm for New Delhi, compared with our calculation. Yamaganda and Gulikai Kalam are listed under inauspicious timings. The page changes daily.',
      url: 'https://www.drikpanchang.com/panchang/day-panchang.html',
    },
    {
      title: 'Rahu',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. Rahu and Ketu as the points where the Sun’s and Moon’s paths intersect, the shadow planets that cause eclipses.',
      url: 'https://en.wikipedia.org/wiki/Rahu',
    },
    {
      title: 'Rahu Kalam, Yamagandam and Gulika Kalam Explained: Weekday Tables and How to Calculate Them',
      by: 'Hindutone',
      note: 'A commercial explainer, used only for the belief that Gulika Kalam makes actions repeat, that the periods concern beginnings, their regional use, and that most families follow only the daytime periods. It gives no classical source.',
      url: 'https://hindutone.com/astrology/rahu-kalam-yamagandam-gulika-kalam-explained/',
    },
  ],
  method: 'panchang',
  topic: { name: 'Rahu Kalam', sameAs: 'https://en.wikipedia.org/wiki/Rahukaalam' },
} satisfies BlogPost;
