// @ts-check
import { defineConfig } from 'astro/config';

// https://astro.build/config
export default defineConfig({
  site: 'https://dsbarik.github.io',
  redirects: { '/projects': '/#projects' },
});
