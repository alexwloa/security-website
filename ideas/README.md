# Parked ideas

The files are from before 2026-12-27. Since then `content.js` is split into `site.js`, `ui.js`, `team.js` and `services.js`, `global.css` into one file per page, and the photos live in `src/assets/`.

## strips-scroll (2026-12-25)

Two ideas that were good but too much for the current version. The folder holds the complete working files.

- **Strip animation:** every service photo is cut into four vertical strips, one per operative. On scroll they slide in from above and below and join into the next photo. The opening uses the same strips.
- **Landscape tiles:** the last four strips become the team tiles, each with a landscape that fits the person (sea, mountains, forest, road).

To bring it back: copy `Home.astro`, `Strips.astro` and `TeamPage.astro` to `src/components/`, `home.js` to `src/scripts/`, `global.css` to `src/styles/` and the images to `public/images/`. Header, contact form and colours changed later and need merging.

## calm-sheets (2026-12-25)

Full-screen photo sections that slide over each other, in concrete grey and slate. Uses the photos in `stock-photos/` (Pexels).

## black-strips-team (2026-12-25)

Four black strips with the names fill the screen and draw apart into the team tiles. Dropped because it took too long and made the page too dark.

## model-city (2026-12-25)

Camera flight through a white 3D model city, black figures = the team. Dropped: looked generic and stuttered on the user's screen. `render/` is the offline renderer (needs `npm i -D three`, expects to sit in the project root), `flight/` holds the finished frames.

## drawn-city (2026-12-25, extended 2026-12-27)

Coloured model city built entirely in code; one picture per service. The user preferred real photos. In this folder run `npm i three@0.188`, then `node render/render.mjs <outDir> 2000x1334 <view> 48 18 town` for each picture. Views: 0 hotel (protection), 2 street (transport), 3 opera (events), 4 bridge (support), 5 villa (discreet). Planning is `node render/render.mjs <outDir> 1800x1200 1 64 24`. `limousine.js` is the car.
