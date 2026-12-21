import type { ToolContent } from '@/types/tool.types';

const content: ToolContent = {
  slug: 'soundbath',
  lastReviewed: '2026-12-20',
  lede: 'Mix your own sound bath from six layers: a tanpura drone, singing bowls, a low Om pad, rain, wind chimes and a deep hum. Pick a preset or move the sliders while it plays. Every sound is generated in your browser, and nothing is saved.',
  toolHeading: 'Your sound bath mixer',
  about: {
    heading: 'What a sound bath is',
    paragraphs: [
      'A sound bath is a listening session in which sustained tones from bowls, gongs or drones are played while you sit or lie still and let the sound wash over you. There is nothing to follow and nothing to achieve; the only task is to listen.',
      'Live sound baths are usually led by a player with a set of bowls. This page gives you a quieter version at home: six layers that you balance yourself, from the steady Sa–Pa drone of a tanpura to the soft patter of rain.',
      'People use sessions like this to wind down, to settle before meditation, or to mask background noise. This page makes no claim about what it will do for you. Treat it as an environment for rest, not a treatment.',
    ],
  },
  howToUse: {
    heading: 'How to run a sound bath here',
    steps: [
      { name: 'Choose a starting mix', text: 'Select Temple Rain, Deep Space or Morning Sadhana. The page opens on Temple Rain, and each preset simply sets all six sliders at once.' },
      { name: 'Press Begin sound bath', text: 'Turn your device volume down first. The sound fades in over about two and a half seconds. Site background music is paused while the bath plays and returns when you stop.' },
      { name: 'Balance the layers', text: 'Move any slider from 0 to 100 while the sound plays. Changes glide in over a fraction of a second, so you can shape the mix without clicks.' },
      { name: 'Set the overall level', text: 'The master slider beside the button starts at 70. Keep it low enough that you could fall asleep to it, and press Stop when you are done. Do not play it while driving, and stop if it causes ringing in the ears or discomfort.' },
    ],
  },
  howToRead: {
    heading: 'What each layer is',
    items: [
      { term: 'Tanpura', text: 'A plucked drone cycling through Sa, Pa, upper Sa and Sa, one pluck about every second, with Sa set near 131 Hz (the C below middle C). Two slightly detuned voices give it a faint shimmer.' },
      { term: 'Tibetan Bowls', text: 'A struck bowl every 6 to 13 seconds, at 98, 131 or 147 Hz, chosen at random. A second tone a fraction sharp makes the slow wavering that real bowls have, and each strike rings for about nine seconds.' },
      { term: 'Om Chorus', text: 'A low, slowly swelling chord of five soft tones between 82 and 166 Hz. It is a pad that suggests a hum, not a sampled voice chanting Om.' },
      { term: 'Rain', text: 'Filtered noise with a slow flutter in its level, so it rises and falls like a passing shower rather than a steady hiss.' },
      { term: 'Wind Chimes', text: 'Single notes from a five-note scale between about 1,050 and 1,760 Hz, struck every three to eight seconds and left to fade.' },
      { term: 'Earth Hum', text: 'Two pure tones at 55 and 55.7 Hz that beat against each other about once every one and a half seconds. It is very low, and small speakers will barely play it.' },
    ],
  },
  method: {
    heading: 'How the sounds are made',
    paragraphs: [
      'Nothing on this page is a recording. When you press Begin, your browser’s Web Audio API builds oscillators, noise and filters for each layer and mixes them through one master volume. Bowl strikes, chimes and the gaps between them are placed at random, so no two sessions are the same.',
      'The mix is not saved. Reloading the page returns the sliders to Temple Rain at 70, and nothing is sent anywhere.',
    ],
    limits: [
      'This is a synthesised imitation. A real tanpura, bowl or chime has overtones and a room around it that oscillators only approximate, and a real tanpura is plucked in a different string order.',
      'There is no timer, so the sound runs until you press Stop or leave the page. Headphones bring out the low layers; keep the volume low in them, since the master slider starts at 70.',
    ],
  },
  faq: {
    heading: 'Sound bath: questions people ask',
    items: [
      { id: 'sb-what', header: 'What does a sound bath online give you?', body: 'An online sound bath gives you a steady background of sustained tones to rest or meditate to. This one lets you set the balance of six layers yourself, which a fixed track cannot. It offers an environment for quiet, not a promised effect.' },
      { id: 'sb-live', header: 'Are the singing bowl and rain sounds real recordings?', body: 'No. Each layer is generated live from tones and filtered noise by your browser, so there is no audio file to download or loop. The result is an imitation of a bowl or of rain, not the thing itself, but it never repeats exactly.' },
      { id: 'sb-tanpura', header: 'How do I get a tanpura drone online?', body: 'Raise the Tanpura slider and leave the others low. The drone repeats a Sa, Pa, upper Sa, Sa cycle with Sa near 131 Hz. If you chant or play along, tune your voice or instrument to that pitch, roughly C.' },
      { id: 'sb-sleep', header: 'Can I fall asleep to the sound bath?', body: 'Many people do, but this page has no sleep timer, so it plays until you stop it. Keep the master volume low, and consider the Chakra Frequency Player if you want a timer that fades out for you.' },
      { id: 'sb-headphones', header: 'Do I need headphones for a sound bath mixer?', body: 'No, though they help. The tanpura, rain and chimes sound fine on speakers. The Earth Hum sits at 55 Hz, which laptop and phone speakers barely reproduce, so use headphones if you want to hear it.' },
      { id: 'sb-presets', header: 'What do the three presets sound like?', body: 'Temple Rain is a tanpura with rain and soft bowls. Deep Space drops the tanpura and rain and leans on the Om pad and Earth Hum. Morning Sadhana is a lighter tanpura with more chimes. All three are only slider positions you can change.' },
    ],
  },
  relatedTools: [
    { slug: 'chakra-frequency-player', why: 'Play one steady tone per chakra, with a sleep timer that fades out.' },
    { slug: 'tratak', why: 'Pair the sound with a quiet candle-gazing sitting.' },
    { slug: 'mantra-timer', why: 'Count a round of japa against the drone.' },
    { slug: 'puja-aarti', why: 'Ring a bell and light a lamp in a virtual shrine.' },
  ],
  features: [
    'Six synthesised layers on separate sliders',
    'Three presets: Temple Rain, Deep Space, Morning Sadhana',
    'Master volume and a fade in and out',
    'Site music pauses while it plays',
    'No recordings, no account, nothing stored',
  ],
  appCategory: 'MultimediaApplication',
  topic: { name: 'Sound bath' },
  aliases: ['Sound Bath Mixer', 'Meditation Sound Mixer', 'Tanpura Drone Online'],
  frame: 'tall',
  keywords: { primary: 'sound bath online', secondary: ['singing bowl sounds', 'tanpura drone online', 'om chanting sound', 'rain sounds for meditation', 'meditation sound mixer'] },
};

export default content;
