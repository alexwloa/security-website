import { asset } from '../data/site.js';

export const GET = ({ site }) => {
  const lines = ['User-agent: *', 'Allow: /'];
  if (site) lines.push('', `Sitemap: ${new URL(asset('sitemap.xml'), site)}`);
  return new Response(lines.join('\n') + '\n');
};
