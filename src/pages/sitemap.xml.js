import { services, servicePath } from '../data/services.js';
import { routes } from '../data/site.js';

const pages = [
  ...Object.keys(routes.en).map(key => ({ en: routes.en[key], de: routes.de[key] })),
  ...services.map(service => ({ en: servicePath('en', service), de: servicePath('de', service) })),
];

// A sitemap needs full addresses, so it stays empty until the domain is known.
export const GET = ({ site }) => {
  const entries = !site ? [] : pages.flatMap(page => {
    const links = ['en', 'de'].map(lang => `<xhtml:link rel="alternate" hreflang="${lang}" href="${new URL(page[lang], site)}"/>`).join('');
    return ['en', 'de'].map(lang => `<url><loc>${new URL(page[lang], site)}</loc>${links}</url>`);
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${entries.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml' } });
};
