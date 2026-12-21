import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'vastu',
  lastReviewed: '2026-12-20',
  lede: 'Pick a room of the home, such as the kitchen, bedroom or pooja room, and see which of the eight directions Vastu texts give it, with the element and guardian of each direction. You can also tap a direction to see what suits it and what to keep out.',
  toolHeading: 'Find a room’s direction',
  about: {
    heading: 'What Vastu Shastra is',
    paragraphs: [
      'Vastu (वास्तु) Shastra is the traditional Indian code of design for buildings and sites. It sets out which parts of a plot or home suit which uses, according to the eight directions, the five elements and a grid called the Vastu Purusha Mandala. It is a design tradition, not a science of measured effects.',
      'The mandala imagines the plot as the body of the Vastu Purusha, lying face down with his head in the north-east and his feet in the south-west. The plot is divided into a grid of 81 or 64 squares, each ruled by a deity, and the centre, the Brahmasthan, is kept open. Each of the eight directions also has a guardian, the Dikpala.',
      'Common placements follow from this scheme: the kitchen in the south-east, the quarter of Agni, the pooja room in the north-east, the most sacred corner, and the master bedroom in the south-west, the heavy corner. This page lists them for thirteen rooms.',
    ],
  },
  howToUse: {
    heading: 'How to use the Vastu compass',
    steps: [
      { name: 'Choose a room', text: 'Select one of thirteen rooms. The plan, drawn with north at the top, lights the ideal direction in gold and the good alternatives in cyan.' },
      { name: 'Read the guidance', text: 'The panel names the ideal direction, gives a reason and a Vastu tip, and lists the good alternatives.' },
      { name: 'Tap a direction', text: 'Select any square of the plan to see its element, guardian and a short note, with what suits it and what is better avoided. The back link returns you to the room.' },
      { name: 'Open the principles', text: 'Below the tool, four panels explain the Vastu Purusha Mandala, the five elements, the eight guardians and the golden rules of placement.' },
    ],
  },
  howToRead: {
    heading: 'How to read the room placements',
    items: [
      { term: 'The plan', text: 'A three-by-three grid with north at the top. The middle square is the Brahmasthan. Gold marks the ideal direction for the chosen room and cyan marks the alternatives.' },
      { term: 'Entrance and pooja room', text: 'Main entrance: north-east, with north and east as alternatives. Pooja room: north-east, with east and north.' },
      { term: 'Kitchen and dining room', text: 'Kitchen: south-east, with north-west as the alternative. Dining room: west, with east.' },
      { term: 'Bedrooms', text: 'Master bedroom: south-west, with south and west. Children’s room: west, with north-west. Guest room: north-west, with west and east.' },
      { term: 'Living room, study and bathroom', text: 'Living room: north, with east. Study or office: north-east, with east, north, west and north-west. Bathroom or toilet: north-west, with west and south.' },
      { term: 'Store, stairs and water tank', text: 'Store room: south-west, with north-west and south. Staircase: south-west, with south and west. Water tank: north-east, with south-west and west; the tip puts an underground tank in the north-east and an overhead tank in the south-west or west.' },
      { term: 'Element and guardian', text: 'Selecting a direction names its element and its guardian, for example fire and Agni in the south-east. All eight are listed in the questions below.' },
      { term: 'Better to avoid', text: 'Each direction lists what to keep out, such as a toilet, kitchen or staircase in the north-east, and a toilet or heavy construction in the centre.' },
    ],
  },
  method: {
    heading: 'How the Vastu chart is built',
    paragraphs: [
      'Nothing is calculated. The tool is a fixed table kept in the page, with thirteen rooms and eight directions plus the centre. Each room has one ideal direction, a few alternatives, a reason and a tip. Each direction has an element, a guardian, a note and two lists, one of what suits it and one of what to avoid. Choosing a room changes only which squares are lit.',
      'The tool credits its room chart to the classical directional Vastu grid and its principles to the Vishwakarma Vastushastram. Nothing is saved on your device.',
    ],
    limits: [
      'Vastu is a traditional design code. Scientific studies have not established that where rooms are placed affects health, money or relationships, and this page does not say so.',
      'The plan is one generic house. The tool cannot read your own drawing, and the squares mean something only once your plan is oriented to north.',
      'Sources differ. Texts assign some directions different elements and some rooms to other quarters than the ones used here, and the north-west as the kitchen’s second choice is one such variation. For a real plot, consult a Vastu practitioner.',
    ],
  },
  faq: {
    heading: 'Vastu: questions people ask',
    items: [
      { id: 'va-kitchen', header: 'Which direction should the kitchen face as per Vastu?', body: 'Vastu texts place the kitchen in the south-east, the quarter of Agni, and advise the cook to face east. The north-west is offered as a second choice. The north-east is better avoided. The tip also keeps the stove and the sink apart, because one is fire and the other water.' },
      { id: 'va-bedroom', header: 'Which direction should a bedroom be in as per Vastu?', body: 'The master bedroom goes to the south-west, the heavy and grounding corner, with the south and west as alternatives. The advice is to sleep with the head to the south or east, and to keep bedrooms out of the north-east. Children’s rooms go to the west, with the north-west as the alternative.' },
      { id: 'va-pooja', header: 'Where should the pooja room be as per Vastu?', body: 'In the north-east, the quarter of Ishana and the most sacred corner of the home, with the east and north as alternatives. The tip is to face east or north while praying and to keep the space open and well lit. The north-east is also the quarter where toilets and staircases are avoided.' },
      { id: 'va-door', header: 'Which direction should the main door face as per Vastu?', body: 'Texts favour the north-east, with the north and east as alternatives, saying these quarters draw in prosperity and gentle morning light. A south-west main door is better avoided. The entrance should be kept bright, clean and free of clutter, whichever direction it faces.' },
      { id: 'va-elements', header: 'What are the eight directions in Vastu and their elements?', body: 'North is water under Kubera, east air and sun under Indra and Surya, south earth under Yama, and west water under Varuna. The corners are north-east water and ether under Ishana, south-east fire under Agni, south-west earth under Nairriti and north-west air under Vayu. The centre is ether, under Brahma.' },
      { id: 'va-flat', header: 'Can I use the Vastu chart for an apartment?', body: 'You can read it as a guide to the plan of the flat, with north at the top, judging each room by its place within the flat and not within the building. The chart covers homes only, so shops and offices are outside it, and it cannot judge your actual layout.' },
    ],
  },
  relatedTools: [
    { slug: 'panchang', why: 'Check the day’s tithi and nakshatra when choosing a date for a housewarming.' },
    { slug: 'yantra', why: 'See the Sri Yantra and other sacred geometry that tradition sets beside Vastu.' },
    { slug: 'crystals', why: 'Browse stones that crystal lore keeps in a home, such as black tourmaline near a door.' },
  ],
  features: [
    'Thirteen rooms, each with an ideal direction and alternatives',
    'Compass plan of the eight directions and the centre',
    'Element and guardian for every direction',
    'What suits each direction and what to keep out',
  ],
  appCategory: 'ReferenceApplication',
  topic: { name: 'Vastu Shastra', sameAs: 'https://en.wikipedia.org/wiki/Vastu_shastra' },
  aliases: ['Vastu Shastra for Home', 'Vastu Compass', 'Vastu Room Directions'],
  frame: 'tall',
  keywords: { primary: 'vastu directions', secondary: ['vastu for home', 'kitchen direction as per vastu', 'bedroom direction as per vastu', 'pooja room direction', 'main door vastu', 'eight directions and their elements'] },
};

export default content;
