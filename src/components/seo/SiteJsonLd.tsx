import { useEffect } from 'react';
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, ORGANIZATION_ID, WEBSITE_ID } from '@/config/site';
import { CONTACT_CONTENT } from '@/data/contactContent';
import { getPerson } from '@/content/people';
import { personNode } from '@/lib/schema';

const FOUNDER = getPerson('parikshiva');

/** Site-wide Organization + WebSite JSON-LD. The static build writes it into every page's head too. */
export const SITE_SCHEMA = [
  {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    '@id': ORGANIZATION_ID,
    name: SITE_NAME,
    // The canonical home address ends in a slash.
    url: SITE_URL + '/',
    // The square 512px icon (public/icon-512.png), the shape search engines want for a logo.
    logo: { '@type': 'ImageObject', url: SITE_URL + '/icon-512.png', width: 512, height: 512 },
    description: SITE_DESCRIPTION,
    contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: CONTACT_CONTENT.email, url: SITE_URL + '/contact' },
    // The same node every article names as its author (personNode), so the two never differ.
    ...(FOUNDER ? { founder: personNode(FOUNDER) } : {}),
  },
  {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: SITE_NAME,
    url: SITE_URL + '/',
    description: SITE_DESCRIPTION,
    inLanguage: 'en-IN',
    publisher: { '@id': ORGANIZATION_ID },
  },
];

/** Keeps the site JSON-LD in the head for the app's lifetime (replacing the pre-rendered copy, if any). */
export function SiteJsonLd() {
  useEffect(() => {
    document.querySelectorAll('script[data-site-jsonld]').forEach((n) => n.remove());
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-site-jsonld', '1');
    script.textContent = JSON.stringify(SITE_SCHEMA);
    document.head.appendChild(script);
    return () => { script.remove(); };
  }, []);

  return null;
}
