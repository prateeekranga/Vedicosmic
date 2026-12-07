import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'kundalini',
  lastReviewed: '2026-12-06',
  lede: 'Choose an animated journey through the seven chakras, with a tone, a bija mantra and an optional spoken cue at each centre, or follow a guided video with a three-stage breath guide beneath it. Both are paced and gentle, and you can stop at any time.',
  toolHeading: 'Choose a journey or a video',
  about: {
    heading: 'What Kundalini meditation is',
    paragraphs: [
      'Kundalini meditation is a practice that works with kundalini, which yoga and tantra texts describe as a latent energy pictured as a serpent coiled three and a half times at the base of the spine. Breath, mantra and attention are traditionally used to direct awareness up the central channel, the sushumna, through a series of centres called chakras.',
      'Traditions list seven principal chakras, from muladhara at the base of the spine to sahasrara at the crown. Each has a bija mantra, a seed syllable: lam, vam, ram, yam and ham for the first five, and om at the brow and the crown. Schools differ in the details, and this is a traditional map for meditation, not anatomy.',
      'The texts call kundalini practice powerful and advise approaching it gradually, with guidance. A short, gentle meditation such as this one is a way to learn the sequence of centres. It is not a way to force any experience.',
    ],
  },
  howToUse: {
    heading: 'How to practise a seven-chakra meditation',
    asHowTo: true,
    steps: [
      { name: 'Sit tall', text: 'Sit on a chair or cross-legged with the spine upright and nothing tight at the waist. Rest the hands on the knees and close the eyes.' },
      { name: 'Settle the breath', text: 'Breathe slowly through the nose for a minute, until the breath is even and unhurried.' },
      { name: 'Begin at the base', text: 'Place attention at the base of the spine, repeat lam silently and picture red light. Stay for about forty-five seconds.' },
      { name: 'Move up the spine', text: 'Repeat for each centre: vam at the lower belly in orange, ram at the navel in yellow, yam at the heart in green, ham at the throat in blue, and om between the eyebrows in indigo.' },
      { name: 'Rest at the crown', text: 'At the top of the head rest in silence or in om, then let the breath become natural and sit quietly for a few minutes.' },
    ],
  },
  howToRead: {
    heading: 'What the screen shows',
    items: [
      { term: 'Immersive Journey', text: 'A full-screen animation of a serpent climbing a spine through seven lotuses. The top shows the current centre’s bija, name and frequency, and the foot shows the time left and a count from 1 to 7.' },
      { term: 'Time at each chakra', text: 'Thirty, 45, 60 or 90 seconds per centre, giving a journey of 3:30, 5:15, 7:00 or 10:30. Forty-five seconds is selected at first.' },
      { term: 'The seven centres', text: 'Root (muladhara, lam, 396 Hz), sacral (svadhisthana, vam, 417), solar plexus (manipura, ram, 528), heart (anahata, yam, 639), throat (vishuddha, ham, 741), third eye (ajna, om, 852) and crown (sahasrara, aum, 963).' },
      { term: 'Music', text: 'Serpent Drone is a low bass, Chakra Tones are pure rising tones and Celestial is an airy shimmer. A tone glides to each centre’s pitch, and a bell sounds when the crown is reached.' },
      { term: 'Mantra voice', text: 'An optional spoken line at each centre in English or Hindi. The Hindi line gives the Sanskrit name and writes the bija in Devanagari.' },
      { term: 'Guided Video', text: 'An embedded YouTube video that needs an internet connection. Beneath it, a breath guide in three stages: stabilise the breath (10 minutes), breath to the navel (15) and whole-body awareness (20), each with an animation. A breath there is 8 seconds, in for 3, hold for 2 and out for 3, which is 7.5 breaths a minute.' },
    ],
  },
  method: {
    heading: 'How this Kundalini meditation works',
    paragraphs: [
      'The journey is a timer cut into seven equal parts. At each boundary the page lights the next chakra, glides a synthesised tone to that chakra’s pitch and, if the voice is on, speaks the cue. When the crown is reached a bell sounds and the drone fades out over about five seconds. The music is generated in your browser rather than played from a recording, and the spoken cues use speech voices on your device. A finished journey adds its length to your practice streak on this device. Leaving early adds nothing. Where the browser allows it, the screen is kept awake during the journey.',
      'The video is hosted by YouTube and loads only when you choose Guided Video. The breath guide beneath it summarises the video’s three-stage method in text and animation, and its minutes are taken from that guide, and its breath counts follow from the 8-second breath shown, not from any measurement by this page.',
    ],
    limits: [
      'Seven chakras with these seed syllables is one traditional map, and other schools count differently. The frequency given to each centre is a modern convention, not a classical teaching.',
      'The page detects no experience and makes no promise that any rise of energy will occur. It is a paced visualisation with sound.',
      'Stop if you feel dizzy, anxious or distressed. If you have a history of psychosis, severe anxiety or trauma, speak to a clinician or an experienced teacher before practising.',
    ],
  },
  faq: {
    heading: 'Kundalini meditation: questions people ask',
    items: [
      { id: 'ku-safe-home', header: 'Is kundalini meditation safe to practise at home?', body: 'A short, slow visualisation practised seated, like this one, asks little of the body. Intense kundalini techniques are traditionally taught by a teacher, though. Stop if you feel dizzy, anxious or distressed. If you have a history of psychosis, severe anxiety or trauma, speak to a clinician first.' },
      { id: 'ku-bija', header: 'What are the bija mantras of the seven chakras?', body: 'Lam for the root, vam for the sacral, ram for the solar plexus, yam for the heart, ham for the throat, and om for the third eye and the crown. A bija is a seed syllable, repeated while attention rests at that centre. Schools differ, and this page uses the common sequence.' },
      { id: 'ku-rising', header: 'What is meant by the rising of kundalini?', body: 'In tantric and hatha yoga texts it means energy stirred at the base of the spine and moving up the sushumna to the crown, often described as union with pure consciousness. It is a traditional description of inner practice, not a measurable event, and this page does not promise it will happen.' },
      { id: 'ku-length', header: 'How long does a seven-chakra meditation take?', body: 'Here the journey runs from 3 minutes 30 seconds to 10 minutes 30 seconds, depending on whether you spend 30, 45, 60 or 90 seconds at each centre. A first-time visitor can start with the shortest and lengthen it once the order of centres feels familiar.' },
      { id: 'ku-journey-video', header: 'What is the difference between the journey and the guided video?', body: 'The journey is an animated, timed sequence made by this page, with a tone and a bija cue at each chakra. The video is a recorded spoken guide hosted on YouTube, with a written three-stage breath guide below it. The video needs an internet connection to play.' },
      { id: 'ku-hindi', header: 'Can I do a chakra meditation online with Hindi mantras?', body: 'Yes. In the journey the spoken cue can be English or Hindi, and the Hindi cue says each centre’s Sanskrit name and its bija in Devanagari. Speech comes from voices installed on your device, so a Hindi voice must be available for it to sound right.' },
    ],
  },
  relatedTools: [
    { slug: 'pranayama', why: 'Practise slow, counted breathing before a long seated meditation.' },
    { slug: 'chakra-frequency-player', why: 'Listen to one centre’s tone for as long as you wish.' },
    { slug: 'chakra-assessment', why: 'Reflect on which centres you feel most drawn to work with.' },
    { slug: 'soundbath', why: 'Mix bowls and tanpura as a different background for sitting.' },
  ],
  features: [
    'Animated journey through seven chakras',
    'Three music styles and four timings per centre',
    'Bija mantra shown and spoken at each centre in English or Hindi',
    'Guided video with a three-stage breath guide',
    'Safety notes on stopping and when to seek advice',
  ],
  appCategory: 'LifestyleApplication',
  topic: { name: 'Kundalini', sameAs: 'https://en.wikipedia.org/wiki/Kundalini' },
  aliases: ['Guided Kundalini Meditation', 'Seven Chakra Meditation', 'Chakra Meditation Online', 'Bija Mantra Meditation'],
  frame: 'tall',
  keywords: { primary: 'kundalini meditation', secondary: ['guided kundalini meditation', 'seven chakra meditation', 'bija mantras lam vam ram yam ham om', 'chakra meditation online'] },
};

export default content;
