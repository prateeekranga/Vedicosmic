import type { BlogPost } from '@/types/blog.types';

export default {
  id: 'name-numerology-expression-number',
  slug: 'name-numerology-expression-number',
  title: 'Name Numerology: Expression, Soul Urge and Personality Numbers, Pythagorean and Chaldean',
  seoTitle: 'Expression, Soul Urge and Personality Numbers Explained',
  excerpt: 'How a name becomes a number: Expression, Soul Urge and Personality in the Pythagorean system, the Chaldean compound, and one name worked both ways.',
  category: 'numerology',
  tags: ['expression number', 'destiny number', 'soul urge number', 'personality number', 'name numerology', 'pythagorean numerology', 'chaldean numerology', 'numerology calculator'],
  authorId: 'parikshiva',
  publishedAt: '2026-12-19',
  keyTakeaways: [
    'Pythagorean name numerology gives three numbers from one name: Expression (or Destiny) from every letter, Soul Urge from the vowels and Personality from the consonants.',
    'The Pythagorean table runs A to I as 1 to 9 and then starts again; the Chaldean table groups letters by sound, uses only 1 to 8 and never gives a letter the value 9. The same name can give different numbers in the two systems.',
    'For the fictional name Luna Starfield, our engine gives Expression 7, Soul Urge 1 and Personality 6 in the Pythagorean system, and a Chaldean compound of 46 with a root of 1.',
    'Names are added word by word first, and master numbers 11, 22 and 33 are kept along the way. That is why adding the whole name in one go can give a different answer, as it does for the Personality number of Luna Starfield (6 against 33).',
    'These numbers are a traditional, symbolic framework. The one published test we found of a related digit-reduction claim found nothing beyond chance, so read the results as prompts for reflection.',
  ],
  content: [
    {
      type: 'paragraph',
      text: 'Name numerology turns the letters of a name into numbers and reads the totals as themes. The best known version in the West, usually called Pythagorean, gives three numbers from a name: the Expression number, the Soul Urge number and the Personality number. The older Chaldean version gives a compound number and a root number instead.',
    },
    {
      type: 'paragraph',
      text: 'This article shows both letter tables side by side, explains what each of the three Pythagorean numbers is built from, and works one fictional name through both systems with the figures our own calculators give. It is for anyone who has seen these words on a numerology report and wants to check the arithmetic for themselves.',
    },
    { type: 'heading', level: 2, text: 'How does a name become a number?' },
    {
      type: 'paragraph',
      text: 'Every system starts from a letter table that gives each letter of the alphabet a value, adds the values of the letters in a name, and brings the total down to one digit by adding its digits (23 becomes 2 + 3 = 5). The systems differ in the table, in which letters are counted and in what they do with the total. Wikipedia describes the Pythagorean method as giving the letters of the modern Latin alphabet the values 1 through 9.',
    },
    {
      type: 'paragraph',
      text: 'The habit of using letters as numbers is old. Greek cities wrote numbers with letters, and the Greek practice of adding up the letters of a word is called isopsephy. Wikipedia reports that Aristotle wrote that the Pythagorean tradition practised it. The sources we opened do not say that Pythagoras himself devised the modern letter chart, so the name Pythagorean is best read as a label for the method and not as proof of its origin.',
    },
    { type: 'heading', level: 2, text: 'What are the Pythagorean and Chaldean letter tables?' },
    {
      type: 'paragraph',
      text: 'The Pythagorean table is simple: A to I take the values 1 to 9, J to R take 1 to 9 again, and S to Z take 1 to 8. The Chaldean table follows the sound of each letter instead and stops at 8. The table below shows both exactly as our calculators use them.',
    },
    {
      type: 'table',
      caption: 'The letter tables used by the site’s Numerology and Chaldean calculators, grouped by the number each letter carries.',
      head: ['Value', 'Pythagorean letters', 'Chaldean letters'],
      rows: [
        ['1', 'A, J, S', 'A, I, J, Q, Y'],
        ['2', 'B, K, T', 'B, K, R'],
        ['3', 'C, L, U', 'C, G, L, S'],
        ['4', 'D, M, V', 'D, M, T'],
        ['5', 'E, N, W', 'E, H, N, X'],
        ['6', 'F, O, X', 'U, V, W'],
        ['7', 'G, P, Y', 'O, Z'],
        ['8', 'H, Q, Z', 'F, P'],
        ['9', 'I, R', 'none'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The Chaldean chart is the one Cheiro set out in his Book of Numbers, which says that 9 represents the nine-lettered name of God and that for this reason no single letter was ascribed to it. Nine still appears in Chaldean readings, but only as the result of adding. Our Chaldean guide covers the chart and its claimed Babylonian origin, which is itself a tradition and not a documented fact.',
    },
    { type: 'internal-link', postSlug: 'chaldean-numerology-explained', label: 'The Chaldean letter chart, compound and root numbers in full' },
    { type: 'heading', level: 2, text: 'What is the Expression number?' },
    {
      type: 'paragraph',
      text: 'The Expression number, also called the Destiny number, is made from every letter of the name. Tradition reads it as the abilities a person has and the way they go about things. Our tool takes whatever spelling you type, so you can try a birth name and a name you are known by and compare.',
    },
    {
      type: 'paragraph',
      text: 'Our engine adds each word of the name on its own first, reduces each word keeping 11, 22 and 33, then adds the word results and reduces again. The same rule gives the Soul Urge and Personality numbers below. Where adding every letter of the whole name in one go would give a different answer, the tool shows that other answer as well, and so does this article.',
    },
    { type: 'heading', level: 2, text: 'What is the Soul Urge number?' },
    {
      type: 'paragraph',
      text: 'The Soul Urge number, also called the Heart’s Desire number, is made from the vowels only. Tradition reads it as what a person wants most, often privately. In our engine the vowels are A, E, I, O and U, and Y is always counted as a consonant. A report that counts Y as a vowel in some names will give another result for a name that contains one.',
    },
    { type: 'heading', level: 2, text: 'What is the Personality number?' },
    {
      type: 'paragraph',
      text: 'The Personality number is made from the consonants. Tradition reads it as the side of a person that others meet first. The Expression number, split into its vowels and consonants, becomes the Soul Urge and Personality numbers, which is why the three are usually read together: the inner wish, the outer impression and the whole.',
    },
    {
      type: 'callout',
      tone: 'info',
      title: 'Three numbers, one name',
      text: 'Expression is every letter, Soul Urge is the vowels and Personality is the consonants. Add the vowel total and the consonant total of a name and you get the total of all its letters, though the reduced numbers do not always add the same way because of master numbers and the word-by-word rule.',
    },
    { type: 'internal-link', postSlug: 'how-to-calculate-master-number', label: 'Why 11, 22 and 33 are kept whole, and the check to run at every stage' },
    { type: 'heading', level: 2, text: 'How do you work out all three for one name?' },
    {
      type: 'paragraph',
      text: 'We used a name that is obviously invented, Luna Starfield, so that it describes no real person. First the Pythagorean values of each letter, then the three totals.',
    },
    {
      type: 'table',
      caption: 'Luna Starfield in the Pythagorean system, letter by letter, as our Numerology calculator gives it. Vowels are marked in bold.',
      head: ['Word', 'Letters and values', 'All letters', 'Vowels', 'Consonants'],
      rows: [
        ['LUNA', 'L 3, **U** 3, N 5, **A** 1', '12', '4', '8'],
        ['STARFIELD', 'S 1, T 2, **A** 1, R 9, F 6, **I** 9, **E** 5, L 3, D 4', '40', '15', '25'],
      ],
    },
    {
      type: 'list',
      style: 'number',
      items: [
        'Expression: LUNA is 12 and reduces to 3. STARFIELD is 40 and reduces to 4. Then 3 + 4 = **7**.',
        'Soul Urge: the vowels of LUNA (U and A) make 4, and the vowels of STARFIELD (A, I and E) make 15, which reduces to 6. Then 4 + 6 = 10, and 1 + 0 = **1**.',
        'Personality: the consonants of LUNA make 8, and the consonants of STARFIELD make 25, which reduces to 7. Then 8 + 7 = 15, and 1 + 5 = **6**.',
      ],
    },
    {
      type: 'paragraph',
      text: 'So the engine gives Luna Starfield an Expression number of 7, a Soul Urge of 1 and a Personality of 6. Each number carries its own traditional keywords, and the three form a picture only if you choose to read them together.',
    },
    {
      type: 'paragraph',
      text: 'The Personality number shows why the method matters. If you add the whole name in one go, the consonants of LUNA and STARFIELD total 8 + 25 = 33, and 33 is a master number that would be kept. Our engine reduces each word first and gets 6. It reports the other answer, 33, beside it. Neither is wrong, because there is no external check for numerology: the rule you choose decides the answer. Choose one rule and use it consistently, and when two reports disagree, compare the rules before the people.',
    },
    {
      type: 'cta-tool',
      toolSlug: 'numerology',
      label: 'Calculate the Expression, Soul Urge and Personality numbers for any name',
    },
    { type: 'heading', level: 2, text: 'How is the same name read in Chaldean numerology?' },
    {
      type: 'paragraph',
      text: 'Chaldean numerology counts every letter, with no split into vowels and consonants. It adds the whole name to a compound number, which has its own reading, and then adds the digits of the compound to get the root. Here is Luna Starfield through the Chaldean table.',
    },
    {
      type: 'table',
      caption: 'Luna Starfield in the Chaldean system, as our Chaldean calculator gives it.',
      head: ['Word', 'Letters and values', 'Total'],
      rows: [
        ['LUNA', 'L 3, U 6, N 5, A 1', '15'],
        ['STARFIELD', 'S 3, T 4, A 1, R 2, F 8, I 1, E 5, L 3, D 4', '31'],
        ['Whole name', '15 + 31', '**46**'],
      ],
    },
    {
      type: 'paragraph',
      text: 'The compound number is 46 and the root is 4 + 6 = 10, then 1 + 0 = **1**. Adding the word roots instead (LUNA 15 gives 6, STARFIELD 31 gives 4) gives 10 and also 1, so for this name the two common Chaldean methods agree. Cheiro describes a reading for each compound number from 10 to 52, and our compound number pages give them, one page for each.',
    },
    { type: 'internal-page', path: '/numerology/chaldean-compound-numbers', label: 'Meanings of the Chaldean compound numbers', description: 'Read what each compound number from 10 to 52 is traditionally taken to mean.' },
    {
      type: 'cta-tool',
      toolSlug: 'chaldean',
      label: 'Find the Chaldean compound and root number of a name',
    },
    { type: 'heading', level: 2, text: 'Why do the two systems give different numbers for the same name?' },
    {
      type: 'paragraph',
      text: 'Luna Starfield is a Pythagorean 7 for Expression and a Chaldean 1 for the whole name. That is not a mistake in either calculation. The two tables give most letters different values: the letter L is 3 in both, but U is 3 in one and 6 in the other, and R is 9 in one and 2 in the other. The Chaldean total also does not drop to the same digit as the Pythagorean one except by chance.',
    },
    {
      type: 'paragraph',
      text: 'In practice, a report that gives Expression, Soul Urge and Personality numbers is using the Pythagorean table, and one that gives a compound and root number is using the Chaldean one. Pick the system the reading you are following uses, and do not mix the two within one reading.',
    },
    { type: 'heading', level: 2, text: 'How should you treat these numbers?' },
    {
      type: 'paragraph',
      text: 'As a symbolic vocabulary. The number of a name is a fact of arithmetic, but the meaning attached to it is a tradition. Numerology has no independent measurement behind it. Wikipedia notes that calling a theory numerology is a common way in the scientific community of dismissing it as questionable science. We found one published test of a nearby claim: Genovese’s study of Nobel Prize winners found that their birth numbers, a digit-reduced birth date, were spread no differently from chance. It did not test name numbers, so we cite it only for the absence of evidence and not as a verdict on name numerology.',
    },
    {
      type: 'callout',
      tone: 'tip',
      title: 'Use it as a prompt, not a decision',
      text: 'A name number is a reasonable starting point for thinking about how you present yourself. It is not a reason to change a name, drop a relationship or sign a contract. If a spelling change interests you, make the decision on practical grounds first.',
    },
    { type: 'internal-link', postSlug: 'life-path-number-guide-2026', label: 'The other core number: Life Path from your date of birth' },
    { type: 'internal-link', postSlug: 'mobile-number-numerology', label: 'The same ideas applied to a phone number' },
    {
      type: 'paragraph',
      text: 'One more number joins the two halves of a reading. In our engine the Maturity number adds the Life Path number to the Expression number and reduces the total, keeping master numbers. Our Numerology calculator gives it when you enter both a date of birth and a name.',
    },
  ],
  relatedToolSlugs: ['numerology', 'chaldean'],
  faqs: [
    {
      id: 'name-numerology-expression-number-faq-1',
      header: 'Are the Expression number and the Destiny number the same?',
      body: 'Yes. They are two names for the number made from every letter of the name. Some books and sites say Expression and others say Destiny. If two reports give different values under these names, the usual cause is a different rule for adding the name or for 11, 22 and 33, not a different number.',
    },
    {
      id: 'name-numerology-expression-number-faq-2',
      header: 'Which name should I use, the birth name or the name I go by?',
      body: 'Our calculator takes any spelling you enter, so you can try the full name given at birth and a name you are known by and compare. We found no source that settles which is correct, so treat it as a choice, and stay with one spelling within a reading. Use letters without accents: our tool counts an accented letter as its plain Latin letter.',
    },
    {
      id: 'name-numerology-expression-number-faq-3',
      header: 'Why is my Soul Urge number different on another website?',
      body: 'The usual reasons are the handling of Y, whether each word is reduced before the words are added, and whether 11, 22 and 33 are kept. Our engine reduces each word first, keeps the master numbers along the way and counts Y as a consonant. It also shows the answer you get from adding the whole name at once when it differs, so you can see which rule another site used.',
    },
    {
      id: 'name-numerology-expression-number-faq-4',
      header: 'Which is better, Pythagorean or Chaldean?',
      body: 'Neither is better in any way that can be tested. They are two traditions with different letter tables. Choose the system the reading you are following uses, and keep to one system within a reading.',
    },
    {
      id: 'name-numerology-expression-number-faq-5',
      header: 'Is name numerology scientifically supported?',
      body: 'No. It is a traditional, symbolic framework. We found no evidence that a name’s letter total affects a person’s character or life. The one published test we cite examined birth numbers and found them no different from chance. Many people use their numbers as a prompt for reflection, which is how this tradition is best held.',
    },
  ],
  howToSteps: [
    { name: 'Write the name', text: 'Write the name in Latin letters, word by word, for example Luna Starfield.' },
    { name: 'Give each letter its value', text: 'Use the Pythagorean table: A to I are 1 to 9, J to R are 1 to 9 again, and S to Z are 1 to 8. LUNA is 3, 3, 5, 1 and STARFIELD is 1, 2, 1, 9, 6, 9, 5, 3, 4.' },
    { name: 'Add each word and reduce it', text: 'LUNA totals 12, which reduces to 3. STARFIELD totals 40, which reduces to 4. Keep 11, 22 and 33 if a word total reaches one of them.' },
    { name: 'Add the words and reduce again', text: '3 + 4 = 7, so the Expression number is 7. Repeat with only the vowels for the Soul Urge number (1) and only the consonants for the Personality number (6).' },
  ],
  sources: [
    {
      title: 'Numerology',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. Defines numerology as a belief in an occult, divine or mystical relationship between a number and metaphysical phenomena or ideas. Says the letters of the modern Latin alphabet are assigned the values 1 through 9, reports that Aristotle wrote that the Pythagorean tradition practised isopsephy, and notes that “numerology” is often used in the scientific community to dismiss a theory as questionable science. It does not cover the Chaldean system and does not describe the Expression, Soul Urge or Personality numbers.',
      url: 'https://en.wikipedia.org/wiki/Numerology',
    },
    {
      title: 'Gematria',
      by: 'Wikipedia, the free encyclopedia',
      note: 'Further reading. Says the practice of using letters as numbers developed in the Greek city of Miletus, with examples from the 6th century BC, and describes isopsephy as the Greek predecessor of gematria. It does not mention Chaldean numerology.',
      url: 'https://en.wikipedia.org/wiki/Gematria',
    },
    {
      title: 'Cheiros Book Of Numbers',
      by: 'Cheiro (Count Louis Hamon), Herbert Jenkins, London; a scan on the Internet Archive from the Digital Library of India collection',
      note: 'The printed source for the Chaldean chart. Chapter XII says the number 9 represents the nine-lettered name of God and that for this reason no single letter was ascribed to it, and gives the letter table with the values 1 to 8 (the scan’s table is garbled, so we checked the chart against our engine and the partial letters that can be read). Chapter XIII describes the compound numbers. It does not describe the Pythagorean Expression, Soul Urge or Personality numbers.',
      url: 'https://archive.org/stream/in.ernet.dli.2015.70770/2015.70770.Cheiros-Book-Of-Numbers_djvu.txt',
    },
    {
      title: 'A Test of Numerology: Do Birth Numbers Predict Nobel Prize Winners?',
      by: 'Jeremy Genovese, Cleveland State University; Journal of Articles in Support of the Null Hypothesis, vol. 13, no. 2, 2017',
      note: 'A published test of a digit-reduction claim: the birth numbers of Nobel Prize winners from 1901 to 2010 were spread no differently from chance. It did not test name numbers; it is cited for the lack of evidence behind numerology’s readings. We read the abstract and introduction of the journal’s PDF; the paper reports chi-squared tests of the birth-number distribution (p = 0.77) and of the distribution across prize categories (p = 0.90).',
      url: 'https://www.jasnh.com/pdf/Vol13-No2-article2.pdf',
    },
  ],
  method: 'numerology-names',
  topic: { name: 'Numerology', sameAs: 'https://en.wikipedia.org/wiki/Numerology' },
} satisfies BlogPost;
