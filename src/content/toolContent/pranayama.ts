import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'pranayama',
  lastReviewed: '2026-12-20',
  lede: 'Pick a breathing pattern, box breathing, 4-7-8, alternate-nostril, bellows or slow belly breath, and follow a glowing orb that grows on the inhale and shrinks on the exhale, with optional spoken cues in English or Hindi and a round counter.',
  toolHeading: 'Choose a breathing pattern',
  about: {
    heading: 'What pranayama is',
    paragraphs: [
      'Pranayama (प्राणायाम) is the yogic discipline of regulating the breath, usually by controlling the length of the inhalation, the retention and the exhalation. The word is commonly translated as extension or control of prana, the vital force. Patanjali’s Yoga Sutras name it the fourth limb of ashtanga yoga, after posture.',
      'Techniques differ in tempo and aim. Some slow the breath, some alternate the nostrils, and bhastrika is rapid and followed by a retention. The Hatha Yoga Pradipika describes eight retentions, bhastrika among them, and treats alternate-nostril breathing as a cleansing practice of the subtle channels.',
      'Box breathing and 4-7-8 are modern counted patterns, not classical ones. The 4-7-8 pattern was popularised by the physician Andrew Weil, who has said he adapted it from pranayama. They sit beside the traditional techniques here because people practise them together.',
    ],
  },
  howToUse: {
    heading: 'How to do nadi shodhana (alternate-nostril breathing)',
    asHowTo: true,
    steps: [
      { name: 'Sit and set the hand', text: 'Sit upright with the left hand on the knee. Fold the index and middle fingers of the right hand into the palm, so the thumb can close the right nostril and the ring finger the left.' },
      { name: 'Inhale through the left', text: 'Close the right nostril with the thumb and breathe in slowly through the left for a count of four.' },
      { name: 'Hold if comfortable', text: 'Close both nostrils and hold for four. Leave out the hold if it feels like effort.' },
      { name: 'Exhale through the right', text: 'Release the thumb and breathe out slowly through the right for a count of six.' },
      { name: 'Reverse the side', text: 'Breathe in through the right for four, hold for four, close the right and breathe out through the left for six. That is one round.' },
      { name: 'Repeat and finish', text: 'Practise four to nine rounds without strain, then breathe naturally for a minute.' },
    ],
  },
  howToRead: {
    heading: 'What each technique does',
    items: [
      { term: 'Box Breathing', text: 'Inhale 4, hold 4, exhale 4, hold 4 seconds. Choose 6, 8 or 12 rounds. A round lasts 16 seconds, so eight rounds take 2:08.' },
      { term: '4 · 7 · 8', text: 'Inhale 4, hold 7, exhale 8, a 19-second round. Choose 4, 6 or 8 rounds. Six rounds take 1:54.' },
      { term: 'Nadi Shodhana', text: 'Inhale left 4, hold 4, exhale right 6, then the same from the right side, 28 seconds a round, with 4, 6 or 9 rounds. A Left and Right marker lights the active nostril on each inhale and exhale, and neither during a hold. You close the nostrils yourself.' },
      { term: 'Bhastrika', text: 'Fifteen quick pumps of one second in and one second out, then a 4-second deep inhale, a 12-second retention and a 6-second slow exhale. A round is 52 seconds, with 2, 3 or 4 rounds. A warning shows when it is chosen.' },
      { term: 'Deep Calm', text: 'Inhale 5, exhale 5, with no holds. A round is 10 seconds, with 8, 12 or 16 rounds.' },
      { term: 'Orb, colours and counter', text: 'The orb is blue on the inhale, violet on the exhale and gold on a hold, and the large number under the phase name is the seconds left in that phase. The foot shows the round and the time left. Choosing a technique selects the middle number of rounds.' },
    ],
  },
  method: {
    heading: 'How this pranayama timer works',
    paragraphs: [
      'Each technique is a fixed list of timed phases, and the page checks the clock several times a second to find the running phase, so a tab that was asleep catches up instead of running slow. The orb grows to full size on an inhale and shrinks on an exhale, taking the whole length of the phase to move, so a long exhale means a slow shrink. You can change the number of rounds, not the counts.',
      'Spoken cues are short phrases in English or Hindi at each change of phase. A finished session adds its length in minutes, at least one, to the practice streak kept in your browser on this device. Ending early with the cross button or Esc adds nothing. The screen is kept awake while a round is running, where the browser allows it.',
    ],
    limits: [
      'A timer cannot see your breathing, so it cannot tell whether a count is comfortable. Shorten the count or stop if it is not.',
      'Holding the breath and fast breathing do not suit everyone. Skip holds and bhastrika in pregnancy or with high blood pressure or a heart condition, stop if you feel dizzy, and ask a doctor if unsure.',
      'This page paces the breath. It is not teaching, and advanced pranayama is traditionally learned from a teacher.',
    ],
  },
  faq: {
    heading: 'Pranayama and breathing timers: questions people ask',
    items: [
      { id: 'pr-478-safe', header: 'Is 4-7-8 breathing safe?', body: 'It is a slow pattern, but it includes a seven-second hold, so shorten or skip the hold if you feel light-headed, are pregnant, or have a heart, lung or blood-pressure condition. Ask a doctor first if unsure. Stop at once if you feel dizzy.' },
      { id: 'pr-nadi-anulom', header: 'What is the difference between nadi shodhana and anulom vilom?', body: 'Both are alternate-nostril breathing, and usage varies. Many teachers use anulom vilom for the simpler form with no holds and nadi shodhana for the form with retention and a set ratio. Others treat the names as one practice. The version here has holds and a 4-4-6 ratio.' },
      { id: 'pr-box', header: 'How does box breathing work?', body: 'Box breathing, called sama vritti or equal breathing, has four equal parts: inhale, hold, exhale, hold. Here each lasts four seconds. The equal sides give it its name. It is a pacing exercise, so shorten the count if four seconds feels like effort.' },
      { id: 'pr-beginner', header: 'Where should a beginner start with pranayama?', body: 'Start with the slow, even patterns: Deep Calm at 5 seconds in and 5 out, or box breathing, for six to eight rounds. Leave bhastrika and long holds until these feel easy, and ideally learn them in person from a teacher.' },
      { id: 'pr-how-long', header: 'How long should a pranayama session last?', body: 'Two to ten minutes is a sensible first practice. The button shows each session’s length before you begin: eight rounds of box breathing take 2:08, and six of nadi shodhana take 2:48. Regular short sessions are the usual advice, and you should feel at ease afterwards.' },
      { id: 'pr-bhastrika', header: 'What is bhastrika and who should avoid it?', body: 'Bhastrika, the bellows breath, is a vigorous practice of rapid breaths followed by a retention, and hatha yoga texts list it among the retentions. Avoid it in pregnancy, with high blood pressure or a heart condition, or if you feel dizzy.' },
      { id: 'pr-hindi', header: 'Can the breathing timer speak Hindi?', body: 'Yes. The voice cues can be set to English or Hindi, or turned off. The labels on the screen stay in English. The cues use speech voices installed on your device, so a Hindi voice must be present and the sound differs between devices.' },
    ],
  },
  relatedTools: [
    { slug: 'tratak', why: 'Follow a few minutes of breathing with a steady gaze.' },
    { slug: 'kundalini', why: 'Take the same slow breathing into a seven-chakra meditation.' },
    { slug: 'mantra-timer', why: 'Count a mantra on a 108-bead mala after your breathing.' },
    { slug: 'urdhva', why: 'Use slow breathing to ride out a strong urge, with a day count.' },
  ],
  features: [
    'Five techniques: box, 4-7-8, nadi shodhana, bhastrika and slow belly breath',
    'A pacing orb that changes size and colour with each phase',
    'Left and right nostril marker for nadi shodhana',
    'Round counter and time left',
    'Spoken cues in English or Hindi',
    'Safety notice for bhastrika',
  ],
  appCategory: 'LifestyleApplication',
  sources: [
    { title: 'Hatha Yoga Pradipika, chapter 2 (On Pranayama)', by: 'Svatmarama; English translation of 1914 as given on wisdomlib', note: 'The eight retentions, bhastrika among them, and alternate-nostril breathing as a cleansing of the subtle channels, as the copy describes them.', url: 'https://www.wisdomlib.org/hinduism/book/hatha-yoga-pradipika-english/d/doc7975.html' },
  ],
  topic: { name: 'Pranayama', sameAs: 'https://en.wikipedia.org/wiki/Pranayama' },
  aliases: ['Breathing Exercise Timer', 'Box Breathing Timer', '4-7-8 Breathing Timer', 'Nadi Shodhana Timer', 'Anulom Vilom Timer'],
  frame: 'tall',
  keywords: { primary: 'pranayama timer', secondary: ['box breathing timer', '4-7-8 breathing', 'nadi shodhana', 'anulom vilom', 'bhastrika', 'breathing exercise timer'] },
};

export default content;
