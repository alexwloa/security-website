import { defineConfig } from 'astro/config';

export default defineConfig({
  // GitHub Pages serves the preview from a subfolder.
  base: process.env.BASE_PATH ?? '/',
  devToolbar: { enabled: false },
});
