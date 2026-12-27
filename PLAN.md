# Plan

## 1. Design and content (now)
- [ ] What makes the site its own (see open idea below)
- [ ] Final company name, portraits, contact details of all four
- [ ] Friend confirms service texts and who does what

Open idea: "Plan your assignment". Visitors pick occasion, number of people and place, and the contact form is filled in.

## 2. Check before launch
**Speed**
- [x] Lighthouse on phone and desktop (2026-12-27: SEO, accessibility, best practices 100, speed 96 to 100); repeat on the real web host
- [ ] No stutter while scrolling, also on a weak laptop and an older phone
- [x] Image sizes
- [ ] Caching headers work on the web host (`.htaccess`)

**Search engines**
- [ ] Set `DOMAIN` in `astro.config.mjs` at launch, that removes `noindex` and fills the sitemap
- [ ] Register the site with Google Search Console and create a Google business profile
- [x] Own title and description per page
- [x] Canonical and language links, sitemap, robots.txt
- [x] Preview image for WhatsApp and LinkedIn, structured data

**Devices**
- [ ] iPhone Safari, Android Chrome, iPad upright and sideways
- [ ] Desktop Chrome, Firefox, Safari, Edge; small laptop to very wide screen
- [ ] Keyboard, screen reader, reduced motion, 200 % zoom

**Function and law**
- [ ] Contact form on the real web host, mail does not land in spam
- [ ] Legal notice and privacy filled in and checked by a professional
- [x] All links, both languages, own 404 page (`npm test`)
- [ ] Dependency warnings (`npm audit`): the remaining ones come from `svgo` inside Astro, only used while building; update Astro once it is fixed there

## 3. Launch
- [ ] Domain and web host with PHP and HTTPS
- [ ] Copy `contact-config.example.php` to `contact-config.php`, fill in the addresses, upload `dist/` including the hidden `.htaccess`
