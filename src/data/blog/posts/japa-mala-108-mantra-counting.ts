import type { BlogPost } from '@/types/blog.types';

export default {
  id: 'japa-mala-108-mantra-counting',
  slug: 'japa-mala-108-mantra-counting',
  title: 'Japa with a Mala: Why 108, How to Count and How Long a Round Takes',
  seoTitle: 'Japa Mala: Why 108 Beads, How to Count and Pace',
  excerpt: 'Why a mala has 108 beads, how to hold it and turn at the sumeru, how long a round takes at your pace, and eight common mantras to count.',
  category: 'meditation-yoga',
  tags: ['japa', 'mala', '108', 'mantra', 'sumeru', 'meru bead', 'mantra counting', 'rounds', 'sadhana'],
  authorId: 'parikshiva',
  publishedAt: '2026-12-19',
  keyTakeaways: [
    'A japa mala usually has 108 counting beads plus one larger bead, the sumeru, which is not counted and marks the start and end of a round. At the sumeru you turn the mala round instead of crossing it.',
    'No single reason for 108 is agreed. Buddhist reckonings count 108 afflictions or feelings, and the Sun’s distance from Earth is about 107.5 of its diameters. We treat these as offered explanations, not as proof of an origin.',
    'The time a round takes is 108 times the seconds you take for one repetition. At 5 seconds a repetition it is 9 minutes, at 3 seconds it is 5 minutes 24 seconds, and at 10 seconds it is 18 minutes. Time one round yourself.',
    'The site’s counter shows your place in the round (0 to 107), counts rounds as the total divided by 108, and logs to your streak only the repetitions not already logged. It cannot hear you.',
    'No source we opened sets a number of rounds, so choose a number you can keep daily. A mantra given to you by a teacher is kept to the count the teacher gave.',
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Japa is the repetition of a mantra, aloud, in a whisper or silently, and a mala is the string of beads used to count it. A mala is a counting aid and a habit. It lets you keep the tally in your fingers so that attention can stay with the sound.',
    },
    {
      type: 'paragraph',
      text: 'This article explains why the number is 108, how to hold the mala and turn it at the sumeru bead, and how to work out the length of a sitting from your own pace. It then goes through the eight mantras our counter offers and what each is traditionally for. The arithmetic comes from how the Mantra Timer counts, which we read in its code. The counter has no clock and does not measure speed, so the time figures are plain multiplication and we say so.',
    },
    { type: 'heading', level: 2, text: 'What is japa and why is a mala used?' },
    {
      type: 'paragraph',
      text: 'The word japa comes from the Sanskrit root jap, to murmur or repeat. Wikipedia’s article on japa says the term appears in Vedic literature and that the practice is found in Hinduism, Jainism, Sikhism and Buddhism. It describes three ways of saying a mantra, by how loud it is: spoken so that others nearby can hear (vaikhari), whispered with the lips barely moving (upamshu), and mental (manasika). It calls the spoken form the most suitable for beginners and the mental one hard without a base in the first. The claims in that article that each way is worth a hundred or a thousand times the one before are tradition, and we do not repeat them as fact. Pick the way that lets you keep your attention on the mantra.',
    },
    {
      type: 'paragraph',
      text: 'The repetitions are commonly counted on a japamala, which that article describes as generally 108 beads plus a head bead. Counting on beads leaves the mind free of arithmetic. A round has a clear end, and you know where you are without opening your eyes.',
    },
    { type: 'heading', level: 2, text: 'Why does a mala have 108 beads?' },
    {
      type: 'paragraph',
      text: 'There is no single agreed reason. Wikipedia’s article on the japamala says the number has been kept consistent across centuries and gives several explanations. In traditional Buddhist thought there are 108 afflictions (kleshas), another reckoning counts 108 dharmas, and East Asian Buddhism links the number to 108 meditations. Its article on the number 108 adds a calculation by the teacher Bhante Gunaratana, 6 times 3 times 2 times 3, which makes 108 feelings. In Hindu practice it lists the Lingayat use of 108-bead malas and a count of 108 points in the Sri Yantra.',
    },
    {
      type: 'paragraph',
      text: 'A popular astronomical remark is that the Sun is about 108 times its own diameter from the Earth. We checked it. NASA’s Sun fact sheet gives a mean radius of 695,700 km, so a diameter of 1,391,400 km, and a mean Earth distance of 149.6 million km. Dividing gives 107.5. So the remark is close, though not exact. It is a neat coincidence. We found nothing to show the makers of the first malas knew this, so we do not offer it as the origin.',
    },
    {
      type: 'paragraph',
      text: 'Some malas are smaller. The japamala article lists smaller malas, and of those 54, 27 and 18 divide 108 evenly (it also lists 42, 21 and 14, which do not). It adds that some malas have marker beads that split the 108 into four sections of 27. 108 has the practical virtue of being divisible by many numbers, and that makes it easy to count a fraction of a round. 108 is a tradition, and the length of the round on our counter is fixed at 108.',
    },
    { type: 'heading', level: 2, text: 'How do you hold and count a mala?' },
    {
      type: 'paragraph',
      text: 'Customs differ on the hand and the finger, and we found no single rule. The japamala article says Hindu practice commonly drapes the loop over the right index finger and holds it with the right thumb on the first bead next to the large one, and that some practitioners instead drape it over another finger (a passage the article marks as needing a citation). It says the left hand is commonly taught in Buddhist practice, though both hands are sometimes used, and in Tibetan practice the finger varies with the kind of practice. The method on our Mantra Timer page uses the middle finger of the right hand and moves each bead with the thumb. If you have a teacher, follow the teacher.',
    },
    {
      type: 'list',
      style: 'number',
      items: [
        'Choose one mantra and keep to it for the whole sitting.',
        'Sit upright. Hold the mala in the right hand, with the loop over the middle finger and the thumb moving each bead.',
        'Begin at the first bead beside the large bead. Say the mantra once for each bead, aloud, in a whisper or silently, and move on with the thumb.',
        'On reaching the large bead, you have made 108 repetitions, which is one round. Do not cross it.',
        'Turn the mala round and go back the way you came. The last bead you used becomes the first of the next round.',
        'At the end, note the number of rounds and sit in silence for a moment.',
      ],
    },
    {
      type: 'paragraph',
      text: 'The large bead has many names. The japamala article lists guru, mother, parent, Buddha, sumeru and bindu bead, and says it is not counted and that each round starts and ends on a bead beside it. Our own counter simplifies all this. It counts each tap as one and shows your place in a round from 0 to 107.',
    },
    { type: 'heading', level: 2, text: 'How long does one round of 108 take?' },
    {
      type: 'paragraph',
      text: 'It depends on how long you take to say the mantra once, which depends on the mantra, how loud you say it and how you pace it. The counter cannot tell you, because it counts taps and has no stopwatch. The sum is simple. The seconds for one round are 108 times the seconds for one repetition. The table works this out for a range of paces and also shows what a 20 minute sitting would give.',
    },
    {
      type: 'table',
      caption: 'Time for one round of 108 at a steady pace, and a 20 minute sitting at that pace, worked out as 108 times the seconds per repetition. The figures are arithmetic, not measurements of any mantra. “2 r + 84” means two completed rounds and a place of 84 in the third, which is what the counter’s ring would show.',
      head: ['Seconds per repetition', 'One round of 108', 'Repetitions in 20 minutes', 'Rounds and place in 20 minutes'],
      rows: [
        ['2', '3 min 36 s', '600', '5 r + 60'],
        ['3', '5 min 24 s', '400', '3 r + 76'],
        ['4', '7 min 12 s', '300', '2 r + 84'],
        ['5', '9 min', '240', '2 r + 24'],
        ['6', '10 min 48 s', '200', '1 r + 92'],
        ['8', '14 min 24 s', '150', '1 r + 42'],
        ['10', '18 min', '120', '1 r + 12'],
      ],
    },
    {
      type: 'paragraph',
      text: 'To use the table, say your mantra a few times with a watch, take the average, and read across. A short mantra said briskly, such as Om Namah Shivaya, will sit near the top of the table. The Gayatri, said slowly, will sit near the bottom. We have not timed either, and the pace you settle on may change as the practice becomes familiar. The point is that the number of rounds is a result of your time and pace, and not a target to rush. Saying the mantra faster only to finish a round defeats the purpose.',
    },
    {
      type: 'paragraph',
      text: 'The same sum runs the other way. If you want two rounds in a sitting and you take 5 seconds a repetition, you need 18 minutes (2 times 9). If you have 10 minutes at 4 seconds, you will get 150 repetitions, which is one round and 42 over.',
    },
    { type: 'heading', level: 2, text: 'How does the Mantra Timer count rounds?' },
    {
      type: 'paragraph',
      text: 'We read the tool’s code. Every tap, press of the Count button or tap of the space bar adds one to the mantra’s total. The page shows the total modulo 108 as your place (so the number runs from 0 to 107 and returns to 0 on the 108th count), and the whole number of times 108 goes into the total as the completed rounds. A notice appears each time the total reaches a multiple of 108.',
    },
    {
      type: 'paragraph',
      text: 'Take 300 repetitions as an example. The page shows 2 rounds and 300 in total, with the ring at 84. At 1,000 repetitions it shows 9 rounds, with the ring at 28, because 9 times 108 is 972. Each of the eight mantras keeps its own count, so choosing another does not clear the first, and Start again clears only the mantra on screen without logging it.',
    },
    {
      type: 'paragraph',
      text: 'Logging works on the difference. Log this session adds the repetitions you have counted since the last log to your totals and counts the day towards your streak, so a round that is already logged is not added again if you carry on counting. The count is kept in your browser on the device, and nothing goes to a server. The counter does not listen, so it counts taps, not chants.',
    },
    {
      type: 'cta-tool',
      toolSlug: 'mantra-timer',
      label: 'Count a round on the digital mala',
    },
    {
      type: 'paragraph',
      text: 'Japa also counts towards the practice streak kept by the daily sadhana page, alongside breathing, Trataka and Kundalini sessions. The sadhana page itself suggests three steps of 5, 5 and 7 minutes and has no japa step, so it is up to you where to place a round of japa in the day.',
    },
    { type: 'internal-link', postSlug: 'start-daily-spiritual-practice-sadhana', label: 'How to start a daily practice that lasts' },
    { type: 'heading', level: 2, text: 'How many rounds should you do?' },
    {
      type: 'paragraph',
      text: 'None of the sources we opened sets a number. Traditions and teachers give very different counts, from one round of 108 to many rounds a day. The Gayatri article says only that its japa is used as a means of atonement (a statement it marks as needing a citation) and gives no count, and the Maha Mrityunjaya article gives none either. The common advice is a count you can keep every day, so begin with one round and add slowly. If a teacher has given you a number for a mantra, keep to that number.',
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Steady is better than long',
      text: 'The tradition values regularity, and nothing in the sources we read ties a count to a promised result. Choose a number that leaves you calm and not rushed, and do not treat a missed round as a failure.',
    },
    { type: 'heading', level: 2, text: 'Which mantras are commonly counted?' },
    {
      type: 'paragraph',
      text: 'The Mantra Timer offers eight widely used mantras, each with the Devanagari text, a transliteration, the deity and a short paraphrased meaning. The meanings are paraphrases and not translations to cite. The table lists what we could confirm about each from the pages we opened and gives the traditional purpose the tool shows beside it. The purposes are traditional associations and not promised results.',
    },
    {
      type: 'table',
      caption: 'The eight mantras on the site’s counter, with the source we could confirm and the traditional purpose shown on the tool. “Not checked” means we did not open a source for that mantra.',
      head: ['Mantra', 'Deity', 'Traditional purpose on the tool', 'What we confirmed'],
      rows: [
        ['Gayatri Mantra', 'Savitr (solar)', 'Illumination of the intellect', 'A verse of the Rigveda, 3.62.10, dedicated to Savitr, a solar deity'],
        ['Om Namah Shivaya', 'Shiva', 'Devotion and inner stillness', 'Called the five-syllable mantra (Panchakshara, not counting Om), with its syllables found in the Yajurveda'],
        ['Maha Mrityunjaya', 'Shiva (Rudra)', 'Traditionally recited for healing and protection', 'Rigveda 7.59.12, addressed to Tryambaka, an epithet of Rudra, and used in japa and homa'],
        ['Om Mani Padme Hum', 'Avalokiteshvara', 'Compassion', 'A six-syllable mantra of Mahayana, most of all Tibetan, Buddhism, linked to the bodhisattva of compassion'],
        ['Saraswati Mantra', 'Saraswati', 'Knowledge and arts', 'Not checked'],
        ['Shanti Mantra', 'Universal', 'Peace', 'Not checked'],
        ['Durga Mantra', 'Durga', 'Strength and courage', 'Not checked'],
        ['Hare Krishna Maha-Mantra', 'Krishna', 'Devotion and joy', 'Not checked'],
      ],
    },
    {
      type: 'paragraph',
      text: 'On the Maha Mrityunjaya, Wikipedia’s article says Hindu traditions recite it for longevity and for mental, emotional and physical health. That is a statement of what people believe and do. It is not medical advice, and reciting it is not a substitute for treatment. If you are unwell, or someone you care for is, see a doctor first, and let the mantra be a comfort alongside care.',
    },
    {
      type: 'paragraph',
      text: 'Traditions that initiate give a mantra through a teacher. The counter offers widely used mantras for counting practice and is not initiation. If your tradition gives a mantra personally, use the one you were given. Our post on the navagraha remedies covers mantras given for the nine planets, with the same caution about claims.',
    },
    { type: 'internal-link', postSlug: 'navagraha-remedies-mantras-gemstones-rituals', label: 'Mantras for the nine planets and how they are used' },
    {
      type: 'paragraph',
      text: 'The limits are the usual ones. A round of 108 is a convention, the counter’s round cannot be changed, and sources disagree on finger, hand and the reason for the number. The article gives general guidance and is not instruction from a teacher.',
    },
  ],
  relatedToolSlugs: ['mantra-timer', 'sadhana', 'pranayama'],
  faqs: [
    {
      id: 'japa-mala-108-mantra-counting-faq-1',
      header: 'Where does the number 108 on a japa mala come from?',
      body: 'No single reason is agreed. Buddhist thought counts 108 afflictions or feelings, and the Sun is about 107.5 of its own diameters from Earth, which we calculated from NASA figures. None of these is shown to be the origin. What 108 gives you in practice is a fixed round with a larger bead to mark its end, and a number that divides evenly many ways.',
    },
    {
      id: 'japa-mala-108-mantra-counting-faq-2',
      header: 'What is the sumeru bead and why not cross it?',
      body: 'It is the larger bead at which the string closes. It is not counted, and each round starts and ends on a bead beside it. At the end of a round you turn the mala round and count back the way you came, so you do not cross it.',
    },
    {
      id: 'japa-mala-108-mantra-counting-faq-3',
      header: 'How long does one round of 108 take?',
      body: 'It is 108 times the seconds for one repetition. At 3 seconds each it takes 5 minutes 24 seconds, at 5 seconds it takes 9 minutes, and at 10 seconds it takes 18 minutes. The right pace is the one at which you can keep your attention on the mantra, so time one round with a watch and do not hurry to shorten it.',
    },
    {
      id: 'japa-mala-108-mantra-counting-faq-4',
      header: 'Does the digital counter count my chants?',
      body: 'No. It counts taps, presses of the Count button or presses of the space bar, and it has no microphone, so it cannot tell whether you said the mantra. It divides the total by 108 for completed rounds, shows your place from 0 to 107, and keeps each mantra’s count in your browser on this device.',
    },
    {
      id: 'japa-mala-108-mantra-counting-faq-5',
      header: 'Is japa done aloud, whispered or silently?',
      body: 'Texts describe all three, and the counter works for each. Wikipedia’s article on japa lists the spoken, whispered and mental ways and calls the spoken way most suitable for beginners. Choose the way that lets you keep your attention on the mantra, and if a teacher has told you which to use, follow that.',
    },
    {
      id: 'japa-mala-108-mantra-counting-faq-6',
      header: 'Can I use any mantra, or do I need initiation?',
      body: 'Traditions differ. Some give a mantra only through a teacher, and others treat widely used mantras as open to anyone. The Mantra Timer’s eight mantras are widely used and are offered for counting practice, not as initiation. If your family or teacher has given you a mantra, use that one.',
    },
  ],
  howToSteps: [
    { name: 'Choose one mantra', text: 'Pick a mantra you were given or have chosen and keep to it for the whole sitting.' },
    { name: 'Hold the mala', text: 'Sit upright and hold the mala in the right hand, with the loop over the middle finger, moving each bead with the thumb. Customs on the hand and finger differ.' },
    { name: 'Say one per bead', text: 'Begin at the first bead beside the large bead and say the mantra once for each bead, aloud, in a whisper or silently.' },
    { name: 'Turn at the large bead', text: 'Reaching it means 108 repetitions, which is one round. Do not cross it. Turn the mala round and go back the way you came.' },
    { name: 'Close the sitting', text: 'Note the number of rounds and finish with a moment of silence.' },
  ],
  howToName: 'How to count japa on a mala',
  sources: [
    {
      title: 'Japa',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Japa as repetition of a mantra found in Hinduism, Jainism, Sikhism and Buddhism, the three ways of saying it (spoken, whispered, mental), and a mala of 108 beads plus a head bead. The article’s claims of how much more effective each way is are traditional, and we leave them out.',
      url: 'https://en.wikipedia.org/wiki/Japa',
    },
    {
      title: 'Japamala',
      by: 'Wikipedia, the free encyclopedia',
      note: 'The 108 beads and the explanations offered for the number, the uncounted large bead and its names, starting and ending beside it, turning the mala rather than crossing it, the finger and hand customs, and the smaller malas, of which 54, 27 and 18 divide 108. The article carries a January 2025 notice that some sources may not be reliable, and tags some passages as needing citations.',
      url: 'https://en.wikipedia.org/wiki/Japamala',
    },
    {
      title: '108 (number)',
      by: 'Wikipedia, the free encyclopedia',
      note: 'The uses of 108 in Hindu, Buddhist and Jain traditions, including Bhante Gunaratana’s 6 x 3 x 2 x 3, the Lingayat malas and the 108 points of the Sri Yantra. It flags some of its own claims as lacking citations, so we use only the ones it states plainly.',
      url: 'https://en.wikipedia.org/wiki/108_(number)',
    },
    {
      title: 'Sun Fact Sheet',
      by: 'NASA Goddard Space Flight Center, NSSDC',
      note: 'The Sun’s mean radius (695,700 km) and Earth’s mean distance (149.6 million km), from which we worked out that the distance is about 107.5 diameters. It says nothing about malas.',
      url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html',
    },
    {
      title: 'Gayatri Mantra',
      by: 'Wikipedia, the free encyclopedia',
      note: 'The mantra as Rigveda 3.62.10, attributed to Vishvamitra and dedicated to Savitr, and its use in japa. It gives no number of repetitions.',
      url: 'https://en.wikipedia.org/wiki/Gayatri_Mantra',
    },
    {
      title: 'Mahamrityunjaya Mantra',
      by: 'Wikipedia, the free encyclopedia',
      note: 'The mantra as Rigveda 7.59.12 addressed to Tryambaka, an epithet of Rudra, its recitation in japa and homa, and the beliefs about its use. It states no count.',
      url: 'https://en.wikipedia.org/wiki/Mahamrityunjaya_Mantra',
    },
    {
      title: 'Om Namah Shivaya',
      by: 'Wikipedia, the free encyclopedia',
      note: 'The five-syllable Panchakshara and its appearance in the Yajurveda. It does not describe japa with it.',
      url: 'https://en.wikipedia.org/wiki/Om_Namah_Shivaya',
    },
    {
      title: 'Om mani padme hum',
      by: 'Wikipedia, the free encyclopedia',
      note: 'The six-syllable mantra of Mahayana and Tibetan Buddhism, linked to Avalokiteshvara. It does not describe use with prayer beads.',
      url: 'https://en.wikipedia.org/wiki/Om_mani_padme_hum',
    },
  ],
  topic: { name: 'Japa', sameAs: 'https://en.wikipedia.org/wiki/Japa' },
} satisfies BlogPost;
