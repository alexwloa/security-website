# Plan

## 1. Design and content (now)
- [ ] What makes the site its own (see open idea below)
- [ ] Final company name, portraits, contact details of all four
- [ ] Friend confirms service texts and who does what

Open idea: "Plan your assignment". Visitors pick occasion, number of people and place, and the contact form is filled in.

## 2. Check before launch
**Speed**
- [ ] Lighthouse on phone and desktop for every page type
- [ ] No stutter while scrolling, also on a weak laptop and an older phone
- [ ] Image sizes, fonts, caching headers on the web host

**Search engines**
- [ ] Remove `noindex` at launch
- [ ] Own title and description per page
- [ ] Canonical and language links with the final domain, sitemap, robots.txt
- [ ] Preview image for WhatsApp and LinkedIn, structured data

**Devices**
- [ ] iPhone Safari, Android Chrome, iPad upright and sideways
- [ ] Desktop Chrome, Firefox, Safari, Edge; small laptop to very wide screen
- [ ] Keyboard, screen reader, reduced motion, 200 % zoom

**Function and law**
- [ ] Contact form on the real web host, mail does not land in spam
- [ ] Legal notice and privacy filled in and checked by a professional
- [ ] All links, both languages, own 404 page
- [ ] Dependency warnings (`npm audit`)

## 3. Launch
- [ ] Domain and web host with PHP and HTTPS
- [ ] Upload `dist/`, fill in `contact-config.php`
