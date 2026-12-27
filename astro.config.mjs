import { defineConfig } from 'astro/config';

// The final address, for example 'https://example.com'. Search engines are kept out until it is set.
const DOMAIN = undefined;

export default defineConfig({
  site: process.env.SITE_URL ?? DOMAIN,
  // GitHub Pages serves the preview from a subfolder.
  base: process.env.BASE_PATH ?? '/',
  devToolbar: { enabled: false },
  // The content security policy in Layout.astro allows no inline code.
  build: { inlineStylesheets: 'never' },
  vite: {
    build: { assetsInlineLimit: 0 },
    // Otherwise a build next to the running dev server removes its copy of gsap and the opening stops working there.
    optimizeDeps: { exclude: ['gsap'] },
  },
});
