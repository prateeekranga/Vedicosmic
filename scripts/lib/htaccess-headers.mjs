// The header and file-type lines of the generated .htaccess, kept apart from scripts/generate-htaccess.mjs
// (which loads the server bundle and writes dist/) so a test can read them without a build.

export const MIME_LINES = [
  '<IfModule mod_mime.c>',
  '  AddType application/manifest+json .webmanifest',
  '</IfModule>',
];

/** The <IfModule mod_headers.c> block. `staging` adds the noindex header. */
export function headerLines(staging) {
  return [
    '<IfModule mod_headers.c>',
    '  Header always set X-Content-Type-Options "nosniff"',
    '  Header always set Referrer-Policy "strict-origin-when-cross-origin"',
    '  # Nobody else frames this site (it frames only YouTube, in the other direction), so SAMEORIGIN is safe.',
    '  Header always set X-Frame-Options "SAMEORIGIN"',
    '  # A year of HTTPS-only, for this host alone: no includeSubDomains and no preload, because the other',
    "  # subdomains of the domain are not known to be HTTPS. Sent on every response: Hostinger's edge turns http://",
    '  # into https:// before a request reaches this server, and a browser ignores the header on plain HTTP anyway.',
    '  Header always set Strict-Transport-Security "max-age=31536000"',
    '  Header always set Permissions-Policy "camera=(), microphone=(), payment=(), usb=(), geolocation=(self)"',
    '  # Pages for a few minutes; images, share cards, place files and root images for a day; files in',
    '  # /assets/ and /fonts/, whose names change with their content, for a year. Later lines override earlier ones.',
    '  Header set Cache-Control "public, max-age=300"',
    '  Header set Cache-Control "public, max-age=86400" env=VC_MEDIA',
    '  Header set Cache-Control "public, max-age=31536000, immutable" env=VC_HASHED',
    '  Header always set X-Robots-Tag "noindex, nofollow" env=VC_ADMIN',
    '  Header always set X-Robots-Tag "noindex, nofollow" env=REDIRECT_VC_ADMIN',
    ...(staging ? ['  # Staging: never indexed.', '  Header always set X-Robots-Tag "noindex, nofollow"'] : []),
    '</IfModule>',
  ];
}
