import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'tratak',
  lastReviewed: '2026-12-20',
  lede: 'Choose a steady point to gaze at, a candle flame, a glowing dot, the Om sign or the Sri Yantra, set a time from one to fifteen minutes, and sit in a full-screen timer with optional spoken guidance. Finished sessions count towards your practice streak.',
  toolHeading: 'Set up a gazing session',
  about: {
    heading: 'What trataka is',
    paragraphs: [
      'Trataka (त्राटक) is a yogic practice of holding a steady, unblinking gaze on one point, traditionally a candle flame, until the eyes water, and then closing the eyes to rest attention on the afterimage. The Hatha Yoga Pradipika lists it among the six shatkarmas, the cleansing practices of hatha yoga.',
      'Teachers describe it as a preparation for meditation rather than meditation itself. Fixing the eyes gives a restless mind one thing to do, and the practice is used to build the held concentration that yoga calls dharana. Common forms are jyoti trataka on a flame, bindu trataka on a small dot, and gazing at a symbol such as Om or at a yantra.',
      'Some hatha texts credit trataka with benefits for the eyes as well. This page makes no claim of that kind and treats it as a concentration exercise.',
    ],
  },
  howToUse: {
    heading: 'How to do trataka (candle gazing)',
    asHowTo: true,
    steps: [
      { name: 'Set the room', text: 'Sit upright in a dim room without a draught. Place a candle or lamp at eye level, about an arm’s length away, so you can look at it without tilting your head.' },
      { name: 'Settle the body', text: 'Breathe naturally for a minute. Let the shoulders drop and the face soften.' },
      { name: 'Gaze softly', text: 'Rest your eyes on the tip of the flame and blink as little as is comfortable. Do not stare hard. If the eyes tire or water, close them.' },
      { name: 'Close the eyes', text: 'Keep attention on the glowing afterimage in front of the brow, at the point between the eyebrows, until it fades.' },
      { name: 'Rest, then build slowly', text: 'Sit quietly for a minute. Begin with one to three minutes of gazing and lengthen the time gradually over weeks.' },
    ],
  },
  howToRead: {
    heading: 'What the setup options do',
    items: [
      { term: 'Object', text: 'Four choices: Luminous Bindu, Candle Flame, Om and Sri Yantra. The flame is an animated picture on your screen, not a real fire, so it differs from gazing at a candle in a dark room.' },
      { term: 'Light colour', text: 'Gold, indigo, white, blue or green. The colour applies to the bindu, Om and Sri Yantra, and also tints the progress ring, the breath ring and the closing glow. The candle flame keeps its own colours, and the page says so when it is chosen.' },
      { term: 'Duration', text: 'One, three, five, ten or fifteen minutes, with five selected at first.' },
      { term: 'Breath pacer', text: 'A ring around the object that swells and shrinks slowly over ten seconds, as a visual rhythm. It gives no numbers.' },
      { term: 'Timer and ambient sound', text: 'The timer shows minutes and seconds left at the foot of the screen and can be hidden. Ambient sound plays quietly behind the session. Both are on at first.' },
      { term: 'Guided voice', text: 'Spoken cues in English or Hindi at the start, about 22 seconds in, at the midpoint and 25 seconds from the end, with a reminder every 80 seconds or so in sessions over two and a half minutes. A one-minute session has no 22-second or final cue. Tapping a language plays a short sample. A soft two-note bell sounds when the time is up.' },
    ],
  },
  method: {
    heading: 'How this trataka timer works',
    paragraphs: [
      'The page runs a countdown in your browser and draws the chosen object over the whole screen. It uses no camera, so it cannot see your eyes or check that you are gazing. The practice itself is yours to do.',
      'The bell is a synthesised tone, and the spoken cues use the speech voices built into your device, so they sound different on different phones and computers. A session you complete is added to the practice streak kept in your browser on this device. Closing early with the cross button or Esc adds nothing. Where the browser allows it, the screen is kept awake during a session.',
    ],
    limits: [
      'A screen is not a flame. It does not move with the air in the room, and traditional teaching uses a real flame.',
      'Gaze gently and stop if it causes eye pain, headache or odd flashes. Take medical advice first if you have epilepsy, glaucoma or another eye condition, because the flame option flickers and the objects are bright.',
      'This page offers the basic form only. Longer or more intense forms are traditionally taught in person.',
    ],
  },
  faq: {
    heading: 'Trataka: questions people ask',
    items: [
      { id: 'tr-how-long', header: 'How long should I practise trataka?', body: 'Start with one to three minutes of gazing and add a minute every week or so, up to ten or fifteen. Short, regular sittings are the usual advice, and stopping when the eyes tire is part of the practice. This page offers 1, 3, 5, 10 and 15 minutes.' },
      { id: 'tr-said-for', header: 'What is trataka said to be good for?', body: 'Traditionally it is used to steady attention and prepare the mind for meditation. Some hatha yoga texts credit it with more, including benefits for the eyes, but those claims are not tested here. Treat it as a concentration exercise, and do not expect it to treat any condition.' },
      { id: 'tr-no-candle', header: 'Can I do trataka without a candle?', body: 'Yes. Teachers also use a black dot on a wall, a small lamp, the symbol Om or a yantra, and the gaze is held the same way. A real flame is the traditional choice. The four objects on this page are drawn on a screen, which is a convenience rather than an equal substitute.' },
      { id: 'tr-eyes-safe', header: 'Is trataka safe for the eyes?', body: 'Gaze softly and never force it: close the eyes when they tire or water. Stop if you feel pain, get a headache or see flashes. If you have glaucoma, epilepsy or another eye condition, ask a doctor before you begin.' },
      { id: 'tr-bindu', header: 'What is bindu trataka?', body: 'Bindu trataka is the form in which the gaze rests on a small point, such as a black dot on a pale wall, instead of a flame. Bindu means point or dot in Sanskrit. On this page the Luminous Bindu is a glowing dot on a dark screen, with a choice of five colours.' },
      { id: 'tr-watering', header: 'What should I do when my eyes water?', body: 'Close them and turn attention to the afterimage in front of the brow, staying with it until it fades. Then open the eyes slowly. Watering is expected in the traditional description and is not a sign of failure. Pain is a reason to stop.' },
      { id: 'tr-fullscreen', header: 'Does the trataka timer need full screen?', body: 'It asks the browser for full screen when you press Begin, to remove distractions, and Esc brings you back to the setup page. If the browser declines, the session still fills the page. Hiding the timer and turning off sound and voice gives the plainest session.' },
    ],
  },
  relatedTools: [
    { slug: 'pranayama', why: 'Settle the breath for a few minutes before you begin gazing.' },
    { slug: 'kundalini', why: 'Move from one-point gazing to a seven-centre guided meditation.' },
    { slug: 'soundbath', why: 'Add a tanpura or bowl sound if you prefer your own background.' },
    { slug: 'sadhana', why: 'See where gazing sits in a short daily practice and streak.' },
  ],
  features: [
    'Four gazing objects: bindu, candle flame, Om and Sri Yantra',
    'Five light colours for the bindu, Om and Sri Yantra',
    'Sessions of 1, 3, 5, 10 or 15 minutes',
    'Optional breath ring, ambient sound and bell',
    'Spoken guidance in English or Hindi',
    'Completed sessions added to a streak on your device',
  ],
  appCategory: 'LifestyleApplication',
  sources: [
    { title: 'Hatha Yoga Pradipika, chapter 2 (On Pranayama)', by: 'Svatmarama; English translation of 1914 as given on wisdomlib', note: 'The chapter that lists trataka among the six cleansing practices, the shatkarmas, as the copy says.', url: 'https://www.wisdomlib.org/hinduism/book/hatha-yoga-pradipika-english/d/doc7975.html' },
  ],
  topic: { name: 'Trataka', sameAs: 'https://en.wikipedia.org/wiki/Trataka' },
  aliases: ['Candle Gazing Meditation', 'Tratak Kriya', 'Trataka Timer', 'Bindu Trataka'],
  frame: 'tall',
  keywords: { primary: 'trataka meditation', secondary: ['candle gazing meditation', 'tratak kriya', 'how to do trataka', 'trataka timer', 'bindu trataka'] },
};

export default content;
