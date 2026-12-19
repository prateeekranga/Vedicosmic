import type { BlogPost } from '@/types/blog.types';

export default {
  id: 'sound-bath-what-to-expect',
  slug: 'sound-bath-what-to-expect',
  title: 'What Is a Sound Bath? What to Expect, What Research Shows and What to Watch For',
  seoTitle: 'Sound Bath: What to Expect and What the Research Says',
  excerpt: 'A sound bath is a quiet listening session with bowls, gongs or drones. The instruments, what the studies found, and cautions on volume and tinnitus.',
  category: 'meditation-yoga',
  tags: ['sound bath', 'singing bowls', 'tanpura drone', 'sound meditation', 'sound healing', 'relaxation', 'tinnitus'],
  authorId: 'parikshiva',
  publishedAt: '2027-01-18',
  keyTakeaways: [
    'A sound bath is a listening session in which sustained tones from bowls, gongs, chimes or drones are played while you lie or sit still. There is nothing to follow, and the only task is to listen.',
    'In the best-known study, a 2017 observational study of 62 adults, tension, anger and fatigue were lower after a session of about 60 minutes of singing bowls. It had no control group, so it cannot say the sound caused the change.',
    'A 2025 review of 14 studies of singing bowls rated the evidence for lower anxiety as moderate and for depression and well-being as low to moderate. The authors call it preliminary.',
    'The sound bath mixer on this site plays six synthesised layers and has no timer. The chakra frequency player has a sleep timer of 15, 30, 45 or 60 minutes. The Solfeggio tones in it are a modern convention, and no evidence supports the specific healing effects claimed for them.',
    'Volume is the main practical risk. NIOSH recommends a limit of 85 A-weighted decibels over an eight-hour day and halves the time for every 3 dBA more. Keep it low, and see a doctor if you have tinnitus or a seizure history.',
  ],
  content: [
    {
      type: 'paragraph',
      text: 'A sound bath is not a bath, and nobody gets wet. You lie on a mat or sit in a chair while someone plays bowls, gongs or chimes, or while a recording plays, and you let the sound fill the room for half an hour or so. People go to wind down, to settle before meditation, or simply to have an hour with nothing to do.',
    },
    {
      type: 'paragraph',
      text: 'This article explains what happens in a session and what the usual instruments are. It then lists, from the code, what the sound bath mixer on this site plays, and reports what the studies we opened found and what they cannot show. It ends with cautions on volume, tinnitus and sound sensitivity. It is for someone curious about trying a sound bath, in a studio or at home, who wants the facts without the promises.',
    },
    { type: 'heading', level: 2, text: 'What is a sound bath?' },
    {
      type: 'paragraph',
      text: 'The Cleveland Clinic describes a sound bath as immersion in deep sound vibrations, and notes that practitioners say the tones can help the body heal. It presents this as a belief framework, based on the idea that particular frequencies correspond to energy centres in the body, much as chakra work or the qi of traditional Chinese medicine does, and not as established science. We keep to the same line. A sound bath is a way to rest, and the claims that go further are traditions or beliefs, not findings.',
    },
    {
      type: 'paragraph',
      text: 'A live session usually has you lying on the floor, though a chair is fine. Cleveland Clinic suggests loose clothing, a blanket if you get cold, a pillow under your head or knees, and a light meal beforehand. Session length varies, and it says there is no established best duration. Afterwards some people feel tired and some feel energised.',
    },
    { type: 'heading', level: 2, text: 'Which instruments are used in a sound bath?' },
    {
      type: 'paragraph',
      text: 'Cleveland Clinic lists gongs, crystal singing bowls, metal bowls, Tibetan singing bowls, tuning forks and chimes. The Goldsby study, covered below, also names tingshas (small paired cymbals), bells and didgeridoos. A session in Southern California in that study used between about 25 and 80 bowls, depending on the site, and the bowls were played about 95 percent of the time, mostly by striking them with a mallet.',
    },
    {
      type: 'paragraph',
      text: 'Singing bowls have a more doubtful history than their packaging suggests. Wikipedia says claims that Tibetan singing bowls descend from a pre-Buddhist Bon shamanic tradition are uncertain, that historical accounts of Tibetan music do not mention them, and that bowls made specifically for singing appear to be a modern development. Some bowls sold as Tibetan ritual objects are traced to northern India or Nepal. Bowls began reaching the West in the early 1970s. The same article says a bowl can be struck, which gives a bell-like tone, or rubbed around the rim with a mallet to sustain a note, and that a slow beating or wavering is always heard, even in a symmetrical bowl.',
    },
    {
      type: 'paragraph',
      text: 'India’s own contribution to this kind of listening is the tanpura. It is a long-necked, plucked drone instrument with four strings and no frets, tuned Pa-Sa-Sa-Sa, a fifth and three tonics, one of them an octave lower. Its curved jivari bridge makes the plucked string graze the wood and sustains a buzzing, overtone-rich sound. It is not a sound bath instrument in the Western sense, but it is the drone under much Indian music and meditation, and our mixer models it.',
    },
    { type: 'heading', level: 2, text: 'What does the sound bath mixer on this site actually play?' },
    {
      type: 'paragraph',
      text: 'Nothing on the page is a recording. When you press Begin, your browser builds oscillators, filtered noise and gains for six layers and mixes them through one master volume. The sound fades in over about 2.5 seconds. We read the code to report the figures below.',
    },
    {
      type: 'table',
      caption: 'The six layers of the sound bath mixer, as set in its code. Frequencies are in hertz (Hz).',
      head: ['Layer', 'What it plays', 'Pitches', 'Timing'],
      rows: [
        ['Tanpura', 'A plucked drone cycling Sa, Pa, upper Sa, Sa, with two slightly detuned voices', '130.81, 196.0, 261.63 and 130.81 Hz', 'A pluck about every 0.95 second; each rings about 2.6 seconds'],
        ['Tibetan Bowls', 'A struck tone with a second tone 0.3 percent sharp and a higher overtone', '98, 130.81 or 147 Hz, chosen at random', 'A strike every 6.5 to 13 seconds; each rings about 9 seconds'],
        ['Om Chorus', 'A slowly swelling pad of five soft tones, not a sampled voice', '82.41, 110, 110.6, 164.81 and 165.6 Hz', 'Continuous, with a very slow swell'],
        ['Rain', 'Filtered noise with a slow flutter in its level', 'Noise between 300 and 1,400 Hz', 'Continuous'],
        ['Wind Chimes', 'Single notes from a five-note scale, with a faint overtone', '1,046.5, 1,174.66, 1,318.5, 1,568 and 1,760 Hz', 'A note every 2.6 to 7.8 seconds; each rings about 4 seconds'],
        ['Earth Hum', 'Two pure tones that beat against each other', '55 and 55.7 Hz', 'Continuous; a beat about every 1.4 seconds'],
      ],
    },
    {
      type: 'paragraph',
      text: 'Some of those figures are worth working out. The bowl’s second tone is 0.3 percent above the first, so it beats against it at 0.29 Hz for the 98 Hz bowl, 0.39 Hz for the 130.81 Hz bowl and 0.44 Hz for the 147 Hz bowl. That is a slow wavering once every 3.4, 2.5 or 2.3 seconds, the wobble that real bowls make. The Earth Hum’s two tones are 0.7 Hz apart, so they beat about once every 1.4 seconds. Notice that Sa, in the tanpura, sits at 130.81 Hz, which is the C below middle C. The Tibetan bowl strikes at 130.81 Hz are the same note, so the two layers agree.',
    },
    {
      type: 'paragraph',
      text: 'The three presets only set the sliders, on a scale of 0 to 100. Temple Rain sets the tanpura to 70, bowls 45, Om 25, rain 60, chimes 20 and earth hum 25. Deep Space sets tanpura 0, bowls 30, Om 65, rain 0, chimes 12 and earth hum 70. Morning Sadhana sets tanpura 55, bowls 20, Om 15, rain 15, chimes 50 and earth hum 10. The master slider starts at 70.',
    },
    {
      type: 'paragraph',
      text: 'There is no timer in this mixer. The sound runs until you press Stop or leave the page, and nothing is saved. If you want a session that ends by itself, the chakra frequency player has a sleep timer of 15, 30, 45 or 60 minutes, after which the sound fades out over six seconds and stops. It plays one sine-wave tone per chakra, from 396 to 963 Hz, plus a softer Sleep Mix at 174 Hz.',
    },
    {
      type: 'cta-tool',
      toolSlug: 'soundbath',
      label: 'Mix your own sound bath',
    },
    { type: 'heading', level: 2, text: 'What do the chakra and Solfeggio frequencies add?' },
    {
      type: 'paragraph',
      text: 'Our position is the same as in our earlier article. The numbers in the chakra frequency player come from a modern list called the Solfeggio frequencies, and the pairing with the chakras is a recent convention. Science Feedback’s fact-check says the frequencies were apparently derived in the 1970s by the herbalist Joseph Puleo from a pattern of verse numbers in the Bible’s Book of Numbers, that there is no evidence they appear in ancient chant, and that there is no scientific or clinical evidence for the effects claimed for them. The solfège syllables themselves date to the 11th century and came from lines of a Gregorian chant, so they carry no frequencies.',
    },
    {
      type: 'paragraph',
      text: 'That does not stop a steady tone from being pleasant to sit with. It means that you should not expect 528 Hz to do anything that 530 Hz would not. Traditional chakra practice pairs each centre with a seed syllable, not a frequency.',
    },
    { type: 'internal-link', postSlug: 'chakra-sound-healing-solfeggio-frequencies', label: 'Do Solfeggio frequencies really work?' },
    { type: 'heading', level: 2, text: 'What does the research on sound baths show?' },
    {
      type: 'paragraph',
      text: 'It shows that people usually feel calmer afterwards, and not yet that the sound is the reason. The study most often cited is by Goldsby and colleagues, published in 2017. It was a nonrandomised observational study with questionnaires before and after a session. Sixty-two adults took part (nine men and 53 women, aged 21 to 77, mean age 49.7), recruited from a spiritual living centre, a wellness centre and a research institute in Southern California. They lay on mats for about 60 minutes while a musician played.',
    },
    {
      type: 'paragraph',
      text: 'On the short form of the Profile of Mood States, mean tension fell from 1.26 to 0.14, anger from 0.85 to 0.05, confusion from 1.10 to 0.30 and fatigue from 1.65 to 0.42, all at P below .001. Vigour fell from 1.97 to 1.48. On the Hospital Anxiety and Depression Scale anxiety fell from 1.11 to 0.44 and depressed mood from 0.62 to 0.42. Spirituality scores rose from 2.85 to 3.64. People new to bowl meditation had a larger drop in tension than experienced people.',
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'What the study cannot show',
      text: 'The authors state that the main limitation is a nonrandomised design without a control group. It cannot separate the sound from expectation, from simply lying still for an hour, or from being in a group. Most participants were women who already meditated: 87 percent had meditated before. They suggest randomised trials. Pain was rated by only 29 people on a 1 to 5 scale, so we do not rely on it.',
    },
    {
      type: 'paragraph',
      text: 'A 2025 systematic review gathered 14 quantitative studies of Tibetan singing bowls, published from 2000 to 2025, five of them randomised trials, with samples of 12 to 81. The review rates the certainty of the evidence for lower anxiety as moderate, for depressive symptoms as low to moderate, and for well-being and quality of life as low. The review describes the bowls as highly acceptable with no serious adverse effects, but notes that minor events were not reported systematically. Its authors call the evidence preliminary and say it does not support replacing standard medical care.',
    },
    {
      type: 'paragraph',
      text: 'Cleveland Clinic reaches a similar place. It cites a 2020 review of four peer-reviewed studies that showed possible benefits and concluded that more research is needed, and it says the usual reports of calmer feelings, looser muscles, better sleep and pain relief are anecdotal. It advises treating a sound bath as a complement to medical treatment, not a replacement for it. Neither research source tested any particular frequency.',
    },
    { type: 'heading', level: 2, text: 'What cautions apply to a sound bath?' },
    {
      type: 'paragraph',
      text: 'Volume comes first. The US National Institute for Occupational Safety and Health sets its recommended limit at 85 A-weighted decibels averaged over an eight-hour day, and cuts the allowed time in half for every 3 dBA above that. It lists warning signs such as ringing in the ears, or dull, flat-sounding audio after leaving a noisy place. Most home listening is far quieter. We did not find a measured level for a typical live session in the sources we opened, so judge by comfort: sit farther from the instruments if the sound is uncomfortable, and leave if it stays so.',
    },
    {
      type: 'list',
      style: 'bullet',
      items: [
        'At home, set the master volume low enough to fall asleep to, and raise it only if you cannot hear the quieter layers. The Earth Hum sits at 55 Hz, which small speakers barely reproduce, so lower that slider instead of raising the master level to hear it, and keep headphones quiet.',
        'If you have tinnitus, the NHS advises against total silence and says soft music or gentle sounds may help to distract you. Keep the level low and stop if the ringing gets worse. See a GP if tinnitus is regular, constant, getting worse or affecting your sleep, and urgently if it beats in time with your pulse.',
        'If you have epilepsy or a history of seizures triggered by sound, or a psychiatric condition, ask your doctor before a live session. The sources we opened give no specific guidance on seizures, but Cleveland Clinic says meditation can cause or heighten symptoms of some serious psychiatric disorders and advises checking first.',
        'Do not use a sound bath to treat pain, anxiety or depression in place of care. It is a way to rest.',
        'You can sit up, open your eyes or leave a session at any time. Nothing is required of you.',
      ],
    },
    { type: 'heading', level: 2, text: 'How do you set up a sound bath at home?' },
    {
      type: 'list',
      style: 'number',
      items: [
        'Pick a time when you will not be interrupted. If you are unsure when, our article on morning and evening meditation compares them.',
        'Lie down or sit comfortably, with a blanket and a pillow if you want one.',
        'Choose a preset in the mixer, or start with the tanpura at around 50 and the bowls at 30, and leave the rest at zero until you want them.',
        'Set the master volume low before you press Begin. The sound fades in over about 2.5 seconds.',
        'Listen without trying to do anything. When your mind wanders, bring your attention back to a single layer, such as the slow beating of the bowl.',
        'Stop it yourself when you are done, because the mixer has no timer, or use the sleep timer in the frequency player.',
      ],
    },
    { type: 'internal-link', postSlug: 'best-time-to-meditate-morning-vs-evening', label: 'Morning or evening: when to meditate' },
    {
      type: 'cta-tool',
      toolSlug: 'chakra-frequency-player',
      label: 'Try a single tone with a sleep timer',
    },
    {
      type: 'paragraph',
      text: 'Our synthesised sounds are an imitation. A real bowl has overtones and a room around it that oscillators only approximate, and a live session has a person in it, which a browser does not. If you can, try one live. Whichever you choose, treat what happens afterwards as your own experience, and do not expect it to be a treatment.',
    },
  ],
  relatedToolSlugs: ['soundbath', 'chakra-frequency-player'],
  faqs: [
    {
      id: 'sound-bath-what-to-expect-faq-1',
      header: 'What happens in a sound bath?',
      body: 'You lie or sit while sustained tones from bowls, gongs, chimes or a drone are played, and you simply listen. There is nothing to follow. A live session often lasts about an hour, and the length varies. Cleveland Clinic notes there is no established best duration, and that afterwards some people feel tired and others energised.',
    },
    {
      id: 'sound-bath-what-to-expect-faq-2',
      header: 'Does a sound bath have scientific benefits?',
      body: 'Studies report calmer moods afterwards. A 2017 observational study found lower tension and anxiety after about 60 minutes of bowls, but it had no control group. A 2025 review rated the evidence for lower anxiety as moderate and for depression and well-being as low to moderate, and called it preliminary. It is not a proven treatment.',
    },
    {
      id: 'sound-bath-what-to-expect-faq-3',
      header: 'Can an online sound bath work as well as a live one?',
      body: 'We found no study that compares them. Cleveland Clinic says an in-person session is best because you feel the vibration in your whole body, though recordings can be used. Our mixer is a synthesised imitation that you balance yourself. It gives you an environment for quiet at home, and it makes no claim of equal effect.',
    },
    {
      id: 'sound-bath-what-to-expect-faq-4',
      header: 'Is a sound bath safe if I have tinnitus?',
      body: 'Ask your doctor or audiologist first. The NHS advises people with tinnitus to avoid total silence and says soft, gentle sound may help. Loud or sharp sound can be uncomfortable, so keep the volume low, sit away from gongs and stop if your ringing gets worse. We found no sound-bath-specific guidance in the sources we opened.',
    },
    {
      id: 'sound-bath-what-to-expect-faq-5',
      header: 'Are 528 Hz and the other Solfeggio frequencies a special healing frequency?',
      body: 'No evidence supports that. A fact-check traces the Solfeggio frequencies to the 1970s and finds no scientific or clinical evidence for the effects claimed. The chakra frequency player offers them as a modern convention that many people find pleasant, and it makes no claim that any number heals.',
    },
    {
      id: 'sound-bath-what-to-expect-faq-6',
      header: 'How long should a sound bath last?',
      body: 'There is no established best length. The 2017 study used about 60 minutes. For home use, choose a time you can keep still for. The chakra frequency player offers sleep timers of 15, 30, 45 and 60 minutes, and the sound bath mixer has no timer, so you stop it yourself.',
    },
  ],
  sources: [
    {
      title: 'Effects of Singing Bowl Sound Meditation on Mood, Tension, and Well-being: An Observational Study',
      by: 'Goldsby TL, Goldsby ME, McWalters M, Mills PJ; Journal of Evidence-Based Complementary and Alternative Medicine, 2017',
      note: 'The sample of 62 adults, the 60-minute session with bowls and other instruments, the mood, anxiety and spirituality results quoted, the larger drop in tension among newcomers, and the authors’ own limits: no control group, mostly women, mostly experienced meditators. Funded by UC San Diego; no conflicts declared.',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5871151',
    },
    {
      title: 'Effects of Tibetan Singing Bowl Intervention on Psychological and Physiological Health in Adults: A Systematic Review',
      by: 'Lin F-W, Yang Y-H, Wang J-Y; Healthcare (Basel), 2025',
      note: 'Fourteen studies; certainty moderate for lower anxiety, low to moderate for depressive symptoms and low for well-being; no serious adverse effects reported, with minor events not reported systematically; the authors call the evidence preliminary.',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12385955/',
    },
    {
      title: 'What Is a Sound Bath?',
      by: 'Cleveland Clinic',
      note: 'What a sound bath is, the instruments, how a session goes, the limited evidence, the framing of the energy-centre claims as belief, and the advice to check with a doctor for psychiatric conditions. It does not address tinnitus or epilepsy.',
      url: 'https://health.clevelandclinic.org/sound-bath',
    },
    {
      title: 'Singing bowl',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. The uncertain Tibetan origin, the arrival in the West in the early 1970s, striking and rubbing, and the beating of the sound. It reports the therapeutic claims as claims and cites no clinical evidence for them.',
      url: 'https://en.wikipedia.org/wiki/Singing_bowl',
    },
    {
      title: 'Tanpura',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. The four-string drone instrument, its Pa-Sa-Sa-Sa tuning and the jivari bridge.',
      url: 'https://en.wikipedia.org/wiki/Tanpura',
    },
    {
      title: 'Noise and Occupational Hearing Loss',
      by: 'US National Institute for Occupational Safety and Health (CDC)',
      note: 'The recommended exposure limit of 85 A-weighted decibels over eight hours, the halving of time for every 3 dBA more, and the warning signs of ringing ears or dull sound. It is a workplace limit, used here only as a yardstick.',
      url: 'https://www.cdc.gov/niosh/noise/about/noise.html',
    },
    {
      title: 'Tinnitus',
      by: 'NHS',
      note: 'Advice to avoid total silence, that soft sound may distract from tinnitus, and when to see a GP or seek urgent help. It does not discuss sound baths.',
      url: 'https://www.nhs.uk/conditions/tinnitus/',
    },
    {
      title: 'No evidence to support claim that Solfeggio frequencies remove toxins from body',
      by: 'Science Feedback, 30 September 2022',
      note: 'The 1970s derivation of the Solfeggio frequencies from verse numbers in the Book of Numbers, no evidence of them in ancient chant, no scientific or clinical evidence for their effects, and the 11th-century origin of the solfège syllables.',
      url: 'https://science.feedback.org/review/no-evidence-support-claim-solfeggio-frequencies-remove-toxins-from-body/',
    },
  ],
  topic: { name: 'Sound bath' },
} satisfies BlogPost;
