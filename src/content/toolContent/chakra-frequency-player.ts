import type { ToolContent } from '@/types/tool.types';
import { OVERTONES_ON } from '@/lib/chakraPlayerCore';

/** Said only while the overtones are on (OVERTONES_ON in chakraPlayerCore.ts). */
const OVERTONE_SENTENCES = OVERTONES_ON
  ? ' Two overtones, at twice and three times the frequency, are mixed in at about 28 and 36 decibels below it. They swell and fade slowly and sit a little to the left and right, which makes a long listen less flat. The stated frequency stays the loudest by a wide margin, and the binaural pair is left as clean sines.'
  : ' Each tone is a plain sine with no added overtones.';

const content: ToolContent = {
  slug: 'chakra-frequency-player',
  lastReviewed: '2026-12-20',
  lede: 'Play the seven chakra frequencies, from 396 Hz at the Root to 963 Hz at the Crown, or a soft 174 Hz Sleep Mix. Add a binaural beat or an isochronic pulse, set a timer that fades the sound out, and keep a tone playing as you browse. Every tone is generated in your browser.',
  toolHeading: 'Choose a tone to play',
  about: {
    heading: 'What chakra frequencies are',
    paragraphs: [
      'Chakra frequencies are steady tones, each paired with one of the seven chakras of yoga tradition and played for relaxation or meditation. The table below lists the seven in this player, from the Root at 396 Hz to the Crown at 963 Hz, with the chakra’s Sanskrit name and seed syllable. A lower Sleep Mix at 174 Hz sits alongside them.',
      'These numbers come from the Solfeggio scale, a modern list of nine tones. The names echo solfège, the do–re–mi system taught from a medieval hymn, but no historical source shows these pitches in use, and the pairing with chakras is a recent convention rather than a classical one. Classical yoga texts give each chakra a seed syllable and a colour, not a frequency. Other lists place the same numbers on different chakras.',
      'The tones are best treated as a focus for attention. Many listeners find one sustained note a useful anchor for meditation, but no clinical finding supports the pairings, and the player is not a treatment.',
    ],
  },
  howToUse: {
    heading: 'How to use the chakra player',
    steps: [
      { name: 'Pick a tone', text: 'Choose a chakra from the list on the left, or the row of chips on a narrower screen. Playback starts as soon as you choose one, and changing tone crossfades over under two seconds. The player opens on the tone you used last.' },
      { name: 'Add a beat if you want one', text: 'Switch on the binaural beat (headphones needed) or the isochronic pulse, and set its rate from 1 to 12 Hz. Both are off by default.' },
      { name: 'Set a sleep timer', text: 'Choose 15, 30, 45 or 60 minutes. The countdown runs while sound plays, and when it ends the sound fades out over six seconds and stops.' },
      { name: 'Set the volume', text: 'The volume slider starts at 70 per cent. Keep it moderate, particularly with a beat switched on, and use pause when you are done. Space or K plays and pauses, the left and right arrows change tone, and the up and down arrows change volume.' },
    ],
  },
  howToRead: {
    heading: 'The tones and controls',
    items: [
      { term: 'The seven chakra tones', text: 'Root (Muladhara) 396 Hz, Sacral (Svadhisthana) 417 Hz, Solar Plexus (Manipura) 528 Hz, Heart (Anahata) 639 Hz, Throat (Vishuddha) 741 Hz, Third Eye (Ajna) 852 Hz and Crown (Sahasrara) 963 Hz. The main panel also shows the chosen tone’s seed syllable and a short affirmation.' },
      { term: 'Sleep Mix', text: 'A soft pad at 174 Hz: two triangle waves a hair apart and a sine an octave below, run through a filter that slowly opens and closes. It has no binaural option but takes the isochronic pulse. It plays quieter than the chakra tones on purpose.' },
      { term: 'Binaural beat', text: 'The left ear gets the chosen tone and the right ear the same tone plus the beat rate, which defaults to 6 Hz. Your brain perceives the gap as a slow throb. It only works on stereo headphones.' },
      { term: 'Isochronic pulse', text: 'The tone is turned up and down at a steady rate, 5 Hz by default, between about a fifth and full volume. It works on speakers as well as headphones.' },
      { term: 'Sleep timer and clock', text: 'With a timer set, a bar shows the time left. Without one, you see time elapsed. Both count listening time only and hold while paused.' },
      { term: 'Links to one tone', text: 'Add the tone to the end of the page address to open the player on it: #heart, #solar-plexus, #sleep or a frequency such as #528hz. The tone is chosen and ready, and nothing plays until you press play.' },
      { term: 'Phone and lock screen', text: 'The lock-screen controls switch asks the browser to treat the tone as media, so the lock screen and headset buttons can pause and skip. Keep screen awake stops the screen dimming. What a phone allows with the screen off varies, so these are offered where the browser supports them.' },
      { term: 'Record a clip', text: 'Where your browser allows it, you can capture up to ten minutes of the current sound and download it as an audio file.' },
    ],
  },
  method: {
    heading: 'How the tones are produced',
    paragraphs: [
      'The player uses the Web Audio API in your browser. Each chakra tone is a sine wave at exactly the stated frequency, so there is no file to load and nothing is looped.' + OVERTONE_SENTENCES,
      'The higher tones are turned down a little so the set sounds about equally loud, because the ear is more sensitive around 1,000 Hz than near 400 Hz. The volume slider is a curve, so the lower half is usable, and a soft limiter at the end of the chain stops the sound clipping when options are layered.',
      'The player remembers your last tone, volume and options on this device only, in your browser’s own storage. Nothing is uploaded, and sound never starts by itself. If you move to another page of the site the tone keeps playing, with a small player docked on screen, until you pause it.',
    ],
    limits: [
      'The frequency pairings are convention, not measurement, and other lists assign the same numbers to different chakras.',
      'Research on binaural beats is small and mixed, and the player makes no claim that any tone changes mood, sleep or health.',
      'Pulsing tones are not suitable for everyone. If you have epilepsy, or pulsing sound makes you feel unwell, ask a doctor first, and do not listen while driving.',
    ],
  },
  table: {
    caption: 'The seven chakra frequencies in this player, and the Sleep Mix',
    head: ['Chakra', 'Sanskrit', 'Seed syllable', 'Frequency'],
    rows: [
      ['Root', 'Muladhara', 'LAM', '396 Hz'],
      ['Sacral', 'Svadhisthana', 'VAM', '417 Hz'],
      ['Solar Plexus', 'Manipura', 'RAM', '528 Hz'],
      ['Heart', 'Anahata', 'YAM', '639 Hz'],
      ['Throat', 'Vishuddha', 'HAM', '741 Hz'],
      ['Third Eye', 'Ajna', 'OM', '852 Hz'],
      ['Crown', 'Sahasrara', 'Silence / OM', '963 Hz'],
      ['Sleep Mix', 'Nidrā', 'none', '174 Hz'],
    ],
    note: 'The pairing of these numbers with chakras is a modern Solfeggio convention, not a classical teaching, and other lists differ.',
  },
  faq: {
    heading: 'Chakra frequencies: questions people ask',
    items: [
      { id: 'cf-list', header: 'What are the 7 chakra frequencies in Hz?', body: 'In this player they are Root 396 Hz, Sacral 417 Hz, Solar Plexus 528 Hz, Heart 639 Hz, Throat 741 Hz, Third Eye 852 Hz and Crown 963 Hz. That is the common Solfeggio pairing. Some lists put 528 Hz at the heart instead, so expect different numbers from different sources.' },
      { id: 'cf-solfeggio', header: 'Are Solfeggio frequencies ancient, and do they work?', body: 'The nine-tone list is a modern one, popularised in the late twentieth century, and it is not a record of historic tuning. No controlled study shows that a particular pitch affects the body. Listeners describe the tones as calm or pleasant, which is as far as the evidence goes, and the player is offered for relaxation and practice.' },
      { id: 'cf-528', header: 'What are 528 Hz and 396 Hz?', body: 'Both are Solfeggio tones. 528 Hz is often called the love frequency and is the Solar Plexus tone here; 396 Hz is the Root tone, the lowest of the seven. Claims that 528 Hz repairs DNA are not supported by published research.' },
      { id: 'cf-sleep', header: 'Do binaural beats help sleep, and do I need headphones?', body: 'You do need headphones, because a binaural beat depends on each ear hearing a different tone, and speakers mix the two in the air. Evidence for sleep is limited and mixed. The Sleep Mix and the timer are there to give you something gentle to rest to, with no promise of an outcome.' },
      { id: 'cf-iso', header: 'What is the difference between binaural and isochronic tones?', body: 'A binaural beat is a pitch difference between your two ears. An isochronic tone is one pitch switched up and down in volume at a set rate, so it works on speakers. The second is more obviously pulsing, so take care if flickering or pulsing stimuli bother you.' },
      { id: 'cf-432', header: 'Is there a 432 Hz setting?', body: 'No. The player has eight tones, and 432 Hz is not one of them. It is a tuning of the note A that some musicians prefer to the usual 440 Hz, and there is no reliable evidence that listeners can tell its effect apart.' },
      { id: 'cf-timer', header: 'How does the sleep timer work, and will it play with the screen locked?', body: 'Choose 15, 30, 45 or 60 minutes. The timer follows the audio clock, so it stays on time in a background tab; the sound fades over six seconds and stops, and the countdown pauses whenever you pause. Many phones stop browser audio when the screen locks. The lock-screen controls and keep-awake switches help where supported, and keeping the tab open is the safest course.' },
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
    'Links open on one tone, such as #528hz',
    'Keeps playing as you move between pages',
  ],
  appCategory: 'MultimediaApplication',
  topic: { name: 'Solfeggio frequencies' },
  aliases: ['Chakra Frequencies', 'Solfeggio Frequency Player', '7 Chakra Frequency Player'],
  frame: 'tall',
  keywords: { primary: 'chakra frequencies', secondary: ['7 chakra frequencies in Hz', 'solfeggio frequencies', '528 Hz', '396 Hz', '432 Hz', 'binaural beats for sleep', 'chakra sounds', 'isochronic tones', 'sleep timer'] },
};

export default content;
