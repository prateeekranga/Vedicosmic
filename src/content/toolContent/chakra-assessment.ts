import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'chakra-assessment',
  lastReviewed: '2026-12-20',
  lede: 'Answer 21 short statements about your daily life and feelings, three for each of the seven chakras. You get a radar chart, a Blocked, Partially Open or Balanced label for each chakra, and a reading with two practices. It is a reflection exercise, not a diagnosis.',
  toolHeading: 'Take the 21-question test',
  about: {
    heading: 'What a chakra test is',
    paragraphs: [
      'A chakra (चक्र) test is a self-rating questionnaire that links statements about your emotions and habits to the seven chakras of yoga tradition, so that you can compare them. The word chakra means wheel, and the seven centres run from the base of the spine to the crown of the head.',
      'Each centre is associated with a theme: safety for the Root, emotion and creativity for the Sacral, confidence for the Solar Plexus, love for the Heart, expression for the Throat, insight for the Third Eye and meaning for the Crown. The statements in this test are written from those themes.',
      'The result is a prompt for thought. Chakras are a concept from yogic tradition and not an anatomical finding, so the test describes how you feel about your life this month, not the state of an organ or an energy field.',
    ],
  },
  howToUse: {
    heading: 'How to take the chakra test',
    steps: [
      { name: 'Answer honestly, first thoughts first', text: 'Each screen shows one statement. Choose Rarely, Sometimes, Often or Almost always. Think of the last few weeks rather than your brightest or darkest day.' },
      { name: 'Let it advance', text: 'The next statement appears a moment after you answer. The questions go in order, three for the Root first and three for the Crown last, and a bar shows how far you are. From the second question a Back button returns to the one before, with your answer marked, and you can change it.' },
      { name: 'Read the chart', text: 'After the 21st answer you see the radar chart and seven cards, one per chakra, each with a label, a bar and a short reading.' },
      { name: 'Save or retake', text: 'Save assessment keeps a one-line summary on this device, after you agree. Retake clears the answers and starts again.' },
    ],
  },
  howToRead: {
    heading: 'How to read your result',
    items: [
      { term: 'Radar chart', text: 'Seven points, one per chakra, with the seed syllable at each tip. The further a point sits from the centre, the higher you rated that chakra’s three statements. A round shape means an even profile.' },
      { term: 'Blocked', text: 'A total of 3 to 6 out of 12. Here the word only means that these statements felt true rarely or sometimes. It is the site’s label for a low score, not a finding about you.' },
      { term: 'Partially Open', text: 'A total of 7 to 10. The statements felt true some of the time. The reading names signs that the area may be tightening.' },
      { term: 'Balanced', text: 'A total of 11 or 12. The statements felt true often or almost always, and the reading describes that settled state.' },
      { term: 'Bar and reading', text: 'The bar shows the total as a percentage of the maximum, starting at 25 per cent. Below it is a sentence matched to the label.' },
      { term: 'Listen to the tone', text: 'Each card ends with a link to that chakra’s tone in the Chakra Frequency Player. The player opens on that chakra, ready and silent, and plays only when you press play.' },
      { term: 'Practices and stones', text: 'Each card lists two yoga practices and two crystals that tradition pairs with that chakra. They are suggestions to try, not prescriptions.' },
    ],
  },
  method: {
    heading: 'How the test is scored',
    paragraphs: [
      'Each answer is worth 1 to 4 points. The three answers for a chakra are added to give a total between 3 and 12. A total of 6 or less is labelled Blocked, 7 to 10 Partially Open and 11 or more Balanced. The percentage on the bar and the radar is the total divided by 12, and is used only for drawing.',
      'The scoring runs in your browser. Your answers are not sent to a server and are not kept after you leave, unless you choose to save the one-line summary, which names your most open and least open chakras.',
    ],
    limits: [
      'Every statement describes the open, settled state, so the test can show how open a chakra feels but cannot show one that is overactive, which some systems describe.',
      'Three statements per chakra is a short sample, and your mood on the day will move the result. The cut-offs are the site’s own, not a validated scale.',
      'If low mood or worry is persistent, speak to a doctor or counsellor. This test cannot replace that conversation.',
    ],
  },
  faq: {
    heading: 'Chakra test: questions people ask',
    items: [
      { id: 'ct-which', header: 'How do I know which chakra is blocked?', body: 'Take the test and look for the cards labelled Blocked: a chakra with a total of 3 to 6 out of 12 gets that label, and its card says what that can feel like. In this tradition a blocked chakra is a way of speaking about a theme that feels held back. The label means those statements feel true only rarely at present, not that something is wrong with you.' },
      { id: 'ct-accurate', header: 'Is a chakra test accurate?', body: 'It is a self-rating, so it is only as accurate as your own sense of the last few weeks. Three statements per chakra is a short sample, the cut-offs are this site’s own and not a validated scale, and chakras are a concept from yoga tradition, not something a questionnaire can measure. Use it to start a reflection, not to settle one.' },
      { id: 'ct-time', header: 'How long does the 7 chakras test take?', body: 'There are 21 statements and one tap each, so most people finish in a few minutes. The test advances by itself after each answer. There is no time limit, and you can take it again whenever you like.' },
      { id: 'ct-free', header: 'Is the chakra test free, and do I need an account?', body: 'It is free and needs no account or email. Your answers stay in the browser. If you press Save assessment, a one-line summary is stored on your device only after you agree, and you can delete it from the Daily Sādhana page.' },
      { id: 'ct-retake', header: 'How often should I retake a chakra balance test?', body: 'There is no correct interval. Because the statements concern recent weeks, retaking after a month or two of regular practice, or after a big change in your life, gives a fairer comparison than taking it daily. Saved summaries let you compare.' },
      { id: 'ct-even', header: 'What if every chakra scores the same?', body: 'An even profile, high or low, usually says as much about how you answer as about your chakras. If all seven are Balanced, the test has little to suggest. If all are low, pick the single area that matters most to you and start there.' },
      { id: 'ct-after', header: 'What should I do after getting my chakra test result?', body: 'Choose one chakra rather than seven. Try one of the two listed practices for a few weeks, and note how that area feels. The chakra frequency player offers a steady tone for each centre if you want an anchor for attention.' },
    ],
  },
  relatedTools: [
    { slug: 'chakra-frequency-player', why: 'Play a steady tone for the chakra you choose to work with.' },
    { slug: 'kundalini', why: 'Follow a guided meditation that rises through all seven chakras.' },
    { slug: 'tarot', why: 'Take a single daily prompt for reflection into your journal.' },
    { slug: 'crystals', why: 'Browse stones that tradition pairs with each of the seven centres.' },
  ],
  features: [
    '21 statements, three for each of the seven chakras',
    'Four answers from Rarely to Almost always',
    'Radar chart and a label for each chakra',
    'Two practices and two stones per chakra',
    'Optional one-line save on your device',
  ],
  appCategory: 'LifestyleApplication',
  topic: { name: 'Chakra', sameAs: 'https://en.wikipedia.org/wiki/Chakra' },
  aliases: ['Chakra Quiz', 'Chakra Balance Test', '7 Chakras Test', 'Which Chakra Is Blocked Quiz'],
  frame: 'standard',
  keywords: { primary: 'chakra test', secondary: ['chakra quiz', 'which chakra is blocked', 'chakra balance test', '7 chakras test free'] },
};

export default content;
