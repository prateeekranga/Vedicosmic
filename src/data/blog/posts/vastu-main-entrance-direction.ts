import type { BlogPost } from '@/types/blog.types';

export default {
  id: 'vastu-main-entrance-direction',
  slug: 'vastu-main-entrance-direction',
  title: 'Vastu Main Entrance Direction: The Eight Directions and the 32 Entrance Padas',
  seoTitle: 'Vastu Main Entrance Direction: Eight Directions, 32 Padas',
  excerpt: 'What Vastu says about the main door: the eight directions, the 32 entrance squares of the Brihat Samhita, how our Vastu tool reads it, and what to do in a flat.',
  category: 'cosmology',
  tags: ['vastu', 'main entrance', 'main door direction', 'vastu shastra', 'vastu padas', 'brihat samhita', 'home', 'apartment vastu'],
  authorId: 'parikshiva',
  publishedAt: '2027-01-12',
  keyTakeaways: [
    'Our Vastu tool gives the main entrance the north-east as its ideal, with north and east as good alternatives, and marks south and south-west as better avoided. The other three directions are left without a verdict.',
    'Vastu has two layers on doors: modern guidance by the eight directions, and an older system of 32 entrance squares (padas) around the plot. The Brihat Samhita, in chapter 53, names a deity for each square and a result for each door.',
    'The chapter gives a separate result for a door in each outer square, so it does not rate a whole side as good or bad. On the east it names clearly favourable squares; on the south the one square we could match is mixed. The modern rule that a south door is simply bad is a simplification, and the chapter does not support it as a blanket verdict.',
    'Sources differ, and Vastu has no measured evidence of effects on health, money or family. Use it as a design tradition: a bright, clear, welcoming entrance is good advice in any direction.',
    'In an apartment the door is usually fixed. Judge it by its place in your flat’s plan, keep it clear and lit, and do not move house or rebuild over a direction.',
  ],
  content: [
    {
      type: 'paragraph',
      text: 'The main door is the first thing people ask about in Vastu. This article sets out what the tradition says about its direction, explains the older system of 32 entrance squares that sits behind the familiar advice, and shows how our own Vastu tool reaches its answer. It ends with what to do if you live in a flat and cannot choose the door.',
    },
    {
      type: 'paragraph',
      text: 'We read chapter 53 of the Brihat Samhita in an English translation and the site’s own tool code for the examples. Vastu is a traditional design code, and we describe it as such: nothing here promises a result.',
    },
    { type: 'heading', level: 2, text: 'Which direction is best for the main door in Vastu?' },
    {
      type: 'paragraph',
      text: 'Modern Vastu guidance favours the north-east, north and east. The reasons given are the ones in our tool: these quarters draw in gentle morning light, and the north-east, the corner of the guardian Ishana, is treated as the most sacred part of the plan. Our Vastu basics article gives the commoner shorter version, north or east, and sources differ about the north-east, so treat the list as a spread of opinion and not a single rule.',
    },
    {
      type: 'internal-link',
      postSlug: 'vastu-shastra-basics',
      label: 'Vastu Shastra basics: the directions and the elements',
    },
    {
      type: 'paragraph',
      text: 'The tool treats the plan as a nine-part grid, with north at the top: eight directions around a centre called the Brahmasthan. Each direction has an element and a guardian, or Dikpala. Wikipedia’s article on the lokapalas lists four of the guardians with their directions: Kubera in the north, Yama in the south, Indra in the east and Varuna in the west. The tool adds the four corners.',
    },
    {
      type: 'table',
      caption: 'The eight directions as the site’s Vastu tool lists them, and what it says about a main entrance in each. The centre, the Brahmasthan, is Ether under Brahma and is not an entrance direction.',
      head: ['Direction', 'Element', 'Guardian', 'Main entrance in the tool'],
      rows: [
        ['North', 'Water', 'Kubera', 'Suited'],
        ['North-east', 'Water and ether', 'Ishana', 'Ideal'],
        ['East', 'Air and sun', 'Indra and Surya', 'Suited'],
        ['South-east', 'Fire', 'Agni', 'No verdict'],
        ['South', 'Earth', 'Yama', 'Better avoided'],
        ['South-west', 'Earth', 'Nairriti', 'Better avoided'],
        ['West', 'Water', 'Varuna', 'No verdict'],
        ['North-west', 'Air', 'Vayu', 'No verdict'],
      ],
    },
    {
      type: 'paragraph',
      text: 'In the tool’s data the main entrance room has the north-east as its best direction and north and east as alternatives, with the reason “north, east and north-east draw in prosperity and gentle morning light”. The advice that goes with it is to keep the door bright, clean and free of clutter, and to avoid a south-west main door. Counting the eight directions, three are suited, two are better avoided and three carry no verdict. The tool says that the south-west is avoided for an entrance and that the south is too. It gives no verdict on the south-east, west or north-west, so we do not either. “Better avoided” is the tool’s traditional wording, and it is advice about a design tradition and not a warning.',
    },
    {
      type: 'cta-tool',
      toolSlug: 'vastu',
      label: 'Open the Vastu direction tool',
    },
    { type: 'heading', level: 2, text: 'What are the 32 entrance padas?' },
    {
      type: 'paragraph',
      text: 'Behind the eight-direction advice is an older and finer scheme. The Vastu Purusha Mandala divides the plot into a grid whose squares are called padas, and the outer ring of the grid is the ring of entrances. In chapter 53 of the Brihat Samhita, Varahamihira’s work of about the sixth century, the plot is divided into 81 squares, with ten lines in each direction. The translation we read says that 32 deities occupy the 32 exterior squares and 13 the inner squares.',
    },
    {
      type: 'paragraph',
      text: 'The ring has eight squares on each side. Verses 71 to 75 then say that the effect of the main entrance depends on the square it opens in, and list eight effects for each side, counted from a corner. Verses 72 to 75 give effects only and name no deities; the deity names come from the earlier verses on the ring. They are the names that appear on Vastu charts, such as Jayanta, Indra and Surya on the east, Yama and Gandharva on the south, Varuna and Sugriva on the west, and Soma and Bhallata on the north.',
    },
    {
      type: 'table',
      caption: 'Examples from the Chidambaram Iyer translation of the Brihat Samhita, chapter 53, verses 72 and 73. Matching an effect to a square rests on counting along the side in the order the verses give, which we could do cleanly only for the east and south.',
      head: ['Side of the plot', 'Square (by order)', 'Effect the text lists'],
      rows: [
        ['East', 'Jayanta (third from the north-east corner)', 'Gain of immense wealth'],
        ['East', 'Indra (fourth)', 'The king’s friendship'],
        ['East', 'Agni (first)', 'Injury from fire'],
        ['South', 'Brihatkshata (fourth from the south-east corner)', 'Excessive eating and drinking together with an increase of sons: a mixed result'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Three points follow. First, the chapter gives a result for each square and not one for a whole side. On the east it lists favourable effects alongside harsh ones, such as injury from fire, anger, lying and theft. On the south the effects include few sons, servitude, poverty and loss, and one mixed result. We do not claim that every side has a plainly favourable square, and the text does not set one out as a rule. Second, most of the listed effects are adverse, so the scheme cannot be applied to the many doors that exist. Third, on the west and north the translation lists the deities from the opposite corner to the one its effects start from, and we could not match names to effects with confidence, so we give no table rows for them. A practitioner working from the Sanskrit, with a surveyed plan, is the right person to settle that.',
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Read the results as tradition',
      text: 'The effects are the text’s own, such as wealth, sons and loss. They are a classical statement of what the tradition held, and they are not predictions. Nothing we found measures the effect of a door’s position, and no one should take them as a forecast for their home.',
    },
    { type: 'heading', level: 2, text: 'How does the site’s Vastu tool decide?' },
    {
      type: 'paragraph',
      text: 'It does not calculate anything. The tool is a fixed table of thirteen rooms and nine places, the eight directions and the centre. Each room has one best direction and a few alternatives, and each direction has two lists, one of what suits it and one of what to avoid. Choosing the main entrance only lights the north-east in gold and the north and east in cyan.',
    },
    {
      type: 'paragraph',
      text: 'As a worked example, take the entrance and read it two ways. By room, the entrance is best in the north-east, with the north and east as alternatives. By direction, the north-east lists “main entrance” and “porch” among its uses, the north and the east list the main entrance, and the south and south-west list it under what to avoid. The two views agree, and that is what you would expect from one table. They are one author’s reading of the tradition, and they do not use the pada system at all.',
    },
    {
      type: 'paragraph',
      text: 'The tool also has a plain limit. A door can be described in two ways: by which side of the house it lies on, and by which way it faces when you step out. The tool reads the quarter of the plan where the room sits. We did not find a source that settles which meaning modern guidance intends, so ask your consultant which they use before you compare two opinions.',
    },
    { type: 'heading', level: 2, text: 'What can you do if your flat has the wrong door?' },
    {
      type: 'paragraph',
      text: 'Most people in a city do not choose their door. The building decides it, and a lift lobby decides it again. Our tool’s own answer to this is modest: you can read it as a guide to the plan of the flat, with north at the top, and judge each room by its place within the flat and not within the building. The tool cannot read your drawing and does not cover shops or offices.',
    },
    {
      type: 'list',
      style: 'bullet',
      items: [
        'Find north with a compass or a phone compass held flat, and draw your plan with north at the top before you compare anything.',
        'Note which quarter of the flat the door sits in. If it falls in a quarter marked better avoided, you have learnt something about the tradition and nothing about your home’s future.',
        'Do the parts that are the same in every source: keep the entrance bright, clean and clear of clutter, with working lights and a door that opens freely.',
        'The Brihat Samhita’s own advice on doors includes plain sense of this kind. Verse 76, in the translation, says there will be misery if roads, trees, street corners, wells, pillars or gutters stand opposite the gate, and adds that this does not apply beyond twice the height of the house. We read it as plain sense about a blocked, awkward approach. A blocked or awkward entrance is worth fixing for ordinary reasons.',
        'If you are choosing between two flats, a good direction can be one factor among many. Light, ventilation, safety, cost and distance from work matter more to daily life.',
      ],
    },
    {
      type: 'paragraph',
      text: 'Remedies sold for an unfavourable door vary widely and have no support in the text we read. We do not endorse any, and a large spend on one is not something the tradition requires. If a family wishes to consult a Vastu practitioner about a house, the usual advice is to ask for the reasoning behind each suggestion and to keep the changes you can reverse.',
    },
    {
      type: 'internal-link',
      postSlug: 'panchang-101-tithi-nakshatra',
      label: 'Choosing a day for a housewarming',
    },
    { type: 'heading', level: 2, text: 'Is there any evidence that the door direction matters?' },
    {
      type: 'paragraph',
      text: 'No evidence we found shows it. Wikipedia’s article on Vastu shastra records the criticism of the astronomer Jayant Narlikar that its claims have no logical connection to the environment, and others call it pseudoscience. The same article describes its designs as aiming to align spaces with the Sun’s light and the wind, and that is a reasonable design aim which a door can serve in any direction.',
    },
    {
      type: 'paragraph',
      text: 'Treat Vastu as a cultural design tradition with real historical roots, which you can follow in part, in whole or not at all. It should never be a reason to feel fear about the home you live in.',
    },
    {
      type: 'internal-link',
      postSlug: 'loshu-grid-explained',
      label: 'Another traditional grid: the Lo Shu square',
    },
  ],
  relatedToolSlugs: ['vastu'],
  faqs: [
    {
      id: 'vastu-main-entrance-direction-faq-1',
      header: 'Why does Vastu prefer the north-east, north or east for an entrance?',
      body: 'Our tool’s stated reason is that these quarters draw in gentle morning light, with the north-east the most sacred corner under Ishana. Other teachers give north or east only, and the sources differ, so take it as the commonest view and not a settled rule.',
    },
    {
      id: 'vastu-main-entrance-direction-faq-2',
      header: 'Is a south-facing main door bad in Vastu?',
      body: 'Some modern guidance says so, and our tool lists the south among the directions better avoided for an entrance. Chapter 53 of the Brihat Samhita, as translated, gives a separate effect for each square on the south side, so it is more detailed than a yes or no. Whichever you read, no measured evidence shows an effect, and there is no need to fear a south or south-west door. Many good homes have one.',
    },
    {
      id: 'vastu-main-entrance-direction-faq-3',
      header: 'What are the 32 padas of the main entrance?',
      body: 'They are the squares of the outer ring of the Vastu Purusha Mandala, eight on each side of an 81-square plot. The Brihat Samhita gives each a deity and a result for a door placed there. On the east, for example, Jayanta’s square is linked with great wealth and Agni’s with injury from fire. Most listed effects are adverse. Locating a door on them needs a surveyed plan and a practitioner.',
    },
    {
      id: 'vastu-main-entrance-direction-faq-4',
      header: 'How should I apply entrance Vastu in a rented flat?',
      body: 'The door is fixed by the building, so treat the direction as information and not as a problem to solve. Keep the entrance bright, clear and well kept. Do not move house, break walls or pay for costly remedies because of a direction, and do not alter anything your landlord or society has not agreed. Vastu is a design tradition and its effects have not been measured.',
    },
    {
      id: 'vastu-main-entrance-direction-faq-5',
      header: 'Which direction does the main door face when I step out?',
      body: 'That depends on the way the rule is meant. Some guidance speaks of the side of the house the door lies on, and some of the direction you face when you step out of it. We did not find a source that settles this, so ask whoever advises you which they mean before comparing opinions.',
    },
  ],
  sources: [
    {
      title: 'Brihat Samhita, chapter 53: On House-building (vastu-vidya)',
      by: 'Varahamihira; English translation by N. Chidambaram Iyer (1884), on wisdomlib',
      note: 'The primary text. verse 42 on the 81 squares with 32 deities in the outer ring and 13 in the inner ring; verses 71 to 75 on the effect of a door in each outer square, side by side; verse 76 on a road, tree, well or pillar opposite the gate. Verses 72 to 75 list effects without naming deities, and the deity lists in verses 43 to 45 run from different corners on the west and north than the effects do, so we map names to effects only for the east and south, and not onto a plan.',
      url: 'https://www.wisdomlib.org/hinduism/book/brihat-samhita/d/doc229297.html',
    },
    {
      title: 'Vastu shastra',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. Vastu as a design tradition aligned with directions, sunlight and wind; the Brihat Samhita as an early text; the 64-square grid as one of the Vastu Purusha Mandala patterns; and criticism by Jayant Narlikar and others that its claims have no logical connection to the environment. The part we read does not discuss entrance direction.',
      url: 'https://en.wikipedia.org/wiki/Vastu_shastra',
    },
    {
      title: 'Lokapala',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. The guardians of the directions: Kubera in the north, Yama in the south, Indra in the east and Varuna in the west. The page does not list the four corner guardians, which come from our Vastu tool.',
      url: 'https://en.wikipedia.org/wiki/Lokapala',
    },
  ],
  topic: { name: 'Vastu shastra', sameAs: 'https://en.wikipedia.org/wiki/Vastu_shastra' },
} satisfies BlogPost;
