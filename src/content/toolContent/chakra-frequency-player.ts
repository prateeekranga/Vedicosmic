import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'chakra-frequency-player',
  lastReviewed: '2026-12-06',
  lede: 'Play a steady tone for each of the seven chakras, from 396 to 963 Hz, or a soft Sleep Mix. Add a binaural beat or an isochronic pulse if you wish, and set a timer that fades the sound out. Every tone is generated in your browser.',
  toolHeading: 'Choose a tone to play',
  about: {
    heading: 'What chakra frequencies are',
    paragraphs: [
      'Chakra frequencies are pure tones, each paired with one of the seven chakras of yoga tradition and played for relaxation or meditation. The player gives one tone per chakra, from the Root at 396 Hz to the Crown at 963 Hz, plus a lower Sleep Mix at 174 Hz.',
      'Most of these numbers come from the Solfeggio scale, a modern list of tones. The names echo solfège, the do–re–mi system taught from a medieval hymn, but no historical source shows these pitches in use, and the pairing with chakras is a recent convention. Classical yoga texts give each chakra a seed syllable and a colour, not a frequency.',
      'So the tones are more usefully thought of as a focus for attention. Many listeners find a single sustained note a useful anchor, but there is no clinical finding behind the pairings, and the player is not a treatment.',
    ],
  },
  howToUse: {
    heading: 'How to use the chakra player',
    steps: [
      { name: 'Pick a tone', text: 'Choose a chakra from the list on the left, or the row of chips on a narrower screen. Playback starts at once, and changing tone crossfades over under two seconds.' },
      { name: 'Add a beat if you want one', text: 'Switch on the binaural beat (headphones needed) or the isochronic pulse, and set its rate from 1 to 12 Hz. Both are off by default.' },
      { name: 'Set a sleep timer', text: 'Choose 15, 30, 45 or 60 minutes. When it ends the sound fades out over six seconds and stops.' },
      { name: 'Set the volume', text: 'The master slider starts at 70 per cent. Keep it moderate, particularly with a beat switched on, and use pause when you are done.' },
    ],
  },
  howToRead: {
    heading: 'The tones and controls',
    items: [
      { term: 'The seven chakra tones', text: 'Root (Muladhara) 396 Hz, Sacral (Svadhisthana) 417 Hz, Solar Plexus (Manipura) 528 Hz, Heart (Anahata) 639 Hz, Throat (Vishuddha) 741 Hz, Third Eye (Ajna) 852 Hz and Crown (Sahasrara) 963 Hz. The main panel also shows the chosen tone’s seed syllable and a short affirmation.' },
      { term: 'Sleep Mix', text: 'A soft pad at 174 Hz: two triangle waves a hair apart and a sine an octave below, run through a filter that slowly opens and closes. It has no binaural option but takes the isochronic pulse.' },
      { term: 'Binaural beat', text: 'The left ear gets the chosen tone and the right ear the same tone plus the beat rate, which defaults to 6 Hz. Your brain perceives the gap as a slow throb. It only works on stereo headphones.' },
      { term: 'Isochronic pulse', text: 'The tone is turned up and down at a steady rate, 5 Hz by default, between about a fifth and full volume. It works on speakers as well as headphones.' },
      { term: 'Sleep timer and clock', text: 'With a timer set, a bar shows the time left. Without one, you see time elapsed. Both count listening time only and stop while paused.' },
      { term: 'Record a clip', text: 'Where your browser allows it, you can capture up to ten minutes of the current sound and download it as a file.' },
    ],
  },
  method: {
    heading: 'How the tones are produced',
    paragraphs: [
      'The player uses the Web Audio API in your browser. Each chakra tone is a single sine wave at the stated frequency, so there is no file to load and nothing is looped. Moving between tones builds the new sound and fades the old one out at the same time.',
      'Your choices are not stored, and nothing is uploaded. If you move to another page of the site the tone keeps playing, with a small player docked on screen, until you pause it.',
    ],
    limits: [
      'The frequency pairings are convention, not measurement, and other lists assign the same numbers to different chakras.',
      'Research on binaural beats is mixed, and the player makes no claim that any tone changes mood, sleep or health.',
      'Pulsing tones are not suitable for everyone. If you have epilepsy, or pulsing sound makes you feel unwell, ask a doctor first, and do not listen while driving.',
    ],
  },
  faq: {
    heading: 'Chakra frequencies: questions people ask',
    items: [
      { id: 'cf-heart', header: 'What frequency is the heart chakra?', body: 'In this player the heart chakra, Anahata, is 639 Hz. That is its place in the Solfeggio list, which is one convention among several. Some lists put 528 Hz at the heart instead, so expect different numbers from different sources.' },
      { id: 'cf-528', header: 'What is 528 Hz, and what does it do?', body: 'It is one of the Solfeggio tones, often called the love frequency, and the player assigns it to the Solar Plexus. Claims that it repairs DNA are not supported by published research. Listeners describe it as pleasant and calm, which is as far as the evidence goes.' },
      { id: 'cf-432', header: 'Is there a 432 Hz setting?', body: 'No. The player has eight tones, and 432 Hz is not one of them. It is a tuning of the note A that some musicians prefer to the usual 440 Hz, and there is no reliable evidence that listeners can tell its effect apart.' },
      { id: 'cf-headphones', header: 'Do binaural beats work without headphones?', body: 'No. A binaural beat depends on each ear hearing a different tone, and speakers mix the two tones in the air before they reach you. The isochronic pulse is the option for speakers, because it needs only one tone that changes in loudness.' },
      { id: 'cf-iso', header: 'What is the difference between binaural and isochronic tones?', body: 'A binaural beat is a pitch difference between your two ears. An isochronic tone is one pitch switched on and off in volume at a set rate. The second is more obviously pulsing, so take care if flickering or pulsing stimuli bother you.' },
      { id: 'cf-timer', header: 'How does the sleep timer work?', body: 'Choose 15, 30, 45 or 60 minutes. The sound fades over six seconds and stops, and the countdown pauses whenever you pause. A phone that locks its screen may stop browser audio, so keep the tab open and check your settings.' },
    ],
  },
  relatedTools: [
    { slug: 'soundbath', why: 'Layer a drone, bowls and rain instead of a single tone.' },
    { slug: 'chakra-assessment', why: 'Find which chakra to start with, using 21 reflective questions.' },
    { slug: 'kundalini', why: 'Follow a guided journey up through all seven chakras with spoken seed mantras.' },
    { slug: 'pranayama', why: 'Practise a counted breath before or after the tone.' },
  ],
  features: [
    'Eight tones: seven chakras and a Sleep Mix',
    'Optional binaural beat, 1 to 12 Hz',
    'Optional isochronic pulse, 1 to 12 Hz',
    'Sleep timer of 15, 30, 45 or 60 minutes',
    'Keeps playing as you move between pages',
  ],
  appCategory: 'MultimediaApplication',
  topic: { name: 'Solfeggio frequencies' },
  aliases: ['Chakra Frequencies', 'Solfeggio Frequency Player', '7 Chakra Frequency Player'],
  frame: 'tall',
  keywords: { primary: 'chakra frequencies', secondary: ['solfeggio frequencies', '7 chakra frequencies in Hz', '528 Hz', '432 Hz', 'binaural beats', 'isochronic tones', 'sleep timer'] },
};

export default content;
