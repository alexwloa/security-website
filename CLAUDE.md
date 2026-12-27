# Security website

Website for a group of four close protection operatives booked primarily as a team; single operatives are available on request.
Goal: a visitor understands the offer at once and calls or writes.

- Stack: Astro (static), GSAP (opening only). `npm run dev`, `npm run build` (output in `dist/`, uploaded to a classic web host), `npm test` (build, site check, contact form test; the last one needs PHP and always runs on GitHub).
- `src/data/`: `ui.js` general texts, `services.js`, `team.js`, `legal.js`, `site.js` name and page addresses. German and English side by side. English is the main language and lives at the root, German under `/de/`.
- Every operative is trained to Executive Close Protection Level 3 (`QUALIFICATION` in `site.js`). High and low profile are both offered.
- `fragenliste.txt`: open questions for the team, German and English.
- `src/scripts/reveal.js`: only the statement and the team heading come in letter by letter once (like stark-defence.com), no other headings. Services on the home page: built like the opening, the photo fades into white where the text stands (no hard split); photos emerge from the white once, chosen by the user. Sliding, growing, drifting and curtain versions and photos processed into prints or engravings were rejected. The user chose real photos for the services; pictures built in code were tried twice (`ideas/drawn-city/`) and rejected. Keep the page short.
- `ideas/` holds parked ideas with working files, see `ideas/README.md`.
- `public/contact.php` sends the contact form (needs a web host with PHP); copy `public/contact-config.example.php` to `contact-config.php` for the addresses, that file stays out of git. The recipients are repeated in `contact.php`, `npm test` compares them.
- `src/styles/base.css` applies everywhere, the other style files belong to the page of the same name.
- `Seo.astro` holds everything for search engines and link previews. `noindex` disappears by itself once `DOMAIN` in `astro.config.mjs` is set; the GitHub preview always stays out of search engines.
- Team tiles: facts appear on hover with a mouse from 1300px, everywhere else they are always visible.
- `Layout.astro` sets a content security policy: no inline scripts or `style` attributes. `public/.htaccess` holds security headers, caching and the 404 page for Apache.
- The photos in `src/assets/` are Pexels stock; Astro creates the sizes for the site. Service photo ids: protection 8425367, planning 6759307, transport 17016698, events 20733081, support (`ideas/stock-photos/protection-2200.webp`), discreet 5378693.
- `src/data/legal.js`: legal notice and privacy text; `[...]` marks details still missing.
- "Name" is a placeholder for the company name. Do not invent qualifications, client names or numbers.
- Design direction: white pages with black type, no accent colour; colour comes only from the photos, large type, fitting colour photos filling the service tiles. 3D cities, strips and drawings were rejected. Team tiles show names only until portraits exist. No flat diagrams, no gold, no AI imagery. Service photos should look high-end; transport shows a large Mercedes.
- `.github/workflows/pages.yml` publishes a preview to GitHub Pages on every push (`BASE_PATH` sets the subfolder). The contact form does not work there, it needs PHP.
