import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'urdhva',
  lastReviewed: '2026-12-06',
  lede: 'A private companion for moments when the urge to watch adult content feels strong: a guided breathing and grounding routine of about two and a half minutes, a day count, a written vow and milestone notes, all kept only on your device.',
  toolHeading: 'Urge SOS and day count',
  about: {
    heading: 'What urge control means here',
    paragraphs: [
      'Urge control is the skill of noticing a strong pull towards a habit, here the habit of watching pornography, and getting through it without acting on it. This page draws on two sources: urge surfing, a technique from relapse-prevention work in which a person watches an urge rise and fall instead of fighting it, and the yoga idea of directing energy upward.',
      'In Patanjali’s Yoga Sutras brahmacharya is one of the five yamas, usually translated as continence or the right use of vital energy. Ūrdhvaretas is a traditional epithet for an ascetic whose vital energy is held to turn upward. These are teachings of a tradition, not medical claims, and nothing here promises what a practice will do for you.',
      'Nothing on this page assumes that you are broken or that wanting is shameful. It offers a short routine for the moment itself, a way to count days, and a place to write what you are doing this for.',
    ],
  },
  howToUse: {
    heading: 'How to ride out an urge (urge surfing)',
    asHowTo: true,
    steps: [
      { name: 'Name it', text: 'Tell yourself that an urge has arrived. Naming it gives a little distance: you are noticing the urge, not obeying it.' },
      { name: 'Watch it, do not feed it', text: 'Notice where you feel it in the body and how strong it is on a scale of one to ten. Neither fight it nor follow it. Urges rise, crest and fade, and the aim is to stay with it until it does.' },
      { name: 'Slow the breath', text: 'Breathe in for a count of four and out for six, for about a minute. A longer exhale is a common way to settle the body.' },
      { name: 'Change the scene', text: 'Stand up, drink some water and leave the room or the screen. Walk, stretch or wash your face.' },
      { name: 'Reach out afterwards', text: 'Tell someone you trust, or write down what happened and what came before it. If this is a repeated struggle, a counsellor or therapist can help.' },
    ],
  },
  howToRead: {
    heading: 'What each part of the page does',
    items: [
      { term: 'Urge SOS', text: 'A full-screen guided routine of five steps lasting 2 minutes 27 seconds: watch the urge for 10 seconds, breathe in for 4 and out for 6 for 60 seconds, picture energy rising up the spine for 40, repeat Om Namah Shivaya silently for 25, and ground yourself for 12. I’m okay now or Esc leaves at any point. The screen is kept awake during the routine where the browser allows it.' },
      { term: 'Voice', text: 'Optional spoken guidance in English or Hindi, switched on and off under the SOS button.' },
      { term: 'Your ascent', text: 'Until you press Start my count it shows 0 and nothing is counted. After that it shows the whole days since the day you started, a glow that deepens up to 90 days, the next milestone and, once you have restarted at least once, your longest run. Seal today marks today with its date only; the count itself does not depend on it.' },
      { term: 'I slipped', text: 'Shown once the count has started. It asks you to confirm, then restarts the count from today and keeps your longest run. The message says there is no shame: a slip is information, not identity.' },
      { term: 'Sankalpa', text: 'A vow of up to 140 characters that you write and save, shown back beneath the box.' },
      { term: 'Milestones and practices', text: 'Eight notes at days 1, 3, 7, 14, 21, 30, 60 and 90, ticked as you reach them, with links to the pranayama, trataka, Kundalini and japa tools. Each note says what the tradition holds or what some people notice, and none is a prediction of how you will feel.' },
    ],
  },
  method: {
    heading: 'How this urge-control companion works',
    paragraphs: [
      'The SOS routine is a fixed sequence of five timed steps, each with on-screen text and an optional spoken line. It does not detect urges or watch anything on your device. It is a timer with guidance.',
      'Your start date, longest run, sealed days and vow are saved in your browser’s local storage on this device, and nothing is saved until you press Start my count or save a vow. Nothing is uploaded. The day count is calendar arithmetic, the whole days between the start date and today by your own clock, so a new day begins at your local midnight, and the 120 most recent sealed dates are kept.',
    ],
    limits: [
      'This page is not treatment for addiction or compulsive sexual behaviour, and it is not medical advice. If the pull feels compulsive, if you keep breaking promises to yourself, or if shame, low mood or anxiety weigh heavily, please talk to a qualified professional such as a counsellor, therapist or doctor.',
      'The 90-day path, the glow and the milestone notes are traditional-style encouragement, not research findings. Your own timeline may differ.',
      'The data is not backed up. Clearing browser data erases it, and anyone using the same browser profile could see the page and your vow.',
    ],
  },
  faq: {
    heading: 'Urges, urge surfing and brahmacharya: questions people ask',
    items: [
      { id: 'ur-control', header: 'How do I control urges to watch porn?', body: 'Treat an urge as something that rises and passes, not as a command. Slow your breathing, change your surroundings, and plan your evenings, since late night, boredom and tiredness make urges harder. This page gives a short routine for the moment itself. If it feels out of control, speak to a qualified professional.' },
      { id: 'ur-surfing', header: 'What is urge surfing?', body: 'Urge surfing is a technique from relapse-prevention work in which you watch an urge as a wave that builds, crests and falls, without acting on it or fighting it. You notice where it sits in the body and keep breathing until it eases. The Urge SOS routine on this page is built around that idea.' },
      { id: 'ur-brahmacharya', header: 'What does brahmacharya mean?', body: 'In Patanjali’s Yoga Sutras it is one of the five yamas, or restraints, usually translated as continence or the right use of vital energy. Interpretations range from strict celibacy to moderation and fidelity in married life. This page uses the word only as a tradition’s name for directing energy, not as a rule you must follow.' },
      { id: 'ur-urdhvaretas', header: 'What does urdhvaretas mean?', body: 'Urdhvaretas is a Sanskrit term for a person whose vital energy is held to flow upward, a traditional ideal of the celibate yogi. The 90-day path on this page is named after it. It is a tradition’s picture and not a medical state, and reaching it or not says nothing about your worth.' },
      { id: 'ur-slip', header: 'Does the streak reset if I slip?', body: 'Yes, the count restarts from today, but your longest run is kept and the screen says plainly that there is no shame. A slip can be read as information about what happened beforehand rather than as failure. The streak is a personal marker, so use it only if it helps you.' },
      { id: 'ur-help', header: 'When should I get professional help with porn use?', body: 'Consider it if you spend hours on it, keep breaking promises to yourself, notice harm to your relationships, work or mood, or feel shame you cannot shake. A counsellor, therapist or doctor can help, and so can a support group. This page is a companion, not treatment.' },
    ],
  },
  relatedTools: [
    { slug: 'pranayama', why: 'Practise the slow breathing used in the SOS routine in a longer session.' },
    { slug: 'tratak', why: 'Train steady attention with a few minutes of quiet gazing.' },
    { slug: 'mantra-timer', why: 'Fill the late evening with counted mantra repetition instead of a screen.' },
    { slug: 'sadhana', why: 'Build a short daily routine that gives your energy somewhere to go.' },
  ],
  features: [
    'A five-step Urge SOS routine of 2 minutes 27 seconds',
    'Spoken guidance in English or Hindi',
    'A day count, longest run and eight milestones up to 90 days',
    'A saved written vow',
    'Everything kept on your device, with no sign-up',
  ],
  appCategory: 'LifestyleApplication',
  topic: { name: 'Brahmacharya', sameAs: 'https://en.wikipedia.org/wiki/Brahmacharya' },
  aliases: ['Urge Control Tool', 'Urge Surfing Companion', 'Streak Tracker'],
  frame: 'tall',
  keywords: { primary: 'urge control', secondary: ['how to control urges', 'quit porn', 'brahmacharya', 'urdhvaretas', 'urge surfing', 'streak tracker'] },
};

export default content;
