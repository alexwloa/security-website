# Security website

Website for a group of four close protection operatives booked primarily as a team; single operatives are available on request.
Goal: a visitor understands the offer at once and calls or writes.

- Stack: Astro (static), GSAP (opening only). `npm run dev`, `npm run build` (output in `dist/`, uploaded to a classic web host).
- All texts and team facts live in `src/data/content.js`, German and English side by side.
- `src/scripts/reveal.js`: only the statement and the team heading come in letter by letter once (like stark-defence.com), no other headings. Services on the home page: built like the opening, the photo fades into white where the text stands (no hard split); photos emerge from the white once, chosen by the user. Sliding, growing, drifting and curtain versions and photos processed into prints or engravings were rejected. The user chose photos; of the pictures built in code only the city from above (`ideas/drawn-city/planning.webp`) was liked. Keep the page short.
- `ideas/` holds parked ideas with working files, see `ideas/README.md`.
- `public/contact.php` sends the contact form (needs a web host with PHP); addresses go into `public/contact-config.php`.
- The photos in `public/images/` are Pexels stock.
- `src/data/legal.js`: legal notice and privacy text; `[...]` marks details still missing.
- "Name" is a placeholder for the company name. Do not invent qualifications, client names or numbers.
- Design direction: white pages with black type, no accent colour; colour comes only from the photos, large type, fitting colour photos filling the service tiles (Pexels). 3D city, strips and drawings were rejected. Team tiles show names only until portraits exist. No flat diagrams, no gold, no dark cars, no AI imagery.
- `.github/workflows/pages.yml` publishes a preview to GitHub Pages on every push (`BASE_PATH` sets the subfolder). The contact form does not work there, it needs PHP.
