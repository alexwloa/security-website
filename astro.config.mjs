import { defineConfig } from 'astro/config';

export default defineConfig({
  // GitHub Pages serves the preview from a subfolder.
  base: process.env.BASE_PATH ?? '/',
  devToolbar: { enabled: false },
  // The content security policy in Layout.astro allows no inline code.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
