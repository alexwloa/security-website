// Checks the finished build in dist/: links, language pairs, headings, inline code and the contact form.
import { existsSync, globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIST = 'dist';
const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '');
const problems = [];

const pages = new Map(globSync('**/*.html', { cwd: DIST }).map(file => {
  const path = file.replaceAll('\\', '/').replace(/index\.html$/, '');
  return [`${base}/${path}`, readFileSync(join(DIST, file), 'utf8')];
}));
const all = (html, pattern) => [...html.matchAll(pattern)].map(match => match[1]);
const alternate = html => html.match(/<link rel="alternate" hreflang="\w+" href="([^"]+)"/)?.[1];

function checkLink(page, link) {
  const [path, anchor] = link.split('#');
  const target = path.split('?')[0] || page;
  if (!target.startsWith(`${base}/`)) return problems.push(`${page}: ${link} is outside the site folder`);
  const html = pages.get(target);
  if (!html && !existsSync(join(DIST, target.slice(base.length)))) return problems.push(`${page}: ${link} does not exist`);
  if (anchor && !html?.includes(`id="${anchor}"`)) problems.push(`${page}: ${link} has no matching section`);
}

let links = 0;
for (const [page, html] of pages) {
  const targets = [
    ...all(html, /\s(?:href|src|action)="([^"]+)"/g),
    ...all(html, /\ssrcset="([^"]+)"/g).flatMap(set => set.split(',').map(entry => entry.trim().split(' ')[0])),
  ].filter(link => !/^(tel|mailto):/.test(link));
  links += targets.length;
  targets.forEach(link => checkLink(page, link));

  if (all(html, /(<h1)[\s>]/g).length !== 1) problems.push(`${page}: needs exactly one h1`);
  if (!/<title>[^<]+<\/title>/.test(html)) problems.push(`${page}: title is missing`);
  if (!/<meta name="description" content="[^"]+"/.test(html)) problems.push(`${page}: description is missing`);
  if (/<style|\sstyle="|<script(?![^>]*\ssrc=)/.test(html)) problems.push(`${page}: inline code is blocked by the content security policy`);

  const other = alternate(html);
  if (!other) problems.push(`${page}: link to the other language is missing`);
  else if (page !== `${base}/404.html` && alternate(pages.get(other) ?? '') !== page) problems.push(`${page}: ${other} does not link back`);
}

// The names are kept in two places because PHP cannot read the site's data.
const recipients = readFileSync(join(DIST, 'contact.php'), 'utf8').match(/const RECIPIENTS = \[(.*)\];/)[1];
const known = all(recipients, /'(\w+)' =>/g).join();
const offered = all(pages.get(`${base}/contact/`), /name="recipient" value="(\w+)"/g).join();
if (known !== offered) problems.push(`contact form offers ${offered}, contact.php knows ${known}`);

if (problems.length) {
  console.error(problems.join('\n'));
  process.exit(1);
}
console.log(`${pages.size} pages and ${links} links checked, no problems`);
