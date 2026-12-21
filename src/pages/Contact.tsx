import { Mail } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { SectionHeading } from '@/components/ui/SectionHeading';
import { Accordion } from '@/components/ui/Accordion';
import { CONTACT_CONTENT } from '@/data/contactContent';
import { useSEO } from '@/hooks/useSEO';
import { faqPageSchema, webPageSchema } from '@/lib/schema';
import { ORGANIZATION_ID } from '@/config/site';

/** Email only: the site has no form backend, so it does not pretend to have one. */
export default function Contact() {
  const content = CONTACT_CONTENT;
  useSEO({
    key: '/contact', path: '/contact', title: 'Contact VediCosmic: Questions and Corrections',
    description: 'Questions, corrections or feedback about VediCosmic’s tools and articles: write to hello@vedicosmic.com.',
    jsonLd: [
      webPageSchema({
        path: '/contact', type: 'ContactPage', name: 'Contact VediCosmic: Questions and Corrections',
        description: 'Questions, corrections or feedback about VediCosmic’s tools and articles: write to hello@vedicosmic.com.',
        mainEntityId: ORGANIZATION_ID,
      }),
      faqPageSchema(content.faqs),
    ],
  });

  return (
    <div className="container-vc py-20">
      <SectionHeading as="h1" title={content.heroTitle} subtitle={content.heroSubtitle} />

      {/* Wide screens: the ways to get in touch to the left, the questions to the right. */}
      <div className="mx-auto mt-14 max-w-3xl lg:grid lg:max-w-7xl lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-12 xl:gap-16">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
          <Card className="p-7">
            <h2 className="font-heading text-h5 text-white">Email</h2>
            <a href={`mailto:${content.email}`}
              className="mt-4 inline-flex items-center gap-3 text-body text-brand-cyan-soft hover:underline">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-gold-400/10 text-gold-400"><Mail className="h-5 w-5" /></span>
              {content.email}
            </a>
            <p className="mt-4 text-sm text-white/55">
              Corrections are especially welcome. Please include:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-white/55">
              <li>the address of the page you are writing about;</li>
              <li>for a calculation, the date, time and place you used, and what you expected;</li>
              <li>the line or figure you think is wrong.</li>
            </ul>
          </Card>
          <Card className="p-7">
            <p lang="sa" className="font-sacred text-h5 text-gradient-gold">ॐ शान्तिः</p>
            <p className="mt-2 text-sm text-white/55">
              <em>Oṃ śāntiḥ</em> — “Om, peace”. The words that close many Vedic recitations.
            </p>
          </Card>
        </div>
  
        <div className="mt-20 lg:mt-0">
          <SectionHeading eyebrow="Good to Know" title="Frequently Asked" className="lg:mx-0 lg:text-left" />
          <div className="mt-8">
            <Accordion items={content.faqs} defaultOpen="f1" />
          </div>
        </div>
      </div>
    </div>
  );
}
