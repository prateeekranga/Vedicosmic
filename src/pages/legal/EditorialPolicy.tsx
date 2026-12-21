import { Link } from 'react-router-dom';
import { LegalLayout } from './LegalLayout';
import { CONTACT_CONTENT } from '@/data/contactContent';
import { LINEAGE } from '@/data/numerology/extrasText';
import { NUMEROLOGY_REFERENCE_CASES } from '@/content/referenceChecks';
import { getPerson } from '@/content/people';

const link = 'text-brand-cyan-soft underline underline-offset-2 hover:text-white';

/**
 * How the site's pages are sourced, checked and corrected. Every statement here points at something
 * in the repository (the sources lint in tests/blog-content.test.ts, /how-we-calculate, the About
 * and Home promises). It says what is checked, never who writes or reviews: that is the owner's call.
 */
export default function EditorialPolicy() {
  const founder = getPerson('parikshiva');
  return (
    <LegalLayout
      eyebrow="Our standards"
      title="Editorial policy"
      seoTitle="Editorial Policy: Sources, Checks, Corrections · VediCosmic"
      updated="20 December 2026"
      intro="How the pages on VediCosmic are sourced and checked, what their dates mean, and how to report a mistake."
      sections={[
        {
          heading: 'What we publish',
          body: (
            <p>
              Calculators, reference pages (each Mulank and Bhagyank, the 27 nakshatras, the Hindu calendar, the day’s
              panchang by city) and articles. All of it comes from tradition and is offered for reflection and practice. A
              result is a prompt for reflection, not a prediction.
            </p>
          ),
        },
        {
          heading: 'Sources',
          id: 'sources',
          body: (
            <>
              <p>
                Every article lists its sources, with a note on what each one supports. Where traditions differ, the page
                says which rule it follows.
              </p>
              <p>
                A reading from {LINEAGE} is used as taught and is not from a classical text. The page says so.
              </p>
            </>
          ),
        },
        {
          heading: 'How numbers are checked',
          id: 'checks',
          body: (
            <p>
              The calculators and the reference pages run on the same code. Positions, the Lagna, sunrise and the panchang are
              tested against independent references (Swiss Ephemeris and NASA JPL DE421), with tolerances fixed in advance.
              Numerology has no independent reference, so {NUMEROLOGY_REFERENCE_CASES} cases worked out by hand must match
              exactly. The tolerances and the largest differences found are on{' '}
              <Link to="/how-we-calculate#checks" className={link}>How we calculate</Link>.
            </p>
          ),
        },
        {
          heading: 'Health and safety',
          body: (
            <p>
              A caution sits beside the practice it belongs to, as on the Pranayama and Kundalini pages. Nothing on the site is
              medical advice; see the <Link to="/disclaimer" className={link}>Disclaimer</Link>.
            </p>
          ),
        },
        {
          heading: 'What the site does not do',
          body: (
            <>
              <p>The promises on the About page hold for every page:</p>
              <ul className="list-disc space-y-1 pl-5">
                <li>The site shows no advertising and sells nothing at present.</li>
                <li>No ratings, user counts or testimonials that we cannot back up.</li>
                <li>Birth details you enter are used in your browser to compute the result and are not sent to us.</li>
                <li>No account required.</li>
              </ul>
            </>
          ),
        },
        {
          heading: 'What the dates mean',
          id: 'dates',
          body: (
            <ul className="list-disc space-y-1 pl-5">
              <li><strong>Published</strong>: the day an article went live.</li>
              <li><strong>Updated</strong>: the day an article was last changed.</li>
              <li><strong>Last checked</strong>: the day a reference page’s or tool page’s data and wording were last checked.</li>
            </ul>
          ),
        },
        {
          heading: 'Corrections',
          id: 'corrections',
          body: (
            <>
              <p>
                Write to <a href={`mailto:${CONTACT_CONTENT.email}`} className={link}>{CONTACT_CONTENT.email}</a> with the
                address of the page and, for a calculation, the date, time and place you used.
              </p>
              <p>
                The claim is checked against its source or against the calculation. If the page was wrong, it is corrected and
                its date changes.
              </p>
            </>
          ),
        },
        ...(founder ? [{
          heading: 'Who is responsible',
          body: (
            <p>
              VediCosmic is run by {founder.name}. {founder.nameNote} See the{' '}
              <Link to="/about" className={link}>About page</Link>.
            </p>
          ),
        }] : []),
      ]}
    />
  );
}
