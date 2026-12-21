import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'yantra',
  lastReviewed: '2026-12-20',
  lede: 'Choose one of fourteen sacred geometries, starting with the Sri Yantra, and watch it draw itself line by line. Beside each figure you get its counts, ratios and symmetries, and a separate note on what the figure means in the tradition that uses it.',
  toolHeading: 'Draw a yantra',
  about: {
    heading: 'What a yantra is',
    paragraphs: [
      'A yantra (यंत्र) is a geometric diagram, built from triangles, circles and lotus petals round a central point, that Indian traditions use as a focus for worship and meditation. The Sanskrit word means an instrument or device. Each yantra is tied to a deity or a principle and has a prescribed form.',
      'The Sri Yantra, the form this page begins with, has nine interlocking triangles round a central point called the bindu. Four triangles point upwards and are read as Shiva, and five point downwards and are read as Shakti. Where they cross they make 43 smaller triangles. Two rings of lotus petals, a circle and a square frame with four gates enclose them.',
      'The other figures are sacred geometry in a wider sense. The Shatkona and the Ashtakona belong to the Indian tradition. Most of the rest are modern esoteric names for older patterns, or plain mathematics such as the golden spiral. The page does not claim a yantra tradition for them.',
    ],
  },
  howToUse: {
    heading: 'How to use the sacred geometry lab',
    steps: [
      { name: 'Choose a form', text: 'Pick one of the fourteen geometries from the buttons at the top. The Sri Yantra is shown first.' },
      { name: 'Watch it draw', text: 'The figure draws itself stroke by stroke and then turns slowly. Choosing another form starts a fresh drawing.' },
      { name: 'Read the panels', text: 'Beside the drawing are a description, a list headed The mathematics and a note headed In tradition.' },
      { name: 'Compare forms', text: 'Move through the list to compare counts and symmetries, such as 7 circles in the Seed of Life against 19 in the Flower of Life.' },
    ],
  },
  howToRead: {
    heading: 'How to read a figure and its notes',
    items: [
      { term: 'The drawing', text: 'Gold and blue strokes are drawn in turn so that overlapping shapes can be told apart. The colours do not carry a meaning of their own.' },
      { term: 'The mathematics', text: 'A short list of counts, ratios and symmetries, for example the lens of the vesica piscis, whose height to width is root 3 to 1.' },
      { term: 'In tradition', text: 'One line on what the figure stands for among the people who use it. These are traditional or esoteric readings, not geometry.' },
      { term: 'Symbols', text: 'The letter φ stands for the golden ratio, about 1.618. D₆ and D₈ mean six-fold and eight-fold symmetry with mirror lines, and C₅ means five-fold symmetry by rotation alone.' },
      { term: 'Counts you can check', text: 'On the figure itself you can count 19 circles in the Flower of Life, 13 circles and 78 lines in Metatron’s Cube, and 10 spheres and 22 paths in the Tree of Life.' },
    ],
  },
  method: {
    heading: 'How the yantras are drawn',
    paragraphs: [
      'Each figure is drawn by code, not stored as a picture. The page works out the points from the geometry, for example circles set round a centre at equal angles, and draws the strokes one after another. The fourteen forms are the Sri Yantra, Flower of Life, Metatron’s Cube, Fibonacci Spiral, Golden Spiral, Platonic Solids, Seed of Life, Torus Field, Vesica Piscis, Shatkona, Merkaba, Golden Pentagram, Ashtakona and Tree of Life.',
      'The descriptions, counts and traditional notes are a fixed reference list kept in the page. Nothing depends on a date or a place, and nothing is saved on your device.',
    ],
    limits: [
      'The Sri Yantra on screen is simplified: four upward and five downward triangles round a bindu, inside two rings of lotus petals, a circle and a square frame with four gates. The triangles are equilateral in shape and sized by eye, so they do not cross to make the 43 smaller triangles. It shows the idea, not the true proportions, so it is not a pattern for a yantra to be made or worshipped.',
      'The Fibonacci Spiral is drawn as quarter-circle arcs through squares of side 1, 1, 2, 3, 5, 8, 13, 21 and 34, and the Golden Spiral as a true logarithmic curve whose radius grows by the golden ratio every quarter turn. The Platonic Solids are five wireframes in one fixed flat view, with hidden edges drawn, and the Torus is a set of tilted ellipses.',
      'Only the Sri Yantra, Shatkona and Ashtakona come from the Indian yantra tradition. Statements about energy fields in the tradition notes are beliefs, not measured effects.',
    ],
  },
  faq: {
    heading: 'Yantras: questions people ask',
    items: [
      { id: 'ya-what', header: 'What is a yantra in simple terms?', body: 'A diagram made of lines and proportions, such as triangles, circles and petals round a central point, that a tradition uses as a focus for worship or meditation. Each one is linked with a deity or a principle. Unlike a picture of a deity, it carries its meaning in its geometry alone.' },
      { id: 'ya-triangles', header: 'How many triangles are in the Sri Yantra?', body: 'Nine interlocking ones: four point upwards and five point downwards. Where they overlap they make 43 smaller triangles around the central bindu. The figure drawn on this page has nine triangles, four pointing up and five down, but they are drawn as simple equilateral shapes by eye, so it does not make the 43 smaller triangles.' },
      { id: 'ya-draw', header: 'How is the Sri Yantra drawn?', body: 'The finished figure has layers from the centre outwards: the bindu, the interlaced triangles, two rings of lotus petals, a circle and a square frame with four gates. The hard part is placing the nine triangles so that their points meet where they should. Several exact constructions have been published.' },
      { id: 'ya-sacred', header: 'What is sacred geometry?', body: 'The study of shapes and proportions that traditions treat as meaningful, such as the circle, the triangle, the golden ratio and the Platonic solids. A yantra is one kind. Of the fourteen forms in this lab, only three belong to the Indian yantra tradition, and the rest are wider sacred geometry.' },
      { id: 'ya-meaning', header: 'What does the Sri Yantra mean?', body: 'In its tradition it is the yantra of the goddess Tripura Sundari, and it stands for the union of Shiva and Shakti, the two principles its upward and downward triangles represent. It is a symbol with a long history of use in worship, not a device with a measured effect.' },
      { id: 'ya-gaze', header: 'Can I use the Sri Yantra for meditation?', body: 'Many people do, by resting the eyes on the central bindu while the breath settles. The Trataka tool on this site offers the Sri Yantra as one of its gazing objects, with a timer. Treat it as a concentration exercise rather than a remedy for anything.' },
    ],
  },
  relatedTools: [
    { slug: 'tratak', why: 'Gaze at a Sri Yantra in full screen with a timer and breath pacing.' },
    { slug: 'vastu', why: 'Vastu lays its own mandala grid over the plan of a home.' },
    { slug: 'planet-mandala', why: 'Another mandala: the nine grahas arranged round the Sun, with their meanings.' },
    { slug: 'mantra-timer', why: 'Count mantra repetitions while keeping a yantra in view.' },
  ],
  features: [
    'Fourteen geometries including the Sri Yantra',
    'Each figure draws itself stroke by stroke',
    'Counts, ratios and symmetries for every form',
    'A separate note on what each form means in tradition',
  ],
  appCategory: 'EducationalApplication',
  topic: { name: 'Sri Yantra', sameAs: 'https://en.wikipedia.org/wiki/Sri_Yantra' },
  aliases: ['Sri Yantra Geometry', 'Sacred Geometry Lab', 'Yantra Drawing'],
  frame: 'tall',
  keywords: { primary: 'sri yantra', secondary: ['what is a yantra', 'sri yantra geometry', 'nine interlocking triangles', 'sacred geometry', 'yantra meaning', 'how a yantra is drawn'] },
};

export default content;
